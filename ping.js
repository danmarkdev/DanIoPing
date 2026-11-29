import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const SUPABASE_URL = process.env.SUPABASE_URL;      
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY;  
const TABLE = process.env.SUPABASE_TABLE || 'feedback';
const LOG_FILE = process.env.LOG_FILE || 'pings.json';
const MAX_RECORDS = 1000;
const MIN_HOURS_BETWEEN_PINGS = Number(process.env.MIN_HOURS || 6);
const INTERVAL_MINUTES = Number(process.env.INTERVAL_MINUTES || 60);

const args = new Set(process.argv.slice(2));
const FORCE = args.has('--force');
const LOOP = args.has('--loop');

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables.');
  process.exit(1);
}

async function readLog() {
  try {
    return JSON.parse(await readFile(LOG_FILE, 'utf8'));
  } catch {
    return [];
  }
}

async function writeLog(records) {
  await writeFile(LOG_FILE, JSON.stringify(records.slice(-MAX_RECORDS), null, 2));
}

async function ping() {
  const started = Date.now();
  let status = 0;
  let result = 'FAIL';
  let error = null;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?select=id&limit=1`, {
      headers: {
        apikey: SUPABASE_KEY,
        
        ...(SUPABASE_KEY.startsWith('eyJ') && { Authorization: `Bearer ${SUPABASE_KEY}` }),
      },
      signal: AbortSignal.timeout(15_000),
    });
    status = res.status;
    result = res.ok ? 'PASS' : 'FAIL';
  } catch (err) {
    error = err.message;
  }

  return {
    id: 0,
    timestamp: new Date().toISOString(), 
    status,
    latencyMs: Date.now() - started,
    result,
    ...(error && { error }),
  };
}

async function run() {
  const log = await readLog();
  const lastPass = [...log].reverse().find((r) => r.result === 'PASS');

  if (!FORCE && lastPass) {
    const hoursAgo = (Date.now() - new Date(lastPass.timestamp)) / 36e5;
    if (hoursAgo < MIN_HOURS_BETWEEN_PINGS) {
      console.log(`Skipped: last PASS was ${hoursAgo.toFixed(1)}h ago (use --force).`);
      return true;
    }
  }

  const record = await ping();
  record.id = (log.at(-1)?.id ?? 0) + 1;
  log.push(record);
  await writeLog(log);

  console.log(`#${record.id} ${record.timestamp} HTTP ${record.status} ${record.latencyMs}ms ${record.result}`);
  return record.result === 'PASS';
}

if (LOOP) {
  console.log(`Loop mode: pinging every ${INTERVAL_MINUTES} min. Ctrl+C to stop.`);
  while (true) {
    await run();
    await sleep(INTERVAL_MINUTES * 60_000);
  }
} else {
  const ok = await run();
  process.exit(ok ? 0 : 1);
}
