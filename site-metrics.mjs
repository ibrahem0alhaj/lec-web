const hourMs = 60 * 60 * 1000;
const dayHours = 24;
const latencyLimits = [25, 50, 100, 250, 500, 1000, 2500, 5000];
const latencyColumns = [...latencyLimits, 'overflow'].map(limit => 'latency_' + limit);
const totals = [
  'requests', 'aborted', 'clientErrors', 'serverErrors', 'bytesSent', 'videoBytes',
  'handoutBytes', 'videoResponses', 'handoutResponses', 'measured', 'startTimeMs',
];
const columns = [...totals, ...latencyColumns];
const emptyMetrics = () => Object.fromEntries(columns.map(column => [column, 0]));

function sumMetrics(rows) {
  const total = emptyMetrics();
  for (const row of rows) for (const column of columns) total[column] += row[column];
  const percentile = Math.ceil(total.measured * .95);
  let samples = 0;
  let p95 = null;
  if (percentile) {
    for (const [index, limit] of latencyLimits.entries()) {
      samples += total[latencyColumns[index]];
      if (samples >= percentile) {
        p95 = limit;
        break;
      }
    }
  }
  const { measured, startTimeMs, ...counts } = Object.fromEntries(totals.map(key => [key, total[key]]));
  return {
    ...counts,
    averageStartMs: measured ? Math.round(startTimeMs / measured) : null,
    p95StartMs: p95,
    p95OverMs: measured && p95 === null ? latencyLimits.at(-1) : null,
  };
}

export function createSiteMetrics(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS site_metrics_hourly (
    hour INTEGER PRIMARY KEY,
    ${columns.map(column => `${column} INTEGER NOT NULL`).join(',\n')}
  )`);
  const writeBucket = db.prepare(`
    INSERT INTO site_metrics_hourly (hour, ${columns.join(', ')})
    VALUES (${Array(columns.length + 1).fill('?').join(', ')})
    ON CONFLICT(hour) DO UPDATE SET
    ${columns.map(column => `${column} = ${column} + excluded.${column}`).join(', ')}
  `);
  const select = db.prepare('SELECT * FROM site_metrics_hourly WHERE hour BETWEEN ? AND ? ORDER BY hour');
  const prune = db.prepare('DELETE FROM site_metrics_hourly WHERE hour < ?');
  const pending = new Map();
  let lastPrunedHour;

  function flush() {
    if (!pending.size) return;
    const hour = Math.floor(Date.now() / hourMs);
    db.exec('BEGIN IMMEDIATE');
    try {
      for (const [key, counts] of pending) writeBucket.run(key, ...columns.map(column => counts[column]));
      if (lastPrunedHour !== hour) prune.run(hour - 30 * dayHours + 1);
      db.exec('COMMIT');
      pending.clear();
      lastPrunedHour = hour;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  // Analytics failures should never interrupt a lecture or prevent sign-in.
  const flushPeriodically = () => {
    try { flush(); } catch (error) { console.error('Could not save site metrics:', error.code ?? 'unknown error'); }
  };
  setInterval(flushPeriodically, 15_000).unref();

  function observe(req, res) {
    const start = performance.now();
    let responseStart;
    let bodyBytes = 0;
    const { write, end, writeHead } = res;
    function countChunk(chunk, encoding) {
      if (typeof chunk === 'string') bodyBytes += Buffer.byteLength(chunk, typeof encoding === 'string' ? encoding : undefined);
      else if (chunk instanceof Uint8Array) bodyBytes += chunk.byteLength;
    }
    res.write = function (...args) {
      const result = write.apply(this, args);
      countChunk(...args);
      return result;
    };
    res.end = function (...args) {
      const previous = bodyBytes;
      countChunk(...args);
      try { return end.apply(this, args); } catch (error) { bodyBytes = previous; throw error; }
    };
    res.writeHead = function (...args) {
      const result = writeHead.apply(this, args);
      responseStart ??= Math.max(0, Math.round(performance.now() - start));
      return result;
    };

    function record(completed) {
      const hour = Math.floor(Date.now() / hourMs);
      if (!pending.has(hour)) pending.set(hour, emptyMetrics());
      const counts = pending.get(hour);
      counts.requests++;
      if (!completed) {
        counts.aborted++;
        return;
      }
      if (res.statusCode >= 500) counts.serverErrors++;
      else if (res.statusCode >= 400) counts.clientErrors++;
      if (responseStart !== undefined) {
        const index = latencyLimits.findIndex(limit => responseStart <= limit);
        counts.measured++;
        counts.startTimeMs += responseStart;
        counts[latencyColumns[index < 0 ? latencyLimits.length : index]]++;
      }
      if (req.method === 'HEAD' || res.statusCode === 204 || res.statusCode === 304) return;
      counts.bytesSent += bodyBytes;
      if (bodyBytes && res.statusCode >= 200 && res.statusCode < 300) {
        const path = req.url.split('?', 1)[0];
        if (/^\/api\/lectures\/[^/]+\/video$/.test(path)) {
          counts.videoBytes += bodyBytes;
          counts.videoResponses++;
        } else if (/^\/api\/lectures\/[^/]+\/handouts\/[^/]+$/.test(path)) {
          counts.handoutBytes += bodyBytes;
          counts.handoutResponses++;
        }
      }
    }
    res.once('finish', () => record(true));
    res.once('close', () => { if (!res.writableFinished) record(false); });
  }

  function snapshot(now = Date.now()) {
    flush();
    const hour = Math.floor(now / hourMs);
    const rows = select.all(hour - 30 * dayHours + 1, hour);
    const recent = rows.filter(row => row.hour > hour - dayHours);
    const buckets = Array.from({ length: 12 }, (_, index) => {
      const from = hour - 23 + index * 2;
      const group = recent.filter(row => row.hour >= from && row.hour < from + 2);
      return { from: from * hourMs, requests: group.reduce((n, row) => n + row.requests, 0) };
    });
    return {
      observedSince: rows.length ? rows[0].hour * hourMs : null,
      hours24: sumMetrics(recent),
      days7: sumMetrics(rows.filter(row => row.hour > hour - 7 * dayHours)),
      days30: sumMetrics(rows),
      buckets,
    };
  }

  return { observe, snapshot, flush: flushPeriodically };
}
