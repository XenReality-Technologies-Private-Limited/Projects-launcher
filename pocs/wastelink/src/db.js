import initSqlJs from 'sql.js';

let _sqlPromise = null;
function getSqlInstance() {
  if (!_sqlPromise) {
    _sqlPromise = initSqlJs({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/sql.js@1.14.0/dist/${file}`,
    });
  }
  return _sqlPromise;
}

function parseHMSToSeconds(str) {
  if (typeof str === 'number') return str;
  const parts = String(str).split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(str) || 0;
}

async function fetchDb(url) {
  const SQL      = await getSqlInstance();
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status} fetching ${url}`);
  const buffer = await response.arrayBuffer();
  return new SQL.Database(new Uint8Array(buffer));
}

function queryAll(db, sql) {
  const stmt = db.prepare(sql);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

// ── clip2_metrics.db ─────────────────────────────────────────────────────
//
// Four tables:
//   dwell_time     — one row per person, how long they stayed near the belt
//   packet_events  — one row per individual packet-opening event
//   packets_opened — one row per person, summary counts + rate ("accuracy")
//   people_count   — one row per second, how many people were near the belt
export async function loadWastelinkData(url) {
  const db = await fetchDb(url);

  const dwellTime = queryAll(
    db, 'SELECT person_id, entry_time, exit_time, dwell_seconds FROM dwell_time ORDER BY person_id ASC'
  ).map((r) => ({
    personId: Number(r.person_id),
    entrySeconds: parseHMSToSeconds(r.entry_time),
    exitSeconds: parseHMSToSeconds(r.exit_time),
    entryLabel: r.entry_time,
    exitLabel: r.exit_time,
    dwellSeconds: Number(r.dwell_seconds),
  }));

  const packetEvents = queryAll(
    db, 'SELECT person_id, event_time, event_seconds FROM packet_events ORDER BY event_seconds ASC'
  ).map((r) => ({
    personId: Number(r.person_id),
    eventLabel: r.event_time,
    eventSeconds: parseHMSToSeconds(r.event_seconds ?? r.event_time),
  }));

  const packetsOpened = queryAll(
    db, 'SELECT person_id, packets_opened, counted_from, counted_to, duration_seconds, packets_per_minute, packets_per_hour FROM packets_opened ORDER BY person_id ASC'
  ).map((r) => ({
    personId: Number(r.person_id),
    packetsOpened: Number(r.packets_opened),
    countedFrom: r.counted_from,
    countedTo: r.counted_to,
    durationSeconds: Number(r.duration_seconds),
    packetsPerMinute: Number(r.packets_per_minute),
    packetsPerHour: Number(r.packets_per_hour),
  }));

  const peopleCount = queryAll(
    db, 'SELECT video_time, person_count FROM people_count ORDER BY video_time ASC'
  ).map((r) => ({
    timeSeconds: parseHMSToSeconds(r.video_time),
    personCount: Number(r.person_count),
  }));

  db.close();
  return { dwellTime, packetEvents, packetsOpened, peopleCount };
}
