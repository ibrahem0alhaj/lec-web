import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { DatabaseSync } from 'node:sqlite';

test('student lectures and video ranges require a subscription to their subject', async (t) => {
  const mediaDirectory = await mkdtemp(join(tmpdir(), 'lec-web-test-'));
  const freePort = createServer();
  freePort.listen(0, '127.0.0.1');
  await once(freePort, 'listening');
  const { port } = freePort.address();
  await new Promise((resolve) => freePort.close(resolve));

  const adminEmail = 'teacher@example.test';
  const studentEmail = 'student@example.test';
  const server = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(port),
      DATA_DIR: mediaDirectory,
      PUBLIC_ORIGIN: '',
      COOKIE_SECURE: '0',
      TRUSTED_PROXY_IPS: '127.0.0.1',
      ADMIN_EMAIL: adminEmail,
      ADMIN_PASSWORD: 'test-instructor-password',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  server.stdout.on('data', (data) => { output += data; });
  server.stderr.on('data', (data) => { output += data; });
  t.after(async () => {
    if (server.exitCode === null && server.signalCode === null) {
      server.kill();
      await once(server, 'exit');
    }
    await rm(mediaDirectory, { recursive: true, force: true });
  });

  const base = 'http://127.0.0.1:' + port;
  const get = (path, options) => fetch(base + path, {
    ...options, headers: { 'X-Real-IP': '192.0.2.10', ...options?.headers },
  });
  let ready = false;
  for (let attempt = 0; attempt < 60 && server.exitCode === null; attempt++) {
    try {
      ready = (await get('/api/session')).ok;
      if (ready) break;
    } catch {
      await delay(50);
    }
  }
  assert.ok(ready, output);

  const json = { 'Content-Type': 'application/json' };
  const login = async (email, role) => {
    const response = await get('/api/login', {
      method: 'POST',
      headers: json,
      body: JSON.stringify({ email, password: 'test-' + (role === 'admin' ? 'instructor' : 'student') + '-password', role }),
    });
    assert.equal(response.status, 200);
    const { user, csrfToken } = await response.json();
    assert.equal(user.role, role);
    return { Cookie: response.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; '), 'X-CSRF-Token': csrfToken };
  };

  const instructor = await login(adminEmail, 'admin');
  const createSubject = async (name) => {
    const response = await get('/api/subjects', {
      method: 'POST', headers: { ...instructor, ...json }, body: JSON.stringify({ name }),
    });
    assert.equal(response.status, 201);
    return (await response.json()).subject;
  };
  const mathematics = await createSubject('رياضيات');
  const physics = await createSubject('فيزياء');
  const grant = (subjectIds, password) => ({
    method: 'POST',
    headers: { ...instructor, ...json },
    body: JSON.stringify({ email: studentEmail, subjectIds, password }),
  });
  assert.equal((await get('/api/students', grant([mathematics.id], 'test-student-password'))).status, 201);
  const student = await login(studentEmail, 'student');
  assert.equal((await get('/api/students', { headers: student })).status, 403);
  const withoutCsrf = await get('/api/students', { ...grant([mathematics.id]), headers: { ...json, Cookie: instructor.Cookie } });
  assert.equal(withoutCsrf.status, 403);

  // A minimal MP4 file-type box suffices to exercise the byte-range route.
  const video = Buffer.from('000000186674797069736f6d0000020069736f6d6d703431', 'hex');
  const uploadLecture = async (subjectId) => {
    const query = new URLSearchParams({ title: 'محاضرة تجريبية', subjectId, description: 'وصف المحاضرة', durationMinutes: '1' });
    const response = await get('/api/lectures?' + query, {
      method: 'POST',
      headers: { ...instructor, 'Content-Type': 'video/mp4' },
      body: video,
    });
    assert.equal(response.status, 201, await response.clone().text());
    return (await response.json()).lecture;
  };
  await uploadLecture(mathematics.id);
  const unassigned = await uploadLecture(physics.id);
  const unassignedMedia = '/api/lectures/' + unassigned.id + '/video';
  assert.equal((await get(unassignedMedia, { headers: { ...student, Range: 'bytes=0-3' } })).status, 404);
  assert.equal((await get(unassignedMedia, { headers: instructor })).status, 200);
  const catalog = await get('/api/lectures', { headers: student });
  assert.equal(catalog.status, 200);
  const { lectures } = await catalog.json();
  assert.equal(lectures.length, 1);
  assert.equal(lectures[0].title, 'محاضرة تجريبية');
  assert.equal(lectures[0].subject, 'رياضيات');
  assert.equal(lectures[0].description, 'وصف المحاضرة');
  assert.ok(!Object.keys(lectures[0]).some(key => /(?:En|Ar)$/.test(key)));
  const media = '/api/lectures/' + lectures[0].id + '/video';

  const legacyData = new DatabaseSync(join(mediaDirectory, 'lec-web.sqlite'));
  legacyData.prepare("UPDATE lectures SET title_en = ?, title_ar = '' WHERE id = ?")
    .run('Legacy title', lectures[0].id);
  legacyData.close();
  const legacyCatalog = await get('/api/lectures', { headers: student });
  assert.equal((await legacyCatalog.json()).lectures[0].title, 'محاضرة بلا عنوان');

  assert.equal((await get(media)).status, 401);
  const directNavigation = await get(media, { headers: { ...student, 'Sec-Fetch-Dest': 'document' } });
  assert.equal(directNavigation.status, 403);
  const playback = await get(media, { headers: { ...student, Range: 'bytes=4-7' } });
  assert.equal(playback.status, 206);
  assert.equal(playback.headers.get('content-range'), 'bytes 4-7/' + video.length);
  assert.match(playback.headers.get('cache-control'), /no-store/);
  assert.equal(await playback.text(), 'ftyp');

  const setAvailability = (id, active) => get('/api/subjects/' + id, {
    method: 'PATCH', headers: { ...instructor, ...json }, body: JSON.stringify({ active }),
  });
  assert.equal((await get('/api/students', grant([mathematics.id, physics.id]))).status, 200);
  assert.equal((await get(unassignedMedia, { headers: student })).status, 200);
  assert.equal((await setAvailability(physics.id, false)).status, 200);
  assert.equal((await get(unassignedMedia, { headers: student })).status, 404);
  const visible = await (await get('/api/lectures', { headers: student })).json();
  assert.deepEqual(visible.lectures.map(lecture => lecture.subjectId), [mathematics.id]);
  assert.equal((await setAvailability(physics.id, true)).status, 200);
  assert.equal((await get(unassignedMedia, { headers: student })).status, 200);
  assert.equal((await get('/api/students', grant([mathematics.id]))).status, 200);
  assert.equal((await get(unassignedMedia, { headers: student })).status, 404);

  const emptySubject = await createSubject('كيمياء');
  const deleteSubject = (subjectId, headers) => get('/api/subjects/' + subjectId, {
    method: 'DELETE', headers,
  });
  assert.equal((await get('/api/students', grant([mathematics.id, emptySubject.id]))).status, 200);
  assert.equal((await deleteSubject(emptySubject.id, student)).status, 403);
  assert.equal((await deleteSubject(mathematics.id, instructor)).status, 409);
  assert.equal((await get(media, { headers: student })).status, 200);
  assert.equal((await deleteSubject(emptySubject.id, instructor)).status, 204);
  const afterDelete = await (await get('/api/session', { headers: student })).json();
  assert.deepEqual(afterDelete.user.subjects.map(subject => subject.id), [mathematics.id]);
  assert.notEqual((await createSubject('كيمياء')).id, emptySubject.id);

  const logout = await get('/api/logout', { method: 'POST', headers: student });
  assert.ok(logout.ok);
  assert.equal((await get(media, { headers: student })).status, 401);

  const attemptStudentLogin = (password, headers = {}) => get('/api/login', {
    method: 'POST',
    headers: { ...json, ...headers },
    body: JSON.stringify({ email: studentEmail, password, role: 'student' }),
  });
  const registeredCookie = student.Cookie.split('; ').find(cookie => cookie.startsWith('lec_device='));
  assert.ok(registeredCookie);
  const changedIp = { Cookie: registeredCookie, 'X-Real-IP': '192.0.2.11' };
  const knownLogin = await attemptStudentLogin('test-student-password', changedIp);
  assert.equal(knownLogin.status, 200);
  const knownSession = knownLogin.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ');
  assert.ok(knownSession.includes(registeredCookie));
  const playbackAfterNetworkChange = await get(media, { headers: { Cookie: knownSession, 'X-Real-IP': '192.0.2.12', Range: 'bytes=4-7' } });
  assert.equal(playbackAfterNetworkChange.status, 206);
  await playbackAfterNetworkChange.arrayBuffer();

  const sessionCookieOnly = knownSession.split('; ')[0];
  assert.equal((await get(media, { headers: { Cookie: sessionCookieOnly } })).status, 401);
  assert.equal((await attemptStudentLogin('wrong-password')).status, 401);

  const alerts = async () => (await (await get('/api/device-alerts', { headers: instructor })).json()).alerts;
  for (let attempts = 1; attempts <= 4; attempts++) {
    const blocked = await attemptStudentLogin('test-student-password');
    assert.equal(blocked.status, 403);
    const result = await blocked.json();
    assert.equal(result.code, 'DEVICE_MISMATCH');
    assert.equal(result.attempts, attempts);
    assert.equal(result.instructorNotified, attempts === 4);
    assert.equal((await alerts()).length, attempts === 4 ? 1 : 0);
    assert.equal((await get(media, { method: 'HEAD', headers: { Cookie: knownSession } })).status, 200);
  }
  const [alert] = await alerts();
  assert.equal(alert.email, studentEmail);
  assert.equal(alert.attempts, 4);
  assert.ok(alert.lastAttempt);

  const reset = await get('/api/students/device-reset', {
    method: 'POST', headers: { ...instructor, ...json }, body: JSON.stringify({ email: studentEmail }),
  });
  assert.equal(reset.status, 204);
  assert.deepEqual(await alerts(), []);
  assert.equal((await get(media, { headers: { Cookie: knownSession } })).status, 401);
  const recoveredSession = await login(studentEmail, 'student');
  assert.ok(!recoveredSession.Cookie.includes(registeredCookie));
  assert.equal((await get(media, { headers: recoveredSession, method: 'HEAD' })).status, 200);
  const revoke = await get('/api/students', {
    method: 'PATCH',
    headers: { ...instructor, ...json },
    body: JSON.stringify({ email: studentEmail, active: false }),
  });
  assert.ok(revoke.ok);
  assert.ok([401, 403].includes((await get(media, { headers: recoveredSession })).status));
});
