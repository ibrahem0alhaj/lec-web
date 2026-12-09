import { execFile } from 'node:child_process';
import { createHash, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { createReadStream, mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { open, realpath, rename, stat, statfs, unlink } from 'node:fs/promises';
import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { extname, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { dailyArtworkPath, dailyArtworkPaths } from './daily-artwork.mjs';
import { createSiteMetrics } from './site-metrics.mjs';

const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT || 3000);
const root = fileURLToPath(new URL('.', import.meta.url));
const dataDir = resolve(root, process.env.DATA_DIR || 'data');
const mediaDir = resolve(dataDir, 'media');
const publicDir = resolve(root, 'public');
const publicRoot = realpathSync(publicDir);
const origin = process.env.PUBLIC_ORIGIN ? new URL(process.env.PUBLIC_ORIGIN).origin : null;
const publicSiteOrigin = /^https?:\/\//.test(origin ?? '') ? origin : null;
const secureCookie = process.env.COOKIE_SECURE === '1' || origin?.startsWith('https://');
const ownerLoginPath = process.env.OWNER_LOGIN_PATH || '';
if (ownerLoginPath && !/^\/control-[a-f0-9]{48}$/.test(ownerLoginPath)) {
  throw new Error('OWNER_LOGIN_PATH must be /control- followed by 48 lowercase hexadecimal characters.');
}
const trustedProxyIps = new Set((process.env.TRUSTED_PROXY_IPS || '').split(',').map(ip => ip.trim()).filter(Boolean));
const deviceAlertThreshold = 4;
const deviceCookieSeconds = 400 * 24 * 60 * 60;
const sessionLifetimeSeconds = 12 * 60 * 60;
const rememberedStudentSessionSeconds = 30 * 24 * 60 * 60;
const rememberedStaffSessionSeconds = 7 * 24 * 60 * 60;
const maxVideoBytes = 600 * 1024 * 1024;
const deriveKey = promisify(scrypt);

process.umask(0o077);
function ensurePrivateStorage(path) {
  if ([publicDir, publicRoot].some(dir => path === dir || path.startsWith(dir + sep))) {
    throw new Error('Set DATA_DIR to a location outside the public directory.');
  }
}

ensurePrivateStorage(dataDir);
mkdirSync(dataDir, { recursive: true });
ensurePrivateStorage(realpathSync(dataDir));
mkdirSync(mediaDir, { recursive: true });
ensurePrivateStorage(realpathSync(mediaDir));
const db = new DatabaseSync(resolve(dataDir, 'lec-web.sqlite'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS users (
    email TEXT PRIMARY KEY,
    role TEXT NOT NULL CHECK (role IN ('student', 'admin')),
    password TEXT NOT NULL,
    expires_at TEXT,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE REFERENCES users(email) ON DELETE CASCADE,
    csrf_token TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS student_devices (
    email TEXT PRIMARY KEY REFERENCES users(email) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    linked_at TEXT NOT NULL,
    blocked_attempts INTEGER NOT NULL DEFAULT 0,
    last_blocked_at TEXT
  );

  CREATE TABLE IF NOT EXISTS lectures (
    id TEXT PRIMARY KEY,
    title_en TEXT NOT NULL,
    title_ar TEXT NOT NULL,
    description_en TEXT NOT NULL,
    description_ar TEXT NOT NULL,
    subject_en TEXT NOT NULL,
    subject_ar TEXT NOT NULL,
    duration_minutes INTEGER,
    created_at TEXT NOT NULL,
    size INTEGER NOT NULL,
    mime_type TEXT NOT NULL
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS handouts (
    id TEXT PRIMARY KEY,
    lecture_id TEXT NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    size INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS handouts_by_lecture ON handouts(lecture_id);

  CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS lecture_sections (
    id INTEGER PRIMARY KEY,
    subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    UNIQUE (subject_id, name)
  );
  CREATE TABLE IF NOT EXISTS site_content (
    key TEXT PRIMARY KEY,
    body TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS subject_prices (
    subject_id INTEGER PRIMARY KEY REFERENCES subjects(id) ON DELETE CASCADE,
    first_midterm INTEGER NOT NULL CHECK(first_midterm >= 0),
    second_midterm INTEGER NOT NULL CHECK(second_midterm >= 0),
    final INTEGER NOT NULL CHECK(final >= 0)
  );
  CREATE TABLE IF NOT EXISTS student_subjects (
    email TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE,
    subject_id INTEGER NOT NULL REFERENCES subjects(id),
    PRIMARY KEY (email, subject_id)
  );
  CREATE TABLE IF NOT EXISTS lecture_progress (
    email TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE,
    lecture_id TEXT NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
    position_seconds REAL NOT NULL CHECK (position_seconds >= 0),
    duration_seconds REAL CHECK (duration_seconds > 0),
    watched INTEGER NOT NULL CHECK (watched IN (0, 1)),
    updated_at INTEGER NOT NULL,
    revision INTEGER NOT NULL CHECK (revision > 0),
    PRIMARY KEY (email, lecture_id)
  );
`);
db.exec('CREATE INDEX IF NOT EXISTS lecture_progress_by_lecture ON lecture_progress(lecture_id)');
if (!db.prepare('PRAGMA table_info(lectures)').all().some(column => column.name === 'subject_id')) {
  db.exec(`
    BEGIN IMMEDIATE;
    ALTER TABLE lectures ADD COLUMN subject_id INTEGER REFERENCES subjects(id);
    INSERT INTO subjects (name)
      SELECT DISTINCT COALESCE(NULLIF(trim(subject_ar), ''), 'محاضرات غير مصنفة')
      FROM lectures WHERE 1 ON CONFLICT(name) DO NOTHING;
    UPDATE lectures SET subject_id = (
      SELECT id FROM subjects WHERE name = COALESCE(NULLIF(trim(lectures.subject_ar), ''), 'محاضرات غير مصنفة')
    );
    COMMIT;
  `);
}
db.exec('CREATE INDEX IF NOT EXISTS lectures_by_subject ON lectures(subject_id)');
if (!db.prepare('PRAGMA table_info(lectures)').all().some(column => column.name === 'section_id')) {
  db.exec('ALTER TABLE lectures ADD COLUMN section_id INTEGER REFERENCES lecture_sections(id) ON DELETE SET NULL');
}
db.exec('CREATE INDEX IF NOT EXISTS lectures_by_section ON lectures(section_id)');

const lectureSections = {
  list: db.prepare('SELECT id, subject_id AS subjectId, name FROM lecture_sections ORDER BY id'),
  forStudent: db.prepare(`
    SELECT c.id, c.subject_id AS subjectId, c.name FROM lecture_sections c
    JOIN subjects s ON s.id = c.subject_id AND s.active = 1
    JOIN student_subjects ss ON ss.subject_id = c.subject_id AND ss.email = ?
    ORDER BY c.id
  `),
  find: db.prepare('SELECT 1 FROM lecture_sections WHERE id = ? AND subject_id = ?'),
  create: db.prepare(`
    INSERT INTO lecture_sections (subject_id, name) VALUES (?, ?)
    ON CONFLICT(subject_id, name) DO NOTHING RETURNING id, subject_id AS subjectId, name
  `),
};
const pricingIntroduction = {
  read: db.prepare("SELECT body FROM site_content WHERE key = 'pricing-introduction'"),
  save: db.prepare(`
    INSERT INTO site_content (key, body) VALUES ('pricing-introduction', ?)
    ON CONFLICT(key) DO UPDATE SET body = excluded.body
  `),
};

const subjects = {
  list: db.prepare(`
    SELECT s.id, s.name, s.active, p.first_midterm, p.second_midterm, p.final
    FROM subjects s LEFT JOIN subject_prices p ON p.subject_id = s.id ORDER BY s.name, s.id
  `),
  publishedPrices: db.prepare(`
    SELECT s.name, p.first_midterm, p.second_midterm, p.final
    FROM subjects s JOIN subject_prices p ON p.subject_id = s.id
    WHERE s.active = 1 ORDER BY s.name, s.id
  `),
  savePrices: db.prepare(`
    INSERT INTO subject_prices (subject_id, first_midterm, second_midterm, final)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(subject_id) DO UPDATE SET
      first_midterm = excluded.first_midterm, second_midterm = excluded.second_midterm, final = excluded.final
  `),
  active: db.prepare('SELECT id, name FROM subjects WHERE id = ? AND active = 1'),
  forStudent: db.prepare(`
    SELECT s.id, s.name, s.active
    FROM subjects s JOIN student_subjects ss ON ss.subject_id = s.id
    WHERE ss.email = ? AND (? OR s.active = 1)
    ORDER BY s.name, s.id
  `),
  grant: db.prepare('INSERT INTO student_subjects (email, subject_id) VALUES (?, ?)'),
  clearGrants: db.prepare('DELETE FROM student_subjects WHERE email = ?'),
  allowed: db.prepare(`
    SELECT 1 FROM student_subjects ss JOIN subjects s ON s.id = ss.subject_id
    WHERE ss.email = ? AND s.id = ? AND s.active = 1
  `),
};


class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function badInput(message) {
  throw new HttpError(400, 'INVALID_INPUT', message);
}

function normalizeDigits(value) {
  return value
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x6f0));
}

function normalizeUsername(value) {
  return typeof value === 'string' ? normalizeDigits(value.trim().toLowerCase()) : '';
}

const usernamePattern = /^[a-z0-9][a-z0-9._-]{2,39}$/;
const studentIdPattern = /^[0-9]{8}$/;

// Preserve the legacy account keys used by subscriptions, sessions, and device locks.
if (!db.prepare('PRAGMA table_info(users)').all().some(column => column.name === 'username')) {
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(`
      ALTER TABLE users ADD COLUMN username TEXT;
      ALTER TABLE users ADD COLUMN display_name TEXT;
      CREATE UNIQUE INDEX users_by_username ON users(username);
    `);
    const assignUsername = db.prepare('UPDATE users SET username = ?, display_name = ? WHERE email = ?');
    for (const user of db.prepare("SELECT email FROM users WHERE role = 'admin' ORDER BY email").all()) {
      const name = user.email.split('@')[0];
      assignUsername.run(chooseInstructorUsername(name), name, user.email);
    }
    for (const user of db.prepare("SELECT email FROM users WHERE role = 'student' ORDER BY email").all()) {
      assignUsername.run(generateStudentId(), user.email.split('@')[0], user.email);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

if (!db.prepare('PRAGMA table_info(users)').all().some(column => column.name === 'is_owner')) {
  db.exec('ALTER TABLE users ADD COLUMN is_owner INTEGER NOT NULL DEFAULT 0 CHECK(is_owner IN (0, 1))');
}

function generateStudentId() {
  const inUse = db.prepare('SELECT 1 FROM users WHERE username = ?');
  let id;
  do {
    id = String(randomInt(10_000_000, 100_000_000));
  } while (inUse.get(id));
  return id;
}

function chooseInstructorUsername(name) {
  const candidate = normalizeUsername(name);
  const base = usernamePattern.test(candidate) ? candidate.slice(0, 35) : 'instructor';
  const inUse = db.prepare('SELECT 1 FROM users WHERE username = ?');
  let username = base;
  for (let suffix = 2; inUse.get(username); suffix++) username = base + '-' + suffix;
  return username;
}

function findStudent(value) {
  const username = normalizeUsername(value);
  const student = studentIdPattern.test(username) &&
    db.prepare("SELECT * FROM users WHERE role = 'student' AND username = ?").get(username);
  if (!student) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على حساب الطالب.');
  return student;
}

function validateNewPassword(value) {
  if (typeof value !== 'string' || value.length < 12 || value.length > 256) {
    badInput('استخدم كلمة مرور من ١٢ إلى ٢٥٦ حرفًا.');
  }
}

async function hashPassword(value) {
  const salt = randomBytes(16).toString('hex');
  const hash = await deriveKey(value, salt, 64);
  return salt + ':' + hash.toString('hex');
}

async function verifyPassword(value, stored) {
  const [salt, expected] = stored.split(':');
  const hash = await deriveKey(value, salt, 64);
  return timingSafeEqual(hash, Buffer.from(expected, 'hex'));
}

const legacyAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const configuredAdmin = process.env.ADMIN_USERNAME;
const adminPassword = process.env.ADMIN_PASSWORD;
const adminLoginProvided = Boolean(configuredAdmin || legacyAdminEmail);
if (adminLoginProvided !== Boolean(adminPassword)) {
  throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD to configure the instructor account.');
}
if (adminLoginProvided) {
  validateNewPassword(adminPassword);
  const existing = configuredAdmin
    ? db.prepare('SELECT * FROM users WHERE username = ?').get(normalizeUsername(configuredAdmin))
    : db.prepare('SELECT * FROM users WHERE email = ?').get(legacyAdminEmail);
  const username = configuredAdmin ? normalizeUsername(configuredAdmin)
    : existing?.username ?? chooseInstructorUsername(legacyAdminEmail.split('@')[0]);
  if (!usernamePattern.test(username)) throw new Error('ADMIN_USERNAME must contain 3–40 letters, digits, dots, dashes or underscores.');
  if (existing && (existing.role !== 'admin' || existing.is_owner)) {
    throw new Error('The configured instructor username belongs to another account.');
  }
  if (!existing) {
    db.prepare(`
      INSERT INTO users (email, username, display_name, role, password, created_at)
      VALUES (?, ?, ?, 'admin', ?, ?)
    `).run(configuredAdmin ? randomUUID() : legacyAdminEmail, username, username,
      await hashPassword(adminPassword), new Date().toISOString());
  } else if (!(await verifyPassword(adminPassword, existing.password))) {
    const password = await hashPassword(adminPassword);
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('UPDATE users SET password = ? WHERE email = ?').run(password, existing.email);
      db.prepare('DELETE FROM sessions WHERE email = ?').run(existing.email);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}
const ownerUsername = normalizeUsername(process.env.OWNER_USERNAME);
const ownerPassword = process.env.OWNER_PASSWORD;
if (process.env.OWNER_USERNAME || ownerPassword) {
  if (!ownerLoginPath || !usernamePattern.test(ownerUsername) || !ownerPassword) {
    throw new Error('Set OWNER_LOGIN_PATH, OWNER_USERNAME and OWNER_PASSWORD to initialize the owner.');
  }
  validateNewPassword(ownerPassword);
  const existing = db.prepare('SELECT * FROM users WHERE username = ?').get(ownerUsername);
  if (existing && !existing.is_owner) throw new Error('The owner username belongs to another account.');
  if (!existing) {
    db.prepare(`
      INSERT INTO users (email, username, display_name, role, password, created_at, is_owner)
      VALUES (?, ?, ?, 'admin', ?, ?, 1)
    `).run(randomUUID(), ownerUsername, ownerUsername, await hashPassword(ownerPassword), new Date().toISOString());
  } else if (!(await verifyPassword(ownerPassword, existing.password))) {
    const password = await hashPassword(ownerPassword);
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('UPDATE users SET password = ? WHERE email = ?').run(password, existing.email);
      db.prepare('DELETE FROM sessions WHERE email = ?').run(existing.email);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}
if (!db.prepare("SELECT 1 FROM users WHERE role = 'admin'").get()) {
  throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD before the first start.');
}
if (process.argv.includes('--initialize')) {
  db.close();
  console.log('Instructor account initialized.');
  process.exit(0);
}
const dummyPassword = await hashPassword(randomBytes(32).toString('hex'));

const studentDevices = {
  find: db.prepare('SELECT * FROM student_devices WHERE email = ?'),
  register: db.prepare(`
    INSERT INTO student_devices (email, token_hash, linked_at)
    VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING
  `),
  recordBlocked: db.prepare(`
    UPDATE student_devices
    SET blocked_attempts = blocked_attempts + 1, last_blocked_at = ?
    WHERE email = ? RETURNING *
  `),
  alerts: db.prepare(`
    SELECT u.username, u.display_name, d.blocked_attempts, d.last_blocked_at
    FROM student_devices d JOIN users u ON u.email = d.email
    WHERE d.blocked_attempts >= ? ORDER BY d.last_blocked_at DESC
  `),
  reset: db.prepare('DELETE FROM student_devices WHERE email = ?'),
};

const sessions = {
  find: db.prepare(`
    SELECT s.token_hash, s.csrf_token, s.expires_at AS session_expires_at,
      u.email, u.username, u.display_name, u.role, u.active, u.is_owner,
      d.token_hash AS device_token_hash
    FROM sessions s JOIN users u ON u.email = s.email
    LEFT JOIN student_devices d ON d.email = u.email
    WHERE s.token_hash = ? AND s.expires_at > ?
  `),
  create: db.prepare(`
    INSERT INTO sessions (token_hash, email, csrf_token, expires_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(email) DO UPDATE SET
      token_hash = excluded.token_hash,
      csrf_token = excluded.csrf_token,
      expires_at = excluded.expires_at
  `),
  delete: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
  deleteForEmail: db.prepare('DELETE FROM sessions WHERE email = ?'),
  prune: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
};

const liveStreams = new Map();
const loginAttempts = new Map();

function sessionHash(rawToken) {
  return createHash('sha256').update(rawToken).digest('hex');
}

function normalizeIp(ip) {
  if (ip.startsWith('::ffff:') && isIP(ip.slice(7)) === 4) return ip.slice(7);
  return ip;
}

function clientIp(req) {
  const peer = normalizeIp(req.socket.remoteAddress || '');
  if (!trustedProxyIps.has(peer)) return peer;
  // A trusted proxy must overwrite this header with a single verified address.
  const forwarded = req.headers['x-real-ip'];
  return typeof forwarded === 'string' && isIP(forwarded) ? normalizeIp(forwarded) : '';
}

function readTokenCookie(req, name) {
  const cookie = req.headers.cookie?.split(';').find(part => part.trimStart().startsWith(name + '='));
  const token = cookie?.trim().slice(name.length + 1);
  return /^[a-f0-9]{64}$/.test(token ?? '') ? token : null;
}

function requestDeviceHash(req, email) {
  const token = readTokenCookie(req, 'lec_device');
  return token ? sessionHash(email + ':' + token) : null;
}

function getSession(req) {
  const token = readTokenCookie(req, 'lec_session');
  const session = token && sessions.find.get(sessionHash(token), Date.now());
  if (session?.role === 'student' && (!session.device_token_hash ||
      session.device_token_hash !== requestDeviceHash(req, session.email))) {
    return undefined;
  }
  return session;
}

function hasAccess(user) {
  return user.active === 1;
}

function publicUser(user) {
  return {
    username: user.username,
    name: user.display_name,
    role: user.role,
    owner: user.is_owner === 1,
    subjects: user.role === 'student' ? subjects.forStudent.all(user.email, 0).map(publicSubject) : [],
  };
}

function requireUser(session, role) {
  if (!session) throw new HttpError(401, 'AUTH_REQUIRED', 'سجّل الدخول للمتابعة.');
  if (!hasAccess(session)) {
    throw new HttpError(403, 'ACCESS_INACTIVE', 'حسابك غير نشط.');
  }
  if (role && session.role !== role) {
    throw new HttpError(403, 'FORBIDDEN', role === 'student' ? 'هذا الإجراء مخصص للطالب.' : 'هذا الإجراء مخصص للمُدرّس.');
  }
  return session;
}

function requireOwner(session) {
  requireUser(session, 'admin');
  if (!session.is_owner) throw new HttpError(403, 'FORBIDDEN', 'هذا الإجراء مخصص لمالك الموقع.');
  return session;
}

function checkOrigin(req) {
  const requestOrigin = req.headers.origin;
  const sameHost = requestOrigin === 'http://' + req.headers.host ||
    requestOrigin === 'https://' + req.headers.host;
  if (req.headers['sec-fetch-site'] === 'cross-site' ||
      (requestOrigin && (origin ? requestOrigin !== origin : !sameHost))) {
    throw new HttpError(403, 'FORBIDDEN', 'مصدر الطلب غير مسموح به.');
  }
}

function requireCsrf(req, session) {
  checkOrigin(req);
  const token = req.headers['x-csrf-token'];
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token) ||
      !timingSafeEqual(Buffer.from(token), Buffer.from(session.csrf_token))) {
    throw new HttpError(403, 'FORBIDDEN', 'رمز الأمان مفقود أو غير صالح.');
  }
}

function privateCookie(name, token, seconds) {
  const cookie = name + '=' + token + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + seconds;
  return secureCookie ? cookie + '; Secure' : cookie;
}

function stopStreams(matches) {
  for (const [controller, stream] of liveStreams) {
    if (matches(stream)) controller.abort();
  }
}

function revokeSessions(email) {
  sessions.deleteForEmail.run(email);
  stopStreams(stream => stream.email === email);
}

function limitLogin(key, limit, windowMs) {
  const now = Date.now();
  let bucket = loginAttempts.get(key);
  if (!bucket || bucket.until <= now) {
    if (loginAttempts.size >= 10_000) {
      throw new HttpError(429, 'RATE_LIMITED', 'محاولات دخول كثيرة. حاول مجددًا لاحقًا.');
    }
    bucket = { count: 0, until: now + windowMs };
    loginAttempts.set(key, bucket);
  }
  if (bucket.count >= limit) {
    throw new HttpError(429, 'RATE_LIMITED', 'محاولات دخول كثيرة. حاول مجددًا لاحقًا.');
  }
  bucket.count += 1;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of loginAttempts) {
    if (bucket.until <= now) loginAttempts.delete(key);
  }
  sessions.prune.run(now);
  stopStreams(stream => stream.sessionExpiresAt <= now);
}, 30_000).unref();

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new HttpError(415, 'UNSUPPORTED_TYPE', 'أرسل البيانات بتنسيق JSON.');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 16 * 1024) throw new HttpError(413, 'TOO_LARGE', 'حجم الطلب أكبر من الحد المسموح.');
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    badInput('أرسل بيانات JSON صالحة.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) badInput('أرسل كائن JSON.');
  return body;
}

async function signIn(req, res, ownerSignIn = false) {
  checkOrigin(req);
  const ip = clientIp(req);
  limitLogin('ip:' + (ip || req.socket.remoteAddress), 120, 60_000);
  const body = await readJson(req);
  const username = normalizeUsername(body.username);
  if (!usernamePattern.test(username) || !['student', 'admin'].includes(body.role) ||
      typeof body.password !== 'string' || body.password.length > 256 ||
      (body.rememberMe !== undefined && typeof body.rememberMe !== 'boolean')) {
    badInput('أدخل اسم المستخدم وكلمة المرور ونوع الحساب.');
  }
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  const registered = user?.role === 'student' && studentDevices.find.get(user.email);
  const knownBrowser = registered && registered.token_hash === requestDeviceHash(req, user.email);
  const accountLimitKey = 'username:' + username + (knownBrowser ? ':registered' : '');
  limitLogin(accountLimitKey, 8, 5 * 60_000);
  const storedPassword = user?.password ?? dummyPassword;
  const pastedPassword = body.role === 'student'
    ? body.password.replace(/^[\s\p{Bidi_Control}]+|[\s\p{Bidi_Control}]+$/gu, '')
    : body.password;
  // Keep exact passwords valid, including ones set by an instructor with spaces.
  const passwordOk = await verifyPassword(body.password, storedPassword) ||
    (pastedPassword !== body.password && /^[A-Za-z0-9_-]{12}$/.test(pastedPassword) &&
      await verifyPassword(pastedPassword, storedPassword));
  if (!user || !passwordOk || user.role !== body.role || Boolean(user.is_owner) !== ownerSignIn) {
    throw new HttpError(401, 'INVALID_LOGIN', 'اسم المستخدم أو كلمة المرور غير صحيحة.');
  }

  const { email } = user;
  // Password or access could have changed while scrypt was running.
  const current = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!current || current.password !== user.password) {
    throw new HttpError(401, 'INVALID_LOGIN', 'اسم المستخدم أو كلمة المرور غير صحيحة.');
  }
  requireUser(current);
  const cookies = [];
  if (current.role === 'student') {
    const deviceToken = readTokenCookie(req, 'lec_device') ?? randomBytes(32).toString('hex');
    const deviceHash = sessionHash(email + ':' + deviceToken);
    const timestamp = new Date().toISOString();
    studentDevices.register.run(email, deviceHash, timestamp);
    const device = studentDevices.find.get(email);
    if (device.token_hash !== deviceHash) {
      const blocked = studentDevices.recordBlocked.get(timestamp, email);
      json(res, 403, {
        code: 'DEVICE_MISMATCH',
        error: 'هذا الحساب مرتبط بمتصفح آخر.',
        attempts: blocked.blocked_attempts,
        instructorNotified: blocked.blocked_attempts >= deviceAlertThreshold,
      });
      return;
    }
    cookies.push(privateCookie('lec_device', deviceToken, deviceCookieSeconds));

    const existingSession = getSession(req);
    if (existingSession?.email === email && body.rememberMe === undefined) {
      loginAttempts.delete(accountLimitKey);
      res.setHeader('Set-Cookie', cookies);
      json(res, 200, { user: publicUser(current), csrfToken: existingSession.csrf_token });
      return;
    }
  }
  const rememberedLifetime = current.role === 'student' ? rememberedStudentSessionSeconds : rememberedStaffSessionSeconds;
  const lifetime = body.rememberMe ? rememberedLifetime : sessionLifetimeSeconds;
  const token = randomBytes(32).toString('hex');
  const csrfToken = randomBytes(32).toString('hex');
  sessions.create.run(sessionHash(token), email, csrfToken, Date.now() + lifetime * 1000);
  stopStreams(stream => stream.email === email);
  loginAttempts.delete(accountLimitKey);
  cookies.unshift(privateCookie('lec_session', token, lifetime));
  res.setHeader('Set-Cookie', cookies);
  json(res, 200, { user: publicUser(current), csrfToken });
}

function publicStudent(row) {
  const device = studentDevices.find.get(row.email);
  return {
    username: row.username,
    name: row.display_name,
    subjects: subjects.forStudent.all(row.email, 1).map(publicSubject),
    active: hasAccess(row),
    createdAt: row.created_at,
    device: device ? {
      linkedAt: device.linked_at,
      blockedAttempts: device.blocked_attempts,
      lastBlockedAt: device.last_blocked_at,
    } : null,
  };
}

function publicSubject(row) {
  return { id: row.id, name: row.name, active: row.active === 1 };
}

function priceAmounts(row) {
  return { firstMidterm: row.first_midterm, secondMidterm: row.second_midterm, final: row.final };
}

function publicPricing() {
  return {
    introduction: pricingIntroduction.read.get()?.body ?? '',
    subjects: subjects.publishedPrices.all().map(row => ({ name: row.name, prices: priceAmounts(row) })),
  };
}

function readPrices(prices) {
  return ['firstMidterm', 'secondMidterm', 'final'].map(key => {
    const price = prices?.[key];
    if (typeof price === 'string') {
      const decimal = normalizeDigits(price.trim()).replace('٫', '.');
      const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(decimal);
      if (match) {
        const [, whole, fraction = ''] = match;
        const halalas = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
        if (Number.isSafeInteger(halalas)) return halalas;
      }
    }
    throw new HttpError(400, 'INVALID_PRICE', 'أدخل الأسعار الثلاثة بالريال السعودي وبحد أقصى منزلتين عشريتين.');
  });
}

function requireActiveSubject(id) {
  const subject = Number.isSafeInteger(id) && id > 0 && subjects.active.get(id);
  if (!subject) throw new HttpError(400, 'INVALID_SUBJECT', 'اختر مادة متاحة.');
  return subject;
}

async function createLectureSection(req, res, subjectId) {
  const body = await readJson(req);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 100 || /[\x00-\x1f\x7f]/u.test(name)) {
    badInput('أدخل اسم القسم في سطر واحد بما لا يزيد عن ١٠٠ حرف.');
  }
  requireUser(getSession(req), 'admin');
  requireActiveSubject(subjectId);
  const section = lectureSections.create.get(subjectId, name);
  if (!section) throw new HttpError(409, 'SECTION_EXISTS', 'يوجد قسم بهذا الاسم في المادة.');
  json(res, 201, { section });
}

function requireLectureSection(subjectId, sectionId) {
  if (sectionId === null || sectionId === undefined) return null;
  if (!Number.isSafeInteger(sectionId) || sectionId < 1 || !lectureSections.find.get(sectionId, subjectId)) {
    throw new HttpError(400, 'INVALID_SECTION', 'اختر قسمًا تابعًا للمادة.');
  }
  return sectionId;
}

async function savePricingIntroduction(req, res) {
  const body = await readJson(req);
  if (typeof body.introduction !== 'string' || body.introduction.length > 2000) {
    badInput('اكتب نبذة لا تزيد عن ٢٠٠٠ حرف.');
  }
  const introduction = body.introduction.replace(/\r\n?/g, '\n').trim();
  requireUser(getSession(req), 'admin');
  pricingIntroduction.save.run(introduction);
  json(res, 200, { introduction });
}

async function createSubject(req, res) {
  const body = await readJson(req);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 100) badInput('أدخل اسم المادة بما لا يزيد عن ١٠٠ حرف.');
  const prices = readPrices(body.prices);
  requireUser(getSession(req), 'admin');
  db.exec('BEGIN IMMEDIATE');
  let subject;
  try {
    subject = db.prepare(`
      INSERT INTO subjects (id, name) VALUES (?, ?) ON CONFLICT(name) DO NOTHING RETURNING *
    `).get(randomInt(1, 2 ** 48 - 1), name);
    if (!subject) throw new HttpError(409, 'SUBJECT_EXISTS', 'اسم المادة موجود بالفعل.');
    subjects.savePrices.run(subject.id, ...prices);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  json(res, 201, { subject: publicSubject(subject) });
}

async function updateSubjectPrices(req, res, id) {
  const body = await readJson(req);
  const prices = readPrices(body.prices);
  requireUser(getSession(req), 'admin');
  if (!db.prepare('SELECT 1 FROM subjects WHERE id = ?').get(id)) {
    throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على المادة.');
  }
  subjects.savePrices.run(id, ...prices);
  res.writeHead(204).end();
}

async function setSubjectAvailability(req, res, id) {
  const body = await readJson(req);
  if (typeof body.active !== 'boolean') badInput('حدّد حالة ظهور المادة.');
  requireUser(getSession(req), 'admin');
  const row = db.prepare('UPDATE subjects SET active = ? WHERE id = ? RETURNING *').get(Number(body.active), id);
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على المادة.');
  if (!body.active) stopStreams(stream => stream.role === 'student' && stream.subjectId === id);
  json(res, 200, { subject: publicSubject(row) });
}

function deleteSubject(res, id) {
  db.exec('BEGIN IMMEDIATE');
  try {
    if (db.prepare('SELECT 1 FROM lectures WHERE subject_id = ?').get(id)) {
      throw new HttpError(409, 'SUBJECT_HAS_LECTURES', 'انقل محاضرات المادة قبل حذفها.');
    }
    db.prepare('DELETE FROM student_subjects WHERE subject_id = ?').run(id);
    const { changes } = db.prepare('DELETE FROM subjects WHERE id = ?').run(id);
    if (!changes) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على المادة.');
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  res.writeHead(204).end();
}

function readSubjectIds(value) {
  if (!Array.isArray(value) || value.length > 1000 ||
      value.some(id => !Number.isSafeInteger(id) || id < 1)) {
    badInput('حدّد المواد المشترك بها الطالب.');
  }
  return new Set(value);
}

async function createStudent(req, res) {
  const body = await readJson(req);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 120) badInput('أدخل اسم الطالب بما لا يزيد عن ١٢٠ حرفًا.');
  const subjectIds = readSubjectIds(body.subjectIds);
  if (!subjectIds.size) badInput('اختر مادة واحدة على الأقل للطالب الجديد.');
  const password = randomBytes(9).toString('base64url');
  const passwordHash = await hashPassword(password);
  requireUser(getSession(req), 'admin');
  db.exec('BEGIN IMMEDIATE');
  let student;
  try {
    for (const id of subjectIds) requireActiveSubject(id);
    student = db.prepare(`
      INSERT INTO users (email, username, display_name, role, password, created_at)
      VALUES (?, ?, ?, 'student', ?, ?) RETURNING *
    `).get(randomUUID(), generateStudentId(), name, passwordHash, new Date().toISOString());
    for (const id of subjectIds) subjects.grant.run(student.email, id);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  json(res, 201, { student: publicStudent(student), credentials: { username: student.username, password } });
}

async function saveStudentSubscriptions(req, res) {
  const body = await readJson(req);
  const subjectIds = readSubjectIds(body.subjectIds);
  requireUser(getSession(req), 'admin');
  const student = findStudent(body.username);
  const { email } = student;
  db.exec('BEGIN IMMEDIATE');
  try {
    const assigned = new Set(subjects.forStudent.all(email, 1).map(subject => subject.id));
    for (const id of subjectIds) {
      if (!assigned.has(id)) requireActiveSubject(id);
    }
    db.prepare('UPDATE users SET active = 1 WHERE email = ?').run(email);
    subjects.clearGrants.run(email);
    for (const id of subjectIds) subjects.grant.run(email, id);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  stopStreams(stream => stream.email === email && !subjectIds.has(stream.subjectId));
  json(res, 200, { student: publicStudent({ ...student, active: 1 }) });
}

async function changeStudentPassword(req, res) {
  const body = await readJson(req);
  if (typeof body.password !== 'string' || body.password.length < 10 || body.password.length > 12) {
    badInput('استخدم كلمة مرور من ١٠ إلى ١٢ حرفًا.');
  }
  const hash = await hashPassword(body.password);
  requireUser(getSession(req), 'admin');
  const student = findStudent(body.username);
  db.prepare('UPDATE users SET password = ? WHERE email = ?').run(hash, student.email);
  revokeSessions(student.email);
  loginAttempts.delete('username:' + student.username);
  loginAttempts.delete('username:' + student.username + ':registered');
  res.writeHead(204).end();
}

async function revokeStudent(req, res) {
  const body = await readJson(req);
  if (body.active !== false) badInput('لتجديد اشتراك الطالب، أعد تفعيله.');
  requireUser(getSession(req), 'admin');
  const { email } = findStudent(body.username);
  db.exec('BEGIN IMMEDIATE');
  let student;
  try {
    student = db.prepare(`
      UPDATE users SET active = 0 WHERE role = 'student' AND email = ? RETURNING *
    `).get(email);
    if (!student) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على حساب الطالب.');
    revokeSessions(email);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  json(res, 200, { student: publicStudent(student) });
}

async function deleteStudent(req, res) {
  const body = await readJson(req);
  requireUser(getSession(req), 'admin');
  const { email, username } = findStudent(body.username);
  // SQLite cascades the deletion to sessions, browser links, and subject assignments.
  db.prepare("DELETE FROM users WHERE email = ? AND role = 'student'").run(email);
  stopStreams(stream => stream.email === email);
  loginAttempts.delete('username:' + username);
  loginAttempts.delete('username:' + username + ':registered');
  res.writeHead(204).end();
}

const listHandouts = db.prepare('SELECT id, name, size FROM handouts WHERE lecture_id = ? ORDER BY rowid');
const findHandout = db.prepare('SELECT id, name, size FROM handouts WHERE lecture_id = ? AND id = ?');
const handoutPath = id => resolve(mediaDir, 'handout-' + id);

function publicLecture(row) {
  return {
    id: row.id,
    handouts: listHandouts.all(row.id),
    title: row.title_ar || 'محاضرة بلا عنوان',
    description: row.description_ar,
    subject: row.subject_name ?? row.subject_ar,
    subjectId: row.subject_id,
    sectionId: row.section_id,
    durationMinutes: row.duration_minutes,
    createdAt: row.created_at,
    size: row.size,
    mimeType: row.mime_type,
  };
}

const findProgress = db.prepare('SELECT * FROM lecture_progress WHERE email = ? AND lecture_id = ?');
const saveProgress = db.prepare(`
  INSERT INTO lecture_progress (email, lecture_id, position_seconds, duration_seconds, watched, updated_at, revision)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(email, lecture_id) DO UPDATE SET
    position_seconds = excluded.position_seconds, duration_seconds = excluded.duration_seconds,
    watched = excluded.watched, updated_at = excluded.updated_at, revision = excluded.revision
  RETURNING *
`);

function publicProgress(row) {
  return row?.revision ? {
    positionSeconds: row.position_seconds,
    durationSeconds: row.duration_seconds,
    watched: Boolean(row.watched),
    updatedAt: row.updated_at,
    revision: row.revision,
  } : null;
}

async function updateLectureProgress(req, res, id) {
  const body = await readJson(req);
  const { revision, positionSeconds, durationSeconds, ended, watched } = body;
  const markerOnly = typeof watched === 'boolean';
  const validPosition = Number.isFinite(positionSeconds) && positionSeconds >= 0 &&
    Number.isFinite(durationSeconds) && durationSeconds > 0 && durationSeconds <= Number.MAX_SAFE_INTEGER &&
    positionSeconds <= durationSeconds;
  if (!Number.isSafeInteger(revision) || revision < 0 ||
      (markerOnly ? positionSeconds !== undefined || durationSeconds !== undefined || ended !== undefined
        : watched !== undefined || !validPosition || (ended !== undefined && typeof ended !== 'boolean'))) {
    badInput('بيانات تقدّم المشاهدة غير صالحة.');
  }
  // Serialize revision checks with writes, including deployments sharing one SQLite volume.
  db.exec('BEGIN IMMEDIATE');
  let row;
  let conflict;
  try {
    const session = requireUser(getSession(req), 'student');
    requireCsrf(req, session);
    authorizedLecture(session, id);
    const current = findProgress.get(session.email, id);
    conflict = (current?.revision ?? 0) !== revision;
    if (conflict) {
      row = current;
    } else {
      const duration = markerOnly ? current?.duration_seconds ?? null : durationSeconds;
      const oldPosition = current?.position_seconds ?? 0;
      const completed = markerOnly ? watched : Boolean(current?.watched ||
        (ended && positionSeconds >= durationSeconds - Math.min(2, durationSeconds * .05)));
      const position = markerOnly
        ? (!watched && duration !== null && oldPosition >= duration - Math.min(2, duration * .05) ? 0 : oldPosition)
        : positionSeconds;
      row = saveProgress.get(session.email, id, position, duration, Number(completed), Date.now(), revision + 1);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  const progress = publicProgress(row);
  if (conflict) return json(res, 409, { code: 'PROGRESS_CHANGED', progress });
  return json(res, 200, { progress });
}

function lectureText(params, key, maxLength) {
  const value = params.get(key)?.trim() || '';
  if (value.length > maxLength) badInput('بيانات المحاضرة أطول من الحد المسموح.');
  return value;
}

async function removeFile(file) {
  try {
    await unlink(file);
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('Could not remove a media file:', error.code);
  }
}

function validVideoHeader(header, mime) {
  return mime === 'video/mp4'
    ? header.toString('ascii', 4, 8) === 'ftyp'
    : header.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
}

const uploading = new Set();

async function uploadLecture(req, res, params, session) {
  const mime = req.headers['content-type']?.split(';')[0].trim().toLowerCase();
  if (mime !== 'video/mp4' && mime !== 'video/webm') {
    throw new HttpError(415, 'UNSUPPORTED_TYPE', 'ارفع فيديو بتنسيق MP4 أو WebM.');
  }
  if (Number(req.headers['content-length']) > maxVideoBytes) {
    throw new HttpError(413, 'TOO_LARGE', 'الحد الأقصى لحجم الفيديو ٦٠٠ ميبيبايت.');
  }

  const title = lectureText(params, 'title', 160);
  const description = lectureText(params, 'description', 2_000);
  const subjectId = requireActiveSubject(Number(params.get('subjectId'))).id;
  const sectionValue = params.get('sectionId');
  const sectionId = requireLectureSection(subjectId, sectionValue ? Number(sectionValue) : null);
  if (!title) badInput('أدخل عنوان المحاضرة.');
  const durationValue = params.get('durationMinutes')?.trim();
  const duration = durationValue ? Number(normalizeDigits(durationValue)) : null;
  if (duration !== null && (!Number.isInteger(duration) || duration < 1 || duration > 1_440)) {
    badInput('أدخل مدة بين دقيقة واحدة و١٤٤٠ دقيقة.');
  }
  if (uploading.has(session.email)) {
    throw new HttpError(409, 'UPLOAD_IN_PROGRESS', 'انتظر حتى يكتمل الرفع الحالي.');
  }

  const id = randomUUID();
  const pending = resolve(mediaDir, id + '.part');
  const destination = resolve(mediaDir, id);
  uploading.add(session.email);
  let finalFileCreated = false;
  let lectureSaved = false;
  try {
    const file = await open(pending, 'wx', 0o600);
    let size = 0;
    const header = Buffer.alloc(8);
    try {
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        if (size < header.length) chunk.copy(header, size, 0, header.length - size);
        size += chunk.length;
        if (size > maxVideoBytes) {
          throw new HttpError(413, 'TOO_LARGE', 'الحد الأقصى لحجم الفيديو ٦٠٠ ميبيبايت.');
        }
        if (size >= header.length && size - chunk.length < header.length && !validVideoHeader(header, mime)) {
          throw new HttpError(415, 'UNSUPPORTED_TYPE', 'الملف لا يطابق تنسيق الفيديو المحدد.');
        }
        await file.writeFile(chunk);
      }
      if (size < header.length) badInput('ملف الفيديو المرفوع فارغ أو غير مكتمل.');
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(pending, destination);
    finalFileCreated = true;
    requireUser(getSession(req), 'admin');
    const subject = requireActiveSubject(subjectId);
    requireLectureSection(subjectId, sectionId);
    const lecture = db.prepare(`
      INSERT INTO lectures (
        id, title_en, title_ar, description_en, description_ar, subject_en, subject_ar,
        duration_minutes, created_at, size, mime_type, subject_id, section_id
      ) VALUES (?, '', ?, '', ?, '', ?, ?, ?, ?, ?, ?, ?) RETURNING *
    `).get(id, title, description, subject.name,
      duration, new Date().toISOString(), size, mime, subject.id, sectionId);
    lectureSaved = true;
    json(res, 201, { lecture: publicLecture(lecture) });
  } finally {
    if (!finalFileCreated) await removeFile(pending);
    if (finalFileCreated && !lectureSaved) await removeFile(destination);
    uploading.delete(session.email);
  }
}

const maxHandoutBytes = 64 * 1024 * 1024;

async function uploadHandout(req, res, lectureId, id, name) {
  if (!name || name.length > 255 || /[\x00-\x1f\x7f/\\]/u.test(name) ||
      !/\.(pdf|docx?|pptx?|txt)$/i.test(name)) {
    badInput('اختر ملف PDF أو Word أو PowerPoint أو ملفًا نصيًا باسم صالح.');
  }
  const checkSize = size => {
    if (size > maxHandoutBytes) throw new HttpError(413, 'HANDOUT_TOO_LARGE', 'الحد الأقصى لكل مرفق ٦٤ ميبيبايت.');
  };
  checkSize(Number(req.headers['content-length']));
  // A retry after a lost response returns the already committed attachment.
  const existing = findHandout.get(lectureId, id);
  if (existing) return json(res, 200, { handout: existing });
  const path = handoutPath(id);
  let file;
  try {
    file = await open(path, 'wx', 0o600);
  } catch (error) {
    if (error.code === 'EEXIST') throw new HttpError(409, 'HANDOUT_BUSY', 'الملف قيد الرفع. أعد المحاولة.');
    throw error;
  }
  let saved = false;
  try {
    let size = 0;
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      checkSize(size);
      await file.writeFile(chunk);
    }
    if (!size) badInput('لا يمكن رفع ملف فارغ.');
    await file.sync();
    authorizedLecture(requireUser(getSession(req), 'admin'), lectureId);
    db.prepare('INSERT INTO handouts (id, lecture_id, name, size) VALUES (?, ?, ?, ?)').run(id, lectureId, name, size);
    saved = true;
    json(res, 201, { handout: { id, name, size } });
  } finally {
    await file.close();
    if (!saved) await removeFile(path);
  }
}

async function downloadHandout(req, res, lectureId, id) {
  const handout = findHandout.get(lectureId, id);
  if (!handout) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على المرفق.');
  const file = await open(handoutPath(id), 'r');
  try {
    authorizedLecture(requireUser(getSession(req)), lectureId);
    if (!findHandout.get(lectureId, id)) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على المرفق.');
    const filename = encodeURIComponent(handout.name).replace(/['()*]/g, c => '%' + c.charCodeAt(0).toString(16));
    res.writeHead(200, {
      'Content-Disposition': "attachment; filename*=UTF-8''" + filename,
      'Content-Type': 'application/octet-stream',
      'Content-Length': handout.size,
    });
    if (req.method === 'HEAD') res.end();
    else await pipeline(file.createReadStream(), res);
  } finally {
    await file.close();
  }
}

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) {
    const length = BigInt(match[2]);
    if (length === 0n) return null;
    return { start: length >= BigInt(size) ? 0 : size - Number(length), end: size - 1 };
  }
  const start = BigInt(match[1]);
  const end = match[2] ? BigInt(match[2]) : BigInt(size - 1);
  if (start >= BigInt(size) || end < start) return null;
  return { start: Number(start), end: end >= BigInt(size) ? size - 1 : Number(end) };
}

function authorizedLecture(session, id) {
  const row = db.prepare('SELECT size, mime_type, subject_id FROM lectures WHERE id = ?').get(id);
  if (!row || (session.role === 'student' && !subjects.allowed.get(session.email, row.subject_id))) {
    throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على المحاضرة.');
  }
  return row;
}

// Posters inherit the lecture's lifetime and are never served as public assets.
db.exec(`CREATE TABLE IF NOT EXISTS lecture_posters (
  lecture_id TEXT PRIMARY KEY REFERENCES lectures(id) ON DELETE CASCADE,
  jpeg BLOB NOT NULL
)`);
const cachedPoster = db.prepare('SELECT jpeg FROM lecture_posters WHERE lecture_id = ?');
const savePoster = db.prepare('INSERT OR IGNORE INTO lecture_posters SELECT id, ? FROM lectures WHERE id = ?');
const extractFrame = promisify(execFile);
const posterJobs = new Map();
let posterQueue = Promise.resolve();

async function lecturePoster(id, mime) {
  const cached = cachedPoster.get(id);
  if (cached) return cached.jpeg;
  if (posterJobs.has(id)) return posterJobs.get(id);
  // Decode one video at a time, sharing the result across simultaneous viewers.
  const job = posterQueue.then(async () => {
    const { stdout } = await extractFrame('ffmpeg', [
      '-nostdin', '-loglevel', 'error', '-protocol_whitelist', 'file',
      '-f', mime === 'video/mp4' ? 'mov' : 'matroska', '-threads', '1',
      '-i', resolve(mediaDir, id), '-map', '0:v:0', '-an', '-filter_threads', '1',
      '-vf', 'scale=640:360:force_original_aspect_ratio=decrease,setsar=1,thumbnail=48',
      '-frames:v', '1', '-c:v', 'mjpeg', '-threads', '1', '-q:v', '3', '-f', 'image2pipe', 'pipe:1',
    ], { encoding: 'buffer', timeout: 12000, maxBuffer: 2 * 1024 * 1024 });
    if (!stdout.length) throw new Error('No video frame');
    savePoster.run(stdout, id);
    return stdout;
  }).finally(() => posterJobs.delete(id));
  posterJobs.set(id, job);
  posterQueue = job.catch(() => {});
  return job;
}

async function servePoster(req, res, id, session) {
  const row = authorizedLecture(session, id);
  let jpeg;
  try {
    jpeg = await lecturePoster(id, row.mime_type);
  } catch {
    // Older or unreadable media can still be opened in the player.
  }
  authorizedLecture(requireUser(getSession(req)), id);
  if (!jpeg) return res.writeHead(302, { Location: dailyArtworkPath() }).end();
  res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': jpeg.length });
  res.end(req.method === 'HEAD' ? undefined : jpeg);
}

async function streamLecture(req, res, id, session) {
  authorizedLecture(session, id);
  const path = resolve(mediaDir, id);
  let file;
  try {
    file = await open(path, 'r');
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new HttpError(404, 'NOT_FOUND', 'ملف الفيديو غير متاح.');
    }
    throw error;
  }
  try {
    const session = requireUser(getSession(req));
    const row = authorizedLecture(session, id);
    const rangeHeader = req.headers.range;
    const range = rangeHeader ? parseRange(rangeHeader, row.size) : undefined;
    const headers = {
      'Content-Type': row.mime_type,
      'Accept-Ranges': 'bytes',
      'Content-Disposition': 'inline',
    };
    if (rangeHeader && !range) {
      res.writeHead(416, { ...headers, 'Content-Range': 'bytes */' + row.size });
      res.end();
      return;
    }
    if (range) {
      headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + row.size;
      headers['Content-Length'] = range.end - range.start + 1;
    } else {
      headers['Content-Length'] = row.size;
    }
    res.writeHead(range ? 206 : 200, headers);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    const controller = new AbortController();
    liveStreams.set(controller, {
      lectureId: id,
      subjectId: row.subject_id,
      email: session.email,
      tokenHash: session.token_hash,
      sessionExpiresAt: session.session_expires_at,
      role: session.role,
    });
    try {
      await pipeline(file.createReadStream(range), res, { signal: controller.signal });
    } catch (error) {
      if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE' && error.name !== 'AbortError') throw error;
    } finally {
      liveStreams.delete(controller);
    }
  } finally {
    await file.close();
  }
}

const publicTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const cacheableAssets = new Set([
  '/app.js', '/styles.css', '/ishraqat-fahm.webp',
  '/fonts/plex-arabic-regular.woff2', '/fonts/plex-arabic-bold.woff2',
  ...dailyArtworkPaths,
]);

async function databaseFileBytes(path) {
  try {
    return (await stat(path)).size;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return 0;
  }
}

async function ownerOverview(req, res) {
  const [disk, ...databaseFiles] = await Promise.all([
    statfs(mediaDir),
    ...['', '-wal', '-shm'].map(suffix => databaseFileBytes(resolve(dataDir, 'lec-web.sqlite' + suffix))),
  ]);
  requireOwner(getSession(req));
  const totals = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'student') AS students,
      (SELECT COUNT(*) FROM users WHERE role = 'student' AND active = 1) AS activeStudents,
      (SELECT COUNT(*) FROM users WHERE role = 'admin' AND is_owner = 0) AS instructors,
      (SELECT COUNT(*) FROM users WHERE role = 'admin' AND is_owner = 0 AND active = 1) AS activeInstructors,
      (SELECT COUNT(*) FROM sessions JOIN users USING(email) WHERE sessions.expires_at > ? AND users.active = 1 AND users.role = 'student') AS signedInStudents,
      (SELECT COUNT(*) FROM student_devices) AS linkedBrowsers,
      (SELECT COUNT(*) FROM subjects WHERE active = 1) AS visibleSubjects,
      (SELECT COUNT(*) FROM subjects) AS subjects,
      (SELECT COUNT(*) FROM subject_prices) AS pricedSubjects,
      (SELECT COUNT(*) FROM student_subjects) AS assignments,
      (SELECT COUNT(*) FROM lectures) AS lectures,
      (SELECT COALESCE(SUM(size), 0) FROM lectures) AS videoBytes,
      (SELECT COALESCE(SUM(duration_minutes), 0) FROM lectures) AS lectureMinutes,
      (SELECT COUNT(*) FROM handouts) AS handouts,
      (SELECT COALESCE(SUM(size), 0) FROM handouts) AS handoutBytes,
      (SELECT COUNT(*) FROM lecture_posters) AS posters,
      (SELECT COALESCE(SUM(length(jpeg)), 0) FROM lecture_posters) AS posterBytes,
      (SELECT COUNT(*) FROM student_devices WHERE blocked_attempts >= ?) AS flaggedStudents
  `).get(Date.now(), deviceAlertThreshold);
  const subjectUsage = db.prepare(`
    WITH files AS (SELECT lecture_id, COUNT(*) AS handouts, SUM(size) AS bytes FROM handouts GROUP BY lecture_id)
    SELECT s.name, COUNT(l.id) AS lectures, COALESCE(SUM(l.size), 0) AS videoBytes,
      COALESCE(SUM(files.handouts), 0) AS handouts, COALESCE(SUM(files.bytes), 0) AS handoutBytes
    FROM subjects s
    LEFT JOIN lectures l ON l.subject_id = s.id
    LEFT JOIN files ON files.lecture_id = l.id
    GROUP BY s.id ORDER BY videoBytes + handoutBytes DESC, s.name, s.id
  `).all();
  return json(res, 200, {
    ...totals,
    databaseBytes: databaseFiles.reduce((total, size) => total + size, 0),
    diskTotalBytes: disk.blocks * disk.bsize,
    diskUsedBytes: (disk.blocks - disk.bfree) * disk.bsize,
    diskAvailableBytes: disk.bavail * disk.bsize,
    activeStreams: liveStreams.size,
    subjectUsage,
    traffic: siteMetrics.snapshot(),
  });
}

function publicInstructor(row) {
  return { username: row.username, name: row.display_name, active: hasAccess(row), createdAt: row.created_at };
}

async function manageInstructors(req, res) {
  const body = await readJson(req);
  const username = normalizeUsername(body.username);
  if (!usernamePattern.test(username)) {
    throw new HttpError(400, 'INVALID_USERNAME', 'استخدم من ٣ إلى ٤٠ حرفًا لاتينيًا أو رقمًا.');
  }
  if (req.method === 'POST') {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 120) badInput('أدخل اسم المُدرّس.');
    validateNewPassword(body.password);
    const hash = await hashPassword(body.password);
    requireOwner(getSession(req));
    const instructor = db.prepare(`
      INSERT INTO users (email, username, display_name, role, password, created_at)
      VALUES (?, ?, ?, 'admin', ?, ?) ON CONFLICT(username) DO NOTHING RETURNING *
    `).get(randomUUID(), username, name, hash, new Date().toISOString());
    if (!instructor) throw new HttpError(409, 'USERNAME_IN_USE', 'اسم المستخدم مستخدم بالفعل.');
    return json(res, 201, { instructor: publicInstructor(instructor) });
  }
  let hash;
  if (req.method === 'PATCH' && body.password !== undefined) {
    validateNewPassword(body.password);
    hash = await hashPassword(body.password);
  } else if (req.method === 'PATCH' && typeof body.active !== 'boolean') {
    badInput('حدّد حالة حساب المُدرّس.');
  }
  requireOwner(getSession(req));
  const instructor = db.prepare(`
    SELECT * FROM users WHERE username = ? AND role = 'admin' AND is_owner = 0
  `).get(username);
  if (!instructor) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على حساب المُدرّس.');
  if (req.method === 'DELETE') {
    db.prepare('DELETE FROM users WHERE email = ?').run(instructor.email);
  } else if (hash) {
    db.prepare('UPDATE users SET password = ? WHERE email = ?').run(hash, instructor.email);
  } else {
    db.prepare('UPDATE users SET active = ? WHERE email = ?').run(Number(body.active), instructor.email);
  }
  revokeSessions(instructor.email);
  loginAttempts.delete('username:' + username);
  res.writeHead(204).end();
}

const homeView = readFileSync(resolve(root, 'views/home.html'), 'utf8');
const pricesView = readFileSync(resolve(root, 'views/prices.html'), 'utf8');
const publicPriceLabels = {
  firstMidterm: 'الاختبار النصفي الأول', secondMidterm: 'الاختبار النصفي الثاني', final: 'الاختبار النهائي',
};
const sarPrice = new Intl.NumberFormat('ar-SA', {
  style: 'currency', currency: 'SAR', minimumFractionDigits: 0, maximumFractionDigits: 2,
});

function escapeMarkup(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function renderPricingContent() {
  const { introduction, subjects } = publicPricing();
  const about = introduction ? `<section class="panel pricing-introduction" aria-labelledby="pricing-introduction-heading">
    <h2 id="pricing-introduction-heading">نبذة عن الموقع</h2>
    <p dir="auto">${escapeMarkup(introduction)}</p>
  </section>` : '';
  if (!subjects.length) return about + '<p class="empty">لم تُنشر أسعار الاشتراكات بعد.</p>';
  const cards = subjects.map(({ name, prices }) => `<article class="price-card">
    <h2 dir="auto">${escapeMarkup(name)}</h2>
    <dl>${Object.entries(publicPriceLabels).map(([key, label]) => `<div>
      <dt>${label}</dt><dd>${escapeMarkup(sarPrice.format(prices[key] / 100))}</dd>
    </div>`).join('')}</dl>
  </article>`);
  return about + `<div class="pricing-grid">${cards.join('')}</div>`;
}

function withCanonical(view, path) {
  const link = publicSiteOrigin ? `<link rel="canonical" href="${escapeMarkup(publicSiteOrigin + path)}">` : '';
  return view.replace('<!-- canonical -->', () => link);
}

function sendDocument(req, res, type, body) {
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) });
  res.end(req.method === 'HEAD' ? undefined : body);
}

async function servePublic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'طريقة الطلب غير مسموح بها.');
  }
  if (pathname === '/') return sendDocument(req, res, publicTypes['.html'], withCanonical(homeView, '/'));
  if (pathname === '/prices' || pathname === '/prices/') {
    const view = withCanonical(pricesView, '/prices').replace('<!-- pricing-content -->', renderPricingContent);
    return sendDocument(req, res, publicTypes['.html'], view);
  }
  if (pathname === '/robots.txt') {
    const sitemap = publicSiteOrigin ? `Sitemap: ${publicSiteOrigin}/sitemap.xml\n` : '';
    return sendDocument(req, res, 'text/plain; charset=utf-8', 'User-agent: *\nDisallow:\n' + sitemap);
  }
  if (pathname === '/sitemap.xml' && publicSiteOrigin) {
    const urls = ['/', '/prices'].map(path => `  <url><loc>${escapeMarkup(publicSiteOrigin + path)}</loc></url>`);
    const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n');
    return sendDocument(req, res, 'application/xml; charset=utf-8', sitemap);
  }
  if (pathname === '/artwork/today.webp' || pathname === '/lecture-hall.webp') {
    pathname = dailyArtworkPath();
  }
  const ownerPage = ownerLoginPath && (pathname === ownerLoginPath || pathname === ownerLoginPath + '/');
  const entry = ownerPage || /^\/(?:student|admin|instructor|login|dashboard)\/?$/.test(pathname);
  let target;
  try {
    target = resolve(publicDir, entry ? 'index.html' : '.' + decodeURIComponent(pathname));
  } catch {
    badInput('مسار الطلب غير صالح.');
  }
  const mime = publicTypes[extname(target)];
  if (!target.startsWith(publicDir + sep) || !mime) {
    throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على الصفحة.');
  }
  let file;
  try {
    target = await realpath(target);
    if (!target.startsWith(publicRoot + sep)) {
      throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على الصفحة.');
    }
    file = await stat(target, { bigint: true });
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
  }
  if (!file?.isFile()) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على الصفحة.');
  if (mime === publicTypes['.html']) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (cacheableAssets.has(pathname)) {
    const version = '"' + [file.size, file.mtimeNs, file.ctimeNs].map(value => value.toString(36)).join('-') + '"';
    const etag = 'W/' + version;
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'public, no-cache');
    const validators = req.headers['if-none-match']?.split(',') ?? [];
    if (validators.some(value => ['*', version, etag].includes(value.trim()))) {
      res.writeHead(304).end();
      return;
    }
  }
  res.writeHead(200, { 'Content-Type': mime, 'Content-Length': file.size.toString() });
  if (req.method === 'HEAD') {
    res.end();
  } else {
    await pipeline(createReadStream(target), res);
  }
}

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const { pathname, searchParams } = url;
  const method = req.method;
  if (ownerLoginPath && method === 'POST' && pathname === ownerLoginPath + '/login') {
    return signIn(req, res, true);
  }
  if (!pathname.startsWith('/api/')) return servePublic(req, res, pathname);
  res.setHeader('X-Robots-Tag', 'noindex');
  if (method === 'POST' && pathname === '/api/login') return signIn(req, res);

  if (method === 'GET' && pathname === '/api/prices') {
    return json(res, 200, publicPricing());
  }

  const session = getSession(req);
  if (method === 'PUT' && pathname === '/api/prices/introduction') {
    requireUser(session, 'admin');
    requireCsrf(req, session);
    return savePricingIntroduction(req, res);
  }
  if (method === 'GET' && pathname === '/api/session') {
    return json(res, 200, session && hasAccess(session)
      ? { user: publicUser(session), csrfToken: session.csrf_token }
      : { user: null, csrfToken: null });
  }
  if (method === 'POST' && pathname === '/api/logout') {
    checkOrigin(req);
    if (session) {
      requireCsrf(req, session);
      sessions.delete.run(session.token_hash);
      stopStreams(stream => stream.tokenHash === session.token_hash);
    }
    res.setHeader('Set-Cookie', privateCookie('lec_session', '', 0));
    res.writeHead(204).end();
    return;
  }
  if (method === 'GET' && pathname === '/api/owner/overview') {
    requireOwner(session);
    return ownerOverview(req, res);
  }
  if (pathname === '/api/owner/instructors') {
    requireOwner(session);
    if (method === 'GET') {
      const instructors = db.prepare(`
        SELECT username, display_name, active, created_at FROM users
        WHERE role = 'admin' AND is_owner = 0 ORDER BY created_at DESC, username
      `).all();
      return json(res, 200, { instructors: instructors.map(publicInstructor) });
    }
    if (['POST', 'PATCH', 'DELETE'].includes(method)) {
      requireCsrf(req, session);
      return manageInstructors(req, res);
    }
  }
  if (pathname === '/api/subjects') {
    requireUser(session, 'admin');
    if (method === 'GET') {
      return json(res, 200, { subjects: subjects.list.all().map(row => ({
        ...publicSubject(row), prices: row.first_midterm === null ? null : priceAmounts(row),
      })) });
    }
    if (method === 'POST') {
      requireCsrf(req, session);
      return createSubject(req, res);
    }
  }
  const sectionsMatch = /^\/api\/subjects\/(\d+)\/sections$/.exec(pathname);
  if (sectionsMatch && method === 'POST') {
    requireUser(session, 'admin');
    requireCsrf(req, session);
    return createLectureSection(req, res, Number(sectionsMatch[1]));
  }
  const subjectPricesMatch = /^\/api\/subjects\/(\d+)\/prices$/.exec(pathname);
  if (subjectPricesMatch && method === 'PUT') {
    requireUser(session, 'admin');
    requireCsrf(req, session);
    const id = Number(subjectPricesMatch[1]);
    if (!Number.isSafeInteger(id) || id < 1) badInput('معرّف المادة غير صالح.');
    return updateSubjectPrices(req, res, id);
  }
  const subjectMatch = /^\/api\/subjects\/(\d+)$/.exec(pathname);
  if (subjectMatch && (method === 'PATCH' || method === 'DELETE')) {
    requireUser(session, 'admin');
    requireCsrf(req, session);
    const id = Number(subjectMatch[1]);
    if (!Number.isSafeInteger(id) || id < 1) badInput('معرّف المادة غير صالح.');
    if (method === 'DELETE') return deleteSubject(res, id);
    return setSubjectAvailability(req, res, id);
  }
  if (method === 'GET' && pathname === '/api/device-alerts') {
    requireUser(session, 'admin');
    const alerts = studentDevices.alerts.all(deviceAlertThreshold).map(row => ({
      username: row.username, name: row.display_name, attempts: row.blocked_attempts, lastAttempt: row.last_blocked_at,
    }));
    return json(res, 200, { alerts });
  }
  if (method === 'POST' && pathname === '/api/students/device-reset') {
    requireUser(session, 'admin');
    requireCsrf(req, session);
    const body = await readJson(req);
    requireUser(getSession(req), 'admin');
    const { email, username } = findStudent(body.username);
    studentDevices.reset.run(email);
    revokeSessions(email);
    loginAttempts.delete('username:' + username);
    loginAttempts.delete('username:' + username + ':registered');
    res.writeHead(204).end();
    return;
  }
  if (method === 'POST' && pathname === '/api/students/password') {
    requireUser(session, 'admin');
    requireCsrf(req, session);
    return changeStudentPassword(req, res);
  }
  if (pathname === '/api/students') {
    requireUser(session, 'admin');
    if (method === 'GET') {
      const students = db.prepare("SELECT * FROM users WHERE role = 'student' ORDER BY created_at DESC, username").all();
      return json(res, 200, { students: students.map(publicStudent) });
    }
    requireCsrf(req, session);
    if (method === 'POST') return createStudent(req, res);
    if (method === 'PUT') return saveStudentSubscriptions(req, res);
    if (method === 'PATCH') return revokeStudent(req, res);
    if (method === 'DELETE') return deleteStudent(req, res);
  }
  if (pathname === '/api/lectures') {
    requireUser(session);
    if (method === 'GET') {
      const lectures = session.role === 'admin'
        ? db.prepare(`
          SELECT l.*, s.name AS subject_name FROM lectures l
          LEFT JOIN subjects s ON s.id = l.subject_id ORDER BY l.created_at DESC, l.id DESC
        `).all()
        : db.prepare(`
          SELECT l.*, s.name AS subject_name, p.position_seconds, p.duration_seconds, p.watched, p.updated_at, p.revision FROM lectures l
          JOIN subjects s ON s.id = l.subject_id AND s.active = 1
          JOIN student_subjects ss ON ss.subject_id = s.id AND ss.email = ?
          LEFT JOIN lecture_progress p ON p.lecture_id = l.id AND p.email = ss.email
          ORDER BY l.created_at DESC, l.id DESC
        `).all(session.email);
      return json(res, 200, {
        sections: session.role === 'student' ? lectureSections.forStudent.all(session.email) : lectureSections.list.all(),
        lectures: lectures.map(row => session.role === 'student'
          ? { ...publicLecture(row), progress: publicProgress(row) }
          : publicLecture(row)),
      });
    }
    if (method === 'POST') {
      requireUser(session, 'admin');
      requireCsrf(req, session);
      return uploadLecture(req, res, searchParams, session);
    }
  }
  const handoutMatch = /^\/api\/lectures\/([a-f0-9-]{36})\/handouts\/([a-f0-9-]{36})$/.exec(pathname);
  if (handoutMatch) {
    const [, lectureId, id] = handoutMatch;
    authorizedLecture(requireUser(session), lectureId);
    if (method === 'GET' || method === 'HEAD') return downloadHandout(req, res, lectureId, id);
    requireUser(session, 'admin');
    requireCsrf(req, session);
    if (method === 'PUT') return uploadHandout(req, res, lectureId, id, searchParams.get('name'));
    if (method === 'DELETE') {
      const { changes } = db.prepare('DELETE FROM handouts WHERE lecture_id = ? AND id = ?').run(lectureId, id);
      if (!changes) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على المرفق.');
      await removeFile(handoutPath(id));
      return res.writeHead(204).end();
    }
  }
  const lectureMatch = /^\/api\/lectures\/([a-f0-9-]{36})(\/video|\/poster|\/progress)?$/.exec(pathname);
  if (lectureMatch) {
    const [, id, resource] = lectureMatch;
    if (resource === '/progress' && method === 'PUT') {
      requireUser(session, 'student');
      requireCsrf(req, session);
      return updateLectureProgress(req, res, id);
    }
    if (resource === '/poster' && (method === 'GET' || method === 'HEAD')) {
      return servePoster(req, res, id, requireUser(session));
    }
    if (resource === '/video' && (method === 'GET' || method === 'HEAD')) {
      requireUser(session);
      const destination = req.headers['sec-fetch-dest'];
      if (destination === 'document' || destination === 'iframe' ||
          req.headers['sec-fetch-site'] === 'cross-site') {
        throw new HttpError(403, 'FORBIDDEN', 'افتح الفيديو من مكتبة المحاضرات.');
      }
      return streamLecture(req, res, id, session);
    }
    if (!resource && method === 'PATCH') {
      requireUser(session, 'admin');
      requireCsrf(req, session);
      const body = await readJson(req);
      requireUser(getSession(req), 'admin');
      const subject = requireActiveSubject(body.subjectId);
      const sectionId = requireLectureSection(subject.id, body.sectionId);
      const lecture = db.prepare(`
        UPDATE lectures
        SET subject_ar = ?, section_id = CASE WHEN subject_id = ? AND ? THEN section_id ELSE ? END, subject_id = ?
        WHERE id = ? RETURNING *
      `).get(subject.name, subject.id, Number(body.sectionId === undefined), sectionId, subject.id, id);
      if (!lecture) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على المحاضرة.');
      for (const [controller, stream] of liveStreams) {
        if (stream.lectureId !== id) continue;
        if (stream.role === 'student' && !subjects.allowed.get(stream.email, subject.id)) {
          controller.abort();
        } else {
          stream.subjectId = subject.id;
        }
      }
      return json(res, 200, { lecture: publicLecture(lecture) });
    }
    if (!resource && method === 'DELETE') {
      requireUser(session, 'admin');
      requireCsrf(req, session);
      const attachments = listHandouts.all(id);
      const { changes } = db.prepare('DELETE FROM lectures WHERE id = ?').run(id);
      if (!changes) throw new HttpError(404, 'NOT_FOUND', 'لم يُعثر على المحاضرة.');
      stopStreams(stream => stream.lectureId === id);
      await Promise.all(attachments.map(item => removeFile(handoutPath(item.id))));
      await removeFile(resolve(mediaDir, id));
      res.writeHead(204).end();
      return;
    }
  }
  throw new HttpError(404, 'NOT_FOUND', 'مسار الطلب غير موجود.');
}

const siteMetrics = createSiteMetrics(db);
const server = createServer({ maxHeaderSize: 64 * 1024, requestTimeout: 30 * 60_000 }, async (req, res) => {
  siteMetrics.observe(req, res);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "form-action 'self'",
    "img-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
  ].join('; '));
  try {
    await route(req, res);
  } catch (error) {
    if (res.headersSent || res.destroyed) {
      if (!res.destroyed) res.destroy();
      if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error(error);
      return;
    }
    if (!req.complete) res.setHeader('Connection', 'close');
    if (error instanceof HttpError) {
      json(res, error.status, { error: error.message, code: error.code });
    } else if (error.code === 'ENOSPC') {
      json(res, 507, { error: 'مساحة تخزين الفيديوهات ممتلئة.', code: 'INSUFFICIENT_STORAGE' });
    } else {
      console.error(error);
      json(res, 500, { error: 'حدث خطأ غير متوقع في الخادم.', code: 'INTERNAL_ERROR' });
    }
  }
});

process.once('SIGTERM', () => {
  siteMetrics.flush();
  process.exit(0);
});

server.listen(port, host, () => {
  console.log('LEC Web listening on ' + host + ':' + server.address().port);
});
