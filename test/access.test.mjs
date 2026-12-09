import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { DatabaseSync } from 'node:sqlite';
import { dailyArtworkPath, dailyArtworkPaths } from '../daily-artwork.mjs';

test('daily artwork cycles at midnight in Riyadh', () => {
  const start = Date.parse('2026-12-07T21:00:00Z');
  const oneDay = 86_400_000;
  assert.equal(dailyArtworkPath(new Date(start - 1)), dailyArtworkPaths[9]);
  assert.equal(dailyArtworkPath(new Date(start)), dailyArtworkPaths[0]);
  assert.equal(dailyArtworkPath(new Date(start + oneDay - 1)), dailyArtworkPaths[0]);
  assert.equal(dailyArtworkPath(new Date(start + oneDay)), dailyArtworkPaths[1]);
  assert.deepEqual(Array.from({ length: 10 }, (_, day) =>
    dailyArtworkPath(new Date(start + day * oneDay))), dailyArtworkPaths);
  assert.equal(dailyArtworkPath(new Date(start + 10 * oneDay)), dailyArtworkPaths[0]);
});

test('site routes, account controls and video access enforce their contracts', async (t) => {
  const mediaDirectory = await mkdtemp(join(tmpdir(), 'lec-web-test-'));
  const freePort = createServer();
  freePort.listen(0, '127.0.0.1');
  await once(freePort, 'listening');
  const { port } = freePort.address();
  await new Promise((resolve) => freePort.close(resolve));

  const adminUsername = 'teacher';
  const ownerPath = '/control-' + 'a'.repeat(48);
  const ownerPassword = 'testing-owner-password';
  const adminPassword = 'test-instructor-password';
  const publicOrigin = 'https://lectures.example.test';
  const server = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(port),
      DATA_DIR: mediaDirectory,
      PUBLIC_ORIGIN: publicOrigin,
      COOKIE_SECURE: '0',
      TRUSTED_PROXY_IPS: '127.0.0.1',
      ADMIN_USERNAME: adminUsername,
      ADMIN_PASSWORD: adminPassword,
      OWNER_LOGIN_PATH: ownerPath,
      OWNER_USERNAME: 'site-owner',
      OWNER_PASSWORD: ownerPassword,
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

  const style = await get('/styles.css');
  assert.equal(style.status, 200);
  assert.match(style.headers.get('cache-control'), /public, no-cache/);
  const styleTag = style.headers.get('etag');
  assert.ok(styleTag);
  await style.arrayBuffer();
  const cached = await get('/styles.css', { headers: { 'If-None-Match': styleTag } });
  assert.equal(cached.status, 304);
  assert.equal(await cached.text(), '');
  const styleHead = await get('/styles.css', { method: 'HEAD' });
  assert.equal(styleHead.headers.get('content-length'), style.headers.get('content-length'));
  assert.equal(await styleHead.text(), '');
  for (const path of ['/', '/prices', '/admin', ownerPath, '/api/session']) {
    const response = await get(path);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('cache-control'), /no-store/);
    await response.arrayBuffer();
  }

  await t.test('search crawlers receive the public pages and canonical sitemap', async () => {
    const home = await get('/', { headers: { 'X-Forwarded-Host': 'other.example.test' } });
    assert.equal(home.status, 200);
    assert.equal(home.headers.get('x-robots-tag'), null);
    const html = await home.text();
    assert.match(html, /<html lang="ar" dir="rtl">/);
    assert.match(html, /<title>إشراقة فهم \| شرح المحاضرات الجامعية وحلول التمارين<\/title>/);
    assert.match(html, /<h1>شرح المحاضرات الجامعية بالعربية<\/h1>/);
    assert.ok(html.includes(`<link rel="canonical" href="${publicOrigin}/">`));
    assert.ok(html.includes('href="/prices"') && html.includes('href="/student"'));
    assert.ok(!html.includes('other.example.test'));
    const head = await get('/', { method: 'HEAD' });
    assert.equal(head.headers.get('content-length'), String(Buffer.byteLength(html)));
    assert.equal(await head.text(), '');

    const pricesPage = await get('/prices/');
    assert.equal(pricesPage.status, 200);
    assert.equal(pricesPage.headers.get('x-robots-tag'), null);
    const pricesHtml = await pricesPage.text();
    assert.ok(pricesHtml.includes(`<link rel="canonical" href="${publicOrigin}/prices">`));
    assert.match(pricesHtml, /<title>سعر الاشتراك \| إشراقة فهم<\/title>/);
    assert.match(pricesHtml, /لم تُنشر أسعار الاشتراكات بعد/);

    const robots = await get('/robots.txt');
    assert.match(robots.headers.get('content-type'), /^text\/plain/);
    assert.equal(await robots.text(), `User-agent: *\nDisallow:\nSitemap: ${publicOrigin}/sitemap.xml\n`);
    const sitemap = await get('/sitemap.xml');
    assert.equal(sitemap.status, 200);
    assert.match(sitemap.headers.get('content-type'), /^application\/xml/);
    const urls = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
    assert.deepEqual(urls, [publicOrigin + '/', publicOrigin + '/prices']);

    for (const path of ['/student', '/admin', '/instructor', '/dashboard', '/login', '/index.html', ownerPath]) {
      const response = await get(path);
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow', path);
    }
    assert.equal((await get('/api/prices')).headers.get('x-robots-tag'), 'noindex');
    assert.equal((await get('/views/home.html')).status, 404);
  });

  for (const path of dailyArtworkPaths) {
    const asset = await get(path, { method: 'HEAD' });
    assert.equal(asset.status, 200);
    assert.equal(asset.headers.get('content-type'), 'image/webp');
    assert.ok(Number(asset.headers.get('content-length')) > 0);
  }
  const before = dailyArtworkPath();
  const dailyArt = await get('/artwork/today.webp');
  assert.equal(dailyArt.status, 200);
  assert.match(dailyArt.headers.get('cache-control'), /no-cache/);
  const dailyBytes = Buffer.from(await dailyArt.arrayBuffer());
  const matching = await Promise.all([...new Set([before, dailyArtworkPath()])].map(async path => {
    const asset = await get(path);
    return dailyBytes.equals(Buffer.from(await asset.arrayBuffer()));
  }));
  assert.ok(matching.some(Boolean));
  const legacyArt = await get('/lecture-hall.webp', { method: 'HEAD' });
  assert.equal(legacyArt.status, 200);
  assert.equal(legacyArt.headers.get('content-type'), 'image/webp');

  const json = { 'Content-Type': 'application/json' };
  const login = async (username, password, role, headers = {}) => {
    const response = await get('/api/login', {
      method: 'POST',
      headers: { ...json, ...headers },
      body: JSON.stringify({ username, password, role }),
    });
    assert.equal(response.status, 200);
    const { user, csrfToken } = await response.json();
    assert.equal(user.role, role);
    const cookies = response.headers.getSetCookie();
    assert.match(cookies.find(cookie => cookie.startsWith('lec_session=')), /; Max-Age=43200(?:;|$)/);
    return { Cookie: cookies.map(cookie => cookie.split(';')[0]).join('; '), 'X-CSRF-Token': csrfToken };
  };

  const instructor = await login(adminUsername, adminPassword, 'admin');
  const ownerLogin = (path, username, password, rememberMe) => get(path, {
    method: 'POST', headers: json, body: JSON.stringify({ username, password, role: 'admin', rememberMe }),
  });
  assert.equal((await get('/control-' + 'b'.repeat(48))).status, 404);
  assert.equal((await get(ownerPath)).headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.equal((await get('/api/owner/overview')).status, 401);
  assert.equal((await get('/api/owner/overview', { headers: instructor })).status, 403);
  assert.equal((await get('/api/owner/instructors')).status, 401);
  assert.equal((await get('/api/owner/instructors', { headers: instructor })).status, 403);
  assert.deepEqual(await (await get('/api/session')).json(), { user: null, csrfToken: null });
  for (const privatePath of ['/.env', '/lec-web.sqlite', '/server.mjs', '/site-metrics.mjs', '/data/lec-web.sqlite']) {
    assert.equal((await get(privatePath)).status, 404, privatePath);
  }
  for (const privatePath of ['/api/students', '/api/device-alerts', '/api/subjects', '/api/lectures']) {
    assert.equal((await get(privatePath)).status, 401, privatePath);
  }
  assert.equal((await ownerLogin(ownerPath + '/login', adminUsername, adminPassword)).status, 401);
  assert.equal((await ownerLogin('/api/login', 'site-owner', ownerPassword)).status, 401);
  const ownerResponse = await ownerLogin(ownerPath + '/login', 'site-owner', ownerPassword, true);
  assert.equal(ownerResponse.status, 200);
  assert.match(ownerResponse.headers.getSetCookie()[0], /; Max-Age=604800(?:;|$)/);
  const ownerSession = await ownerResponse.json();
  assert.equal(ownerSession.user.owner, true);
  const owner = {
    Cookie: ownerResponse.headers.getSetCookie()[0].split(';')[0],
    'X-CSRF-Token': ownerSession.csrfToken,
  };
  const editInstructor = (method, data) => get('/api/owner/instructors', {
    method, headers: { ...owner, ...json }, body: JSON.stringify(data),
  });
  const helperPassword = 'test-helper-password';
  const helper = await editInstructor('POST', { name: 'مُدرّس تجريبي', username: 'helper', password: helperPassword });
  assert.equal(helper.status, 201);
  assert.equal((await ownerLogin('/api/login', 'helper', helperPassword)).status, 200);
  assert.equal((await editInstructor('PATCH', { username: 'helper', active: false })).status, 204);
  assert.equal((await ownerLogin('/api/login', 'helper', helperPassword)).status, 403);
  assert.equal((await editInstructor('DELETE', { username: 'site-owner' })).status, 404);
  assert.equal((await editInstructor('DELETE', { username: 'helper' })).status, 204);
  const ownerOverview = async () => {
    const response = await get('/api/owner/overview', { headers: owner });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    return response.json();
  };
  const overview = await ownerOverview();
  assert.equal(overview.instructors, 1);
  assert.equal(overview.students, 0);
  assert.ok(overview.diskTotalBytes > 0);
  assert.ok(overview.databaseBytes > 0);
  assert.ok(overview.diskUsedBytes >= 0);
  assert.equal(overview.traffic.buckets.length, 12);
  assert.ok(overview.traffic.hours24.requests > 0);
  assert.ok(overview.traffic.hours24.averageStartMs >= 0);
  assert.ok(overview.traffic.hours24.clientErrors > 0);
  const prices = { firstMidterm: '75', secondMidterm: '90.25', final: '125.50' };
  const createSubject = async (name) => {
    const response = await get('/api/subjects', {
      method: 'POST', headers: { ...instructor, ...json }, body: JSON.stringify({ name, prices }),
    });
    assert.equal(response.status, 201);
    return (await response.json()).subject;
  };
  const mathematics = await createSubject('رياضيات');
  const physics = await createSubject('فيزياء');
  const publicPrices = async () => (await (await get('/api/prices')).json()).subjects;
  const pricedMath = (await publicPrices()).find(subject => subject.name === 'رياضيات');
  assert.deepEqual(pricedMath, {
    name: 'رياضيات', prices: { firstMidterm: 7500, secondMidterm: 9025, final: 12550 },
  });
  const updatePrices = (headers, prices) => get('/api/subjects/' + mathematics.id + '/prices', {
    method: 'PUT', headers: { ...headers, ...json }, body: JSON.stringify({ prices }),
  });
  assert.equal((await updatePrices({}, prices)).status, 401);
  assert.equal((await updatePrices(instructor, { ...prices, final: '-1' })).status, 400);
  assert.equal((await updatePrices(instructor, { ...prices, final: '١١٠٫۱۰' })).status, 204);
  assert.equal((await publicPrices()).find(subject => subject.name === 'رياضيات').prices.final, 11010);

  const createStudent = await get('/api/students', {
    method: 'POST',
    headers: { ...instructor, ...json },
    body: JSON.stringify({ name: 'طالب اختباري', subjectIds: [mathematics.id] }),
  });
  assert.equal(createStudent.status, 201);
  const { student: createdStudent, credentials } = await createStudent.json();
  const { username: studentId, password: studentPassword } = credentials;
  assert.match(studentId, /^\d{8}$/);
  assert.equal(studentPassword.length, 12);
  assert.equal(createdStudent.username, studentId);
  assert.equal(createdStudent.name, 'طالب اختباري');
  assert.ok(Number.isFinite(Date.parse(createdStudent.createdAt)));
  const grant = (subjectIds) => ({
    method: 'PUT',
    headers: { ...instructor, ...json },
    body: JSON.stringify({ username: studentId, subjectIds }),
  });
  const student = await login(studentId, ' \u200f' + studentPassword + '\u2069 ', 'student');
  assert.equal((await get('/api/students', { headers: student })).status, 403);
  const withoutCsrf = await get('/api/students', { ...grant([mathematics.id]), headers: { ...json, Cookie: instructor.Cookie } });
  assert.equal(withoutCsrf.status, 403);

  await t.test('only instructors can edit or clear the public pricing introduction', async () => {
    const readIntroduction = async () => (await (await get('/api/prices')).json()).introduction;
    const saveIntroduction = (headers, introduction) => get('/api/prices/introduction', {
      method: 'PUT', headers: { ...headers, ...json }, body: JSON.stringify({ introduction }),
    });
    assert.equal(await readIntroduction(), '');
    const introduction = 'شرح المحاضرات وحلول التمارين.\nملخصات دراسية. <em>نص</em>';
    assert.equal((await saveIntroduction({}, introduction)).status, 401);
    assert.equal((await saveIntroduction(student, introduction)).status, 403);
    assert.equal((await saveIntroduction({ Cookie: instructor.Cookie }, introduction)).status, 403);
    assert.equal((await saveIntroduction(instructor, 'أ'.repeat(2001))).status, 400);
    const saved = await saveIntroduction(instructor, '  ' + introduction.replace('\n', '\r\n') + '  ');
    assert.equal(saved.status, 200);
    assert.deepEqual(await saved.json(), { introduction });
    assert.equal(await readIntroduction(), introduction);
    const pricesHtml = await (await get('/prices')).text();
    assert.match(pricesHtml, /<h2 id="pricing-introduction-heading">نبذة عن الموقع<\/h2>/);
    assert.match(pricesHtml, /ملخصات دراسية\. &lt;em&gt;نص&lt;\/em&gt;/);
    assert.match(pricesHtml, /<h2 dir="auto">رياضيات<\/h2>/);
    assert.doesNotMatch(pricesHtml, /<em>نص<\/em>/);
    assert.equal((await saveIntroduction(instructor, '')).status, 200);
    assert.equal(await readIntroduction(), '');
    assert.doesNotMatch(await (await get('/prices')).text(), /pricing-introduction-heading/);
  });

  // A minimal MP4 file-type box suffices to exercise the byte-range route.
  const video = Buffer.from('000000186674797069736f6d0000020069736f6d6d703431', 'hex');
  const uploadLecture = async (subjectId, sectionId) => {
    const query = new URLSearchParams({ title: 'محاضرة تجريبية', subjectId, description: 'وصف المحاضرة', durationMinutes: '1' });
    if (sectionId !== undefined) query.set('sectionId', sectionId);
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
  assert.equal(lectures[0].sectionId, null);
  assert.equal(lectures[0].description, 'وصف المحاضرة');
  assert.ok(!Object.keys(lectures[0]).some(key => /(?:En|Ar)$/.test(key)));
  const media = '/api/lectures/' + lectures[0].id + '/video';

  await t.test('lecture progress resumes privately and rejects stale or unauthorized changes', async () => {
    const progressPath = media.replace(/video$/, 'progress');
    const writeProgress = (data, headers, path = progressPath) => get(path, {
      method: 'PUT', headers: { ...json, ...headers }, body: JSON.stringify(data),
    });
    const position = (revision, seconds, ended = false) => ({ revision, positionSeconds: seconds, durationSeconds: 60, ended });
    const list = async headers => (await (await get('/api/lectures', { headers })).json()).lectures;
    const readProgress = async headers => (await list(headers)).find(lecture => lecture.id === lectures[0].id)?.progress;
    assert.equal(lectures[0].progress, null);
    assert.equal((await writeProgress(position(0, 20))).status, 401);
    assert.equal((await writeProgress(position(0, 20), instructor)).status, 403);
    assert.equal((await writeProgress(position(0, 20), owner)).status, 403);
    assert.equal((await writeProgress(position(0, 20), { Cookie: student.Cookie })).status, 403);
    assert.equal((await writeProgress(position(0, 20), student, unassignedMedia.replace(/video$/, 'progress'))).status, 404);
    assert.equal((await writeProgress(position(0, 61), student)).status, 400);
    assert.equal((await writeProgress({ ...position(0, 20), watched: true }, student)).status, 400);

    const first = await writeProgress(position(0, 20.5), student);
    assert.equal(first.status, 200);
    assert.match(first.headers.get('cache-control'), /no-store/);
    const { progress } = await first.json();
    assert.equal(progress.positionSeconds, 20.5);
    assert.equal(progress.durationSeconds, 60);
    assert.equal(progress.watched, false);
    assert.equal(progress.revision, 1);
    assert.deepEqual(await readProgress(student), progress);
    assert.equal(await readProgress(instructor), undefined);

    const stale = await writeProgress(position(0, 5), student);
    assert.equal(stale.status, 409);
    assert.deepEqual(await stale.json(), { code: 'PROGRESS_CHANGED', progress });
    assert.equal((await get('/api/students', grant([]))).status, 200);
    assert.equal((await writeProgress(position(1, 25), student)).status, 404);
    assert.equal(await readProgress(student), undefined);
    assert.equal((await get('/api/students', grant([mathematics.id]))).status, 200);
    assert.deepEqual(await readProgress(student), progress);

    const other = await get('/api/students', {
      method: 'POST', headers: { ...instructor, ...json },
      body: JSON.stringify({ name: 'طالب آخر لاختبار التقدّم', subjectIds: [mathematics.id] }),
    });
    assert.equal(other.status, 201);
    const { credentials } = await other.json();
    const otherSession = await login(credentials.username, credentials.password, 'student');
    assert.equal(await readProgress(otherSession), null);
    assert.equal((await writeProgress({ revision: 0, watched: true }, otherSession)).status, 200);
    assert.equal((await readProgress(otherSession)).watched, true);
    assert.equal((await readProgress(student)).watched, false);
    assert.equal((await get('/api/students', {
      method: 'DELETE', headers: { ...instructor, ...json }, body: JSON.stringify({ username: credentials.username }),
    })).status, 204);

    const marked = await writeProgress({ revision: 1, watched: true }, student);
    assert.equal(marked.status, 200);
    assert.equal((await marked.json()).progress.positionSeconds, 20.5);
    const replay = await writeProgress(position(2, 24), student);
    assert.equal(replay.status, 200);
    assert.equal((await replay.json()).progress.watched, true);
    const unmarked = await writeProgress({ revision: 3, watched: false }, student);
    assert.equal(unmarked.status, 200);
    assert.equal((await unmarked.json()).progress.positionSeconds, 24);
    const early = await writeProgress(position(4, 40, true), student);
    assert.equal((await early.json()).progress.watched, false);
    const ended = await writeProgress(position(5, 60, true), student);
    assert.equal((await ended.json()).progress.watched, true);
    const reset = await writeProgress({ revision: 6, watched: false }, student);
    const cleared = (await reset.json()).progress;
    assert.equal(cleared.watched, false);
    assert.equal(cleared.positionSeconds, 0);

    const extra = await uploadLecture(mathematics.id);
    const extraPath = '/api/lectures/' + extra.id;
    assert.equal((await writeProgress(position(0, 30), student, extraPath + '/progress')).status, 200);
    assert.equal((await get(extraPath, { method: 'DELETE', headers: instructor })).status, 204);
    const db = new DatabaseSync(join(mediaDirectory, 'lec-web.sqlite'), { readOnly: true });
    try {
      assert.equal(db.prepare('SELECT COUNT(*) AS count FROM lecture_progress').get().count, 1);
    } finally {
      db.close();
    }
  });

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

  const poster = media.replace(/video$/, 'poster');
  assert.equal((await get(poster)).status, 401);
  assert.equal((await get(unassignedMedia.replace(/video$/, 'poster'), { headers: student })).status, 404);
  // The minimal MP4 header above has no decodable frame.
  const fallback = await get(poster, { headers: student, redirect: 'manual' });
  assert.equal(fallback.status, 302);
  assert.ok(dailyArtworkPaths.includes(fallback.headers.get('location')));

  await t.test('poster images use the current lecture permissions even after generation', async t => {
    const clip = spawnSync('ffmpeg', [
      '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=green:s=96x54:d=1',
      '-frames:v', '2', '-c:v', 'libvpx', '-f', 'webm', 'pipe:1',
    ]);
    if (clip.error?.code === 'ENOENT') return t.skip('FFmpeg is required for frame extraction');
    assert.equal(clip.status, 0, clip.stderr.toString());
    const uploaded = await get('/api/lectures?' + new URLSearchParams({ title: 'اختبار المعاينة', subjectId: mathematics.id }), {
      method: 'POST', headers: { ...instructor, 'Content-Type': 'video/webm' }, body: clip.stdout,
    });
    assert.equal(uploaded.status, 201);
    const path = '/api/lectures/' + (await uploaded.json()).lecture.id;
    const preview = await get(path + '/poster', { headers: student });
    assert.equal(preview.headers.get('content-type'), 'image/jpeg');
    assert.match(preview.headers.get('cache-control'), /no-store/);
    const image = Buffer.from(await preview.arrayBuffer());
    assert.equal(image.readUInt16BE(0), 0xffd8);
    const cached = await get(path + '/poster', { headers: student, method: 'HEAD' });
    assert.equal(Number(cached.headers.get('content-length')), image.length);
    const move = await get(path, {
      method: 'PATCH', headers: { ...instructor, ...json }, body: JSON.stringify({ subjectId: physics.id }),
    });
    assert.equal(move.status, 200);
    assert.equal((await get(path + '/poster', { headers: student })).status, 404);
    assert.equal((await get(path + '/poster')).status, 401);
    assert.equal((await get(path, { method: 'DELETE', headers: instructor })).status, 204);
    assert.equal((await get(path + '/poster', { headers: instructor })).status, 404);
  });

  const setAvailability = (id, active) => get('/api/subjects/' + id, {
    method: 'PATCH', headers: { ...instructor, ...json }, body: JSON.stringify({ active }),
  });

  await t.test('lecture sections stay within their subject and follow student access', async () => {
    const addSection = (subject, headers, name) => get(`/api/subjects/${subject.id}/sections`, {
      method: 'POST', headers: { ...headers, ...json }, body: JSON.stringify({ name }),
    });
    const sectionName = 'شرح الشابتر الأول';
    assert.equal((await addSection(mathematics, {}, sectionName)).status, 401);
    assert.equal((await addSection(mathematics, student, sectionName)).status, 403);
    assert.equal((await addSection(mathematics, { Cookie: instructor.Cookie }, sectionName)).status, 403);
    assert.equal((await addSection(mathematics, instructor, '  ')).status, 400);
    const created = await addSection(mathematics, instructor, ' ' + sectionName + ' ');
    assert.equal(created.status, 201);
    const { section } = await created.json();
    assert.deepEqual(section, { id: section.id, subjectId: mathematics.id, name: sectionName });
    assert.equal((await addSection(mathematics, instructor, sectionName)).status, 409);
    const other = await addSection(physics, instructor, sectionName);
    assert.equal(other.status, 201);
    const { section: otherSection } = await other.json();

    const wrongSection = new URLSearchParams({ title: 'محاضرة', subjectId: mathematics.id, sectionId: otherSection.id });
    assert.equal((await get('/api/lectures?' + wrongSection, {
      method: 'POST', headers: { ...instructor, 'Content-Type': 'video/mp4' }, body: video,
    })).status, 400);
    const grouped = await uploadLecture(mathematics.id, section.id);
    assert.equal(grouped.sectionId, section.id);
    const list = async headers => (await (await get('/api/lectures', { headers })).json());
    assert.deepEqual((await list(student)).sections, [section]);
    assert.deepEqual((await list(instructor)).sections, [section, otherSection]);
    assert.equal((await list(student)).lectures.find(lecture => lecture.id === grouped.id).sectionId, section.id);
    assert.equal((await get('/api/students', grant([mathematics.id, physics.id]))).status, 200);
    assert.equal((await setAvailability(physics.id, false)).status, 200);
    assert.deepEqual((await list(student)).sections, [section]);
    assert.equal((await setAvailability(physics.id, true)).status, 200);
    assert.equal((await get('/api/students', grant([mathematics.id]))).status, 200);

    const path = '/api/lectures/' + grouped.id;
    const move = (data) => get(path, {
      method: 'PATCH', headers: { ...instructor, ...json }, body: JSON.stringify(data),
    });
    assert.equal((await move({ subjectId: physics.id, sectionId: section.id })).status, 400);
    assert.equal((await (await move({ subjectId: mathematics.id })).json()).lecture.sectionId, section.id);
    const moved = await move({ subjectId: physics.id });
    assert.equal(moved.status, 200);
    assert.equal((await moved.json()).lecture.sectionId, null);
    assert.equal((await get(path + '/video', { headers: student })).status, 404);
    assert.equal((await move({ subjectId: mathematics.id, sectionId: section.id })).status, 200);
    const cleared = await move({ subjectId: mathematics.id, sectionId: null });
    assert.equal((await cleared.json()).lecture.sectionId, null);
    assert.equal((await get(path + '/video', { headers: { ...student, Range: 'bytes=4-7' } })).status, 206);
    assert.equal((await get(path, { method: 'DELETE', headers: instructor })).status, 204);
  });

  assert.equal((await get('/api/students', grant([mathematics.id, physics.id]))).status, 200);
  assert.equal((await get(unassignedMedia, { headers: student })).status, 200);
  assert.equal((await setAvailability(physics.id, false)).status, 200);
  assert.ok(!(await publicPrices()).some(subject => subject.name === 'فيزياء'));
  assert.doesNotMatch(await (await get('/prices')).text(), /فيزياء/);
  assert.equal((await get(unassignedMedia, { headers: student })).status, 404);
  const visible = await (await get('/api/lectures', { headers: student })).json();
  assert.deepEqual(visible.lectures.map(lecture => lecture.subjectId), [mathematics.id]);
  assert.equal((await setAvailability(physics.id, true)).status, 200);
  assert.ok((await publicPrices()).some(subject => subject.name === 'فيزياء'));
  assert.equal((await get(unassignedMedia, { headers: student })).status, 200);
  assert.equal((await get('/api/students', grant([mathematics.id]))).status, 200);
  assert.equal((await get(unassignedMedia, { headers: student })).status, 404);

  await t.test('handouts follow current subject access and can be managed independently', async () => {
    const base = '/api/lectures/' + unassigned.id + '/handouts/';
    const id = randomUUID();
    const url = base + id;
    const name = 'ملخص الدرس.txt';
    const upload = (url, headers, name, body) => get(url + '?' + new URLSearchParams({ name }), {
      method: 'PUT', headers, body,
    });
    assert.deepEqual(lectures[0].handouts, []);
    assert.equal((await upload(url, { Cookie: instructor.Cookie }, name, 'notes')).status, 403);
    assert.equal((await upload(url, instructor, 'notes.html', 'notes')).status, 400);
    assert.equal((await upload(url, instructor, name, '')).status, 400);
    assert.equal((await upload(url, instructor, name, 'notes')).status, 201);
    assert.equal((await upload(url, instructor, name, 'notes')).status, 200);
    const second = base + randomUUID();
    assert.equal((await upload(second, instructor, 'slides.pptx', 'slides')).status, 201);
    assert.equal((await get(url)).status, 401);
    assert.equal((await get(url, { headers: student })).status, 404);
    assert.equal((await get('/api/students', grant([mathematics.id, physics.id]))).status, 200);
    const catalog = await (await get('/api/lectures', { headers: student })).json();
    assert.deepEqual(catalog.lectures.find(l => l.id === unassigned.id).handouts.map(h => h.name), [name, 'slides.pptx']);
    const download = await get(url, { headers: { ...student, 'Sec-Fetch-Dest': 'document' } });
    assert.equal(download.status, 200);
    assert.match(download.headers.get('cache-control'), /no-store/);
    assert.ok(download.headers.get('content-disposition').includes(encodeURIComponent(name)));
    assert.equal(await download.text(), 'notes');
    assert.equal((await get(url, { method: 'DELETE', headers: student })).status, 403);
    assert.equal((await get(second, { method: 'DELETE', headers: instructor })).status, 204);
    assert.equal((await get(second, { headers: student })).status, 404);
    assert.equal((await setAvailability(physics.id, false)).status, 200);
    assert.equal((await get(url, { method: 'HEAD', headers: student })).status, 404);
    assert.equal((await setAvailability(physics.id, true)).status, 200);
    assert.equal((await get('/api/students', grant([mathematics.id]))).status, 200);
    assert.equal((await get(url, { headers: student })).status, 404);
    assert.equal((await get(unassignedMedia, { headers: instructor })).status, 200);
  });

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

  const attemptStudentLogin = (password, headers = {}, rememberMe) => get('/api/login', {
    method: 'POST',
    headers: { ...json, ...headers },
    body: JSON.stringify({ username: studentId, password, role: 'student', rememberMe }),
  });
  const registeredCookie = student.Cookie.split('; ').find(cookie => cookie.startsWith('lec_device='));
  assert.ok(registeredCookie);
  const changedIp = { Cookie: registeredCookie, 'X-Real-IP': '192.0.2.11' };
  const signedInAt = Date.now();
  const knownLogin = await attemptStudentLogin(studentPassword, changedIp, true);
  assert.equal(knownLogin.status, 200);
  const rememberedCookie = knownLogin.headers.getSetCookie().find(cookie => cookie.startsWith('lec_session='));
  assert.match(rememberedCookie, /; HttpOnly; SameSite=Strict; Max-Age=2592000(?:;|$)/);
  const sessionDb = new DatabaseSync(join(mediaDirectory, 'lec-web.sqlite'), { readOnly: true });
  try {
    const { expires_at } = sessionDb.prepare(`
      SELECT s.expires_at FROM sessions s JOIN users u ON u.email = s.email WHERE u.username = ?
    `).get(studentId);
    assert.ok(expires_at >= signedInAt + 2592000 * 1000 && expires_at <= Date.now() + 2592000 * 1000);
  } finally {
    sessionDb.close();
  }
  const knownSession = knownLogin.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ');
  assert.ok(knownSession.includes(registeredCookie));
  assert.equal((await (await get('/api/session', { headers: { Cookie: knownSession } })).json()).user.username, studentId);
  const playbackAfterNetworkChange = await get(media, { headers: { Cookie: knownSession, 'X-Real-IP': '192.0.2.12', Range: 'bytes=4-7' } });
  assert.equal(playbackAfterNetworkChange.status, 206);
  await playbackAfterNetworkChange.arrayBuffer();

  const sessionCookieOnly = knownSession.split('; ')[0];
  assert.equal((await get(media, { headers: { Cookie: sessionCookieOnly } })).status, 401);
  assert.equal((await attemptStudentLogin('wrong-password')).status, 401);

  const alerts = async () => (await (await get('/api/device-alerts', { headers: instructor })).json()).alerts;
  for (let attempts = 1; attempts <= 4; attempts++) {
    const blocked = await attemptStudentLogin(studentPassword, {}, true);
    assert.equal(blocked.status, 403);
    const result = await blocked.json();
    assert.equal(result.code, 'DEVICE_MISMATCH');
    assert.equal(result.attempts, attempts);
    assert.equal(result.instructorNotified, attempts === 4);
    assert.equal((await alerts()).length, attempts === 4 ? 1 : 0);
    assert.equal((await get(media, { method: 'HEAD', headers: { Cookie: knownSession } })).status, 200);
  }
  const [alert] = await alerts();
  assert.equal(alert.username, studentId);
  assert.equal(alert.attempts, 4);
  assert.ok(alert.lastAttempt);

  const reset = await get('/api/students/device-reset', {
    method: 'POST', headers: { ...instructor, ...json }, body: JSON.stringify({ username: studentId }),
  });
  assert.equal(reset.status, 204);
  assert.deepEqual(await alerts(), []);
  assert.equal((await get(media, { headers: { Cookie: knownSession } })).status, 401);
  const recoveredSession = await login(studentId, studentPassword, 'student');
  assert.ok(!recoveredSession.Cookie.includes(registeredCookie));
  assert.equal((await get(media, { headers: recoveredSession, method: 'HEAD' })).status, 200);
  const updatePassword = (password) => get('/api/students/password', {
    method: 'POST',
    headers: { ...instructor, ...json },
    body: JSON.stringify({ username: studentId, password, newUsername: '99999999' }),
  });
  assert.equal((await updatePassword('thirteenchars')).status, 400);
  const newPassword = 'anotherPass1';
  assert.equal((await updatePassword(newPassword)).status, 204);
  assert.equal((await get(media, { headers: recoveredSession })).status, 401);
  assert.equal((await attemptStudentLogin(studentPassword, recoveredSession)).status, 401);
  const rotatedSession = await login(studentId, newPassword, 'student', recoveredSession);
  assert.equal((await get(media, { headers: rotatedSession })).status, 200);
  const revoke = await get('/api/students', {
    method: 'PATCH',
    headers: { ...instructor, ...json },
    body: JSON.stringify({ username: studentId, active: false }),
  });
  assert.ok(revoke.ok);
  assert.ok([401, 403].includes((await get(media, { headers: rotatedSession })).status));

  await t.test('owner analytics count media bytes and deleting a student removes their access', async () => {
    const created = await get('/api/students', {
      method: 'POST', headers: { ...instructor, ...json },
      body: JSON.stringify({ name: 'حساب لاختبار الحذف', subjectIds: [mathematics.id] }),
    });
    assert.equal(created.status, 201);
    const { credentials: account } = await created.json();
    const session = await login(account.username, account.password, 'student');

    const handout = media.replace(/video$/, 'handouts/' + randomUUID());
    const notes = 'ملخص تجريبي';
    const upload = await get(handout + '?' + new URLSearchParams({ name: 'ملخص تجريبي.txt' }), {
      method: 'PUT', headers: { ...instructor, 'Content-Type': 'application/octet-stream' }, body: notes,
    });
    assert.equal(upload.status, 201);
    const before = await ownerOverview();
    const stream = await get(media, { headers: { ...session, Range: 'bytes=4-7' } });
    assert.equal(stream.status, 206);
    assert.equal((await stream.arrayBuffer()).byteLength, 4);
    const file = await get(handout, { headers: session });
    assert.equal(file.status, 200);
    assert.equal(await file.text(), notes);
    const after = await ownerOverview();
    assert.equal(after.traffic.hours24.videoBytes - before.traffic.hours24.videoBytes, 4);
    assert.equal(after.traffic.hours24.handoutBytes - before.traffic.hours24.handoutBytes, Buffer.byteLength(notes));
    assert.equal(after.traffic.hours24.videoResponses - before.traffic.hours24.videoResponses, 1);
    assert.ok(after.traffic.days30.requests >= after.traffic.days7.requests);
    assert.ok(after.subjectUsage.find(subject => subject.name === mathematics.name).handoutBytes >= Buffer.byteLength(notes));
    assert.ok(!JSON.stringify(after).includes(account.password));
    const removeStudent = (username, headers = {}) => get('/api/students', {
      method: 'DELETE', headers: { ...json, ...headers }, body: JSON.stringify({ username }),
    });
    assert.equal((await removeStudent(account.username)).status, 401);
    assert.equal((await removeStudent(account.username, session)).status, 403);
    assert.equal((await removeStudent(account.username, { Cookie: instructor.Cookie })).status, 403);
    assert.equal((await removeStudent(adminUsername, instructor)).status, 404);
    assert.equal((await removeStudent(account.username, instructor)).status, 204);
    assert.equal((await removeStudent(account.username, instructor)).status, 404);
    assert.equal((await removeStudent(studentId, instructor)).status, 204);
    assert.deepEqual(await (await get('/api/session', { headers: session })).json(), { user: null, csrfToken: null });
    assert.equal((await get(media, { headers: session })).status, 401);
    assert.equal((await get(handout, { headers: session })).status, 401);
    assert.equal(await (await get(handout, { headers: instructor })).text(), notes);
    assert.equal((await get('/api/login', {
      method: 'POST', headers: json, body: JSON.stringify({ ...account, role: 'student' }),
    })).status, 401);
    assert.equal((await ownerOverview()).students, 0);
    const auditDb = new DatabaseSync(join(mediaDirectory, 'lec-web.sqlite'), { readOnly: true });
    try {
      for (const table of ['student_devices', 'student_subjects', 'lecture_progress']) {
        assert.equal(auditDb.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count, 0);
      }
      assert.deepEqual(auditDb.prepare('PRAGMA foreign_key_check').all(), []);
      assert.ok(auditDb.prepare('SELECT SUM(videoBytes) AS total FROM site_metrics_hourly').get().total >= 4);
    } finally {
      auditDb.close();
    }
  });
});
