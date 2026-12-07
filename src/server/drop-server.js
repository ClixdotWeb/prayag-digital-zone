// Server-only logic for "Send files to print": customer uploads, token numbers, the staff job queue.
// Stored on disk under uploads/drop (git-ignored, holds customer files and phone numbers):
//   uploads/drop/jobs.json             { counters: { 'YYYY-MM-DD': lastToken }, jobs: [...] }
//   uploads/drop/files/<uuid>.<ext>    the file, plus <uuid>.json with its name/size/job
// Relative imports (not "@/") so plain `node --test` can load it.
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { DROP_MAX_FILES, DROP_MAX_MB, DROP_TYPES, extOf, MAX_COPIES, PRINT_TYPES, printTypeOf, SOURCES, STATUSES, STATUS_CUSTOMER, pickupText } from '../lib/drop.js';

// DROP_DIR wins; on the Docker deploy DATA_DIR=/data (a persistent volume), so jobs survive redeploys.
const root = () => process.env.DROP_DIR || path.join(process.env.DATA_DIR || process.cwd(), 'uploads', 'drop');
const jobsFile = () => path.join(root(), 'jobs.json');
const filesDir = () => path.join(root(), 'files');
const ID_RE = /^[0-9a-f-]{36}$/;
const STAGED_TTL_MS = 24 * 60 * 60 * 1000;

export class DropError extends Error {
  constructor(code, message, status = 400) { super(message); this.code = code; this.status = status; }
}

/* ---------- Staff key: the queue holds customer files and phone numbers, so its API needs a key ---------- */
export function checkStaffKey(given) {
  const key = process.env.PRINT_STAFF_KEY || process.env.PRINT_ADMIN_KEY;
  if (!key) throw new DropError('no_staff_key', 'The print queue is switched off: set PRINT_STAFF_KEY in .env.local and restart the server.', 503);
  const a = Buffer.from(String(given || '')), b = Buffer.from(key);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new DropError('bad_staff_key', 'Wrong staff key.', 401);
}

/* ---------- Simple flood protection for the public endpoints (no login in this flow) ---------- */
const hits = new Map();
export function rateLimit(ip, what, max, windowMs = 10 * 60 * 1000) {
  const k = `${what}:${ip}`, now = Date.now();
  const list = (hits.get(k) || []).filter((t) => now - t < windowMs);
  if (list.length >= max) throw new DropError('too_many', 'Too many uploads from this connection. Please wait a few minutes and try again.', 429);
  list.push(now); hits.set(k, list);
}

/* ---------- Job store: one JSON file, writes run one at a time ---------- */
let chain = Promise.resolve();
const serial = (fn) => { const run = chain.then(fn, fn); chain = run.catch(() => {}); return run; };
async function readStore() {
  try { return JSON.parse(await fs.readFile(jobsFile(), 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return { counters: {}, jobs: [] }; throw e; }
}
async function writeStore(s) {
  await fs.mkdir(root(), { recursive: true });
  const tmp = jobsFile() + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(s, null, 2));
  await fs.rename(tmp, jobsFile());
}
/** Shop's calendar day (India), so tokens start again from 1 each morning. */
export const shopDay = (t = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(t);

/* ---------- Files ---------- */
const metaPath = (id) => path.join(filesDir(), `${id}.json`);
async function readMeta(id) {
  if (!ID_RE.test(String(id))) throw new DropError('bad_file', 'Unknown file.', 404);
  try { return JSON.parse(await fs.readFile(metaPath(id), 'utf8')); }
  catch { throw new DropError('bad_file', 'This file was not found. Please send it again.', 404); }
}
let lastSweep = 0;
/** Deletes uploads that were never sent with a job (customer left the page), at most once an hour. */
async function sweepStaged() {
  if (Date.now() - lastSweep < 60 * 60 * 1000) return;
  lastSweep = Date.now();
  let names = [];
  try { names = await fs.readdir(filesDir()); } catch { return; }
  for (const n of names.filter((x) => x.endsWith('.json'))) {
    try {
      const m = JSON.parse(await fs.readFile(path.join(filesDir(), n), 'utf8'));
      if (!m.jobId && Date.now() - m.at > STAGED_TTL_MS) {
        await fs.rm(path.join(filesDir(), `${m.id}.${m.ext}`), { force: true });
        await fs.rm(path.join(filesDir(), n), { force: true });
      }
    } catch { /* skip unreadable entries */ }
  }
}
export async function saveDropFile(name, buf) {
  const ext = extOf(name);
  if (!DROP_TYPES.includes(ext)) throw new DropError('unsupported', "This file type can't be sent. Send PDF, images, Word, Excel, PowerPoint, CorelDRAW, Illustrator, Photoshop or ZIP.");
  if (buf.length > DROP_MAX_MB * 1048576) throw new DropError('too_large', `This file is larger than ${DROP_MAX_MB} MB. Please compress it or split it.`, 413);
  if (!buf.length) throw new DropError('empty', 'This file is empty.');
  await sweepStaged();
  const id = crypto.randomUUID();
  const meta = { id, name: String(name).slice(0, 200), size: buf.length, ext, at: Date.now(), jobId: null };
  await fs.mkdir(filesDir(), { recursive: true });
  await fs.writeFile(path.join(filesDir(), `${id}.${ext}`), buf);
  await fs.writeFile(metaPath(id), JSON.stringify(meta));
  return { id, name: meta.name, size: meta.size, ext };
}
export async function readDropFile(id) {
  const meta = await readMeta(id);
  return { meta, buf: await fs.readFile(path.join(filesDir(), `${meta.id}.${meta.ext}`)) };
}

/* ---------- Jobs ---------- */
const str = (v, max) => String(v ?? '').trim().slice(0, max);
/**
 * Creates a job and gives it the next token for today.
 * Customers (staff=false): at least one file, source 'web'. Staff ("Add job manually"): files optional, source from SOURCES.
 */
export function createJob(input, { staff = false } = {}) {
  return serial(async () => {
    const fileIds = Array.isArray(input.fileIds) ? [...new Set(input.fileIds)] : [];
    if (fileIds.length > DROP_MAX_FILES) throw new DropError('too_many_files', `Send up to ${DROP_MAX_FILES} files at a time.`);
    if (!staff && !fileIds.length) throw new DropError('no_files', 'Add at least one file to send.');
    const source = staff ? (input.source in SOURCES && input.source !== 'web' ? input.source : 'walkin') : 'web';
    // Paper size + colour (A4 B&W … A3 Express); older clients may still send kind: a3 / bw / unsure.
    const printType = printTypeOf({ printType: input.printType, kind: input.kind });
    const copies = Math.min(MAX_COPIES, Math.max(1, parseInt(input.copies, 10) || 1));
    const pickup = input.pickup === 'later' ? 'later' : 'here';
    const pickupTime = pickup === 'later' ? str(input.pickupTime, 5) : '';
    if (pickup === 'later' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(pickupTime)) throw new DropError('bad_time', 'Choose the time you will collect your prints.');
    const metas = [];
    for (const id of fileIds) {
      const m = await readMeta(id);
      if (m.jobId) throw new DropError('file_used', 'One of these files was already sent. Please add it again.');
      metas.push(m);
    }
    const s = await readStore();
    const now = Date.now(), day = shopDay(now);
    const token = (s.counters[day] || 0) + 1;
    s.counters = { [day]: token, ...Object.fromEntries(Object.entries(s.counters).filter(([d]) => d >= shopDay(now - 7 * 864e5) && d !== day)) };
    const job = {
      id: crypto.randomUUID(), token, day, createdAt: now, source, printType, copies, a3: printType === 'a3x',
      name: str(input.name, 80), phone: str(input.phone, 20), notes: str(input.notes, 2000), pickup, pickupTime,
      files: metas.map((m) => ({ id: m.id, name: m.name, size: m.size, ext: m.ext })),
      status: 'new', history: [{ status: 'new', at: now }], amount: null, doneAt: null,
    };
    for (const m of metas) await fs.writeFile(metaPath(m.id), JSON.stringify({ ...m, jobId: job.id }));
    s.jobs.push(job);
    await writeStore(s);
    return job;
  });
}

/** What the customer's status page may show: token, status, pickup. Never the amount or contact details. */
export function publicView(j) {
  return { id: j.id, token: j.token, day: j.day, createdAt: j.createdAt, status: j.status, statusText: STATUS_CUSTOMER[j.status], pickup: pickupText(j), files: j.files.length };
}
export async function getJob(id) {
  if (!ID_RE.test(String(id))) throw new DropError('not_found', 'This print job was not found.', 404);
  const j = (await readStore()).jobs.find((x) => x.id === id);
  if (!j) throw new DropError('not_found', 'This print job was not found.', 404);
  return j;
}
/** Staff queue: every open job, plus jobs finished in the last 3 days. Newest token last within a day. */
export async function listJobs() {
  const since = Date.now() - 3 * 864e5;
  return (await readStore()).jobs.filter((j) => j.status !== 'done' || j.doneAt >= since);
}

/**
 * Staff updates: { status } moves the job (New → Printing → Ready → Done; one step back is allowed to undo a mistake),
 * { status: 'done', amount } is required to finish (rupees, saved in paise), { a3 } toggles the A3 Express tag.
 */
export function updateJob(id, patch) {
  return serial(async () => {
    const s = await readStore();
    const j = s.jobs.find((x) => x.id === id);
    if (!j) throw new DropError('not_found', 'This print job was not found.', 404);
    if (typeof patch.a3 === 'boolean') j.a3 = patch.a3;
    if (patch.status !== undefined && patch.status !== j.status) {
      const from = STATUSES.indexOf(j.status), to = STATUSES.indexOf(patch.status);
      if (to < 0) throw new DropError('bad_status', 'Unknown status.');
      if (to > from + 1 || to < from - 1) throw new DropError('bad_status', `Move the job one step at a time (it is ${j.status} now).`);
      if (patch.status === 'done') {
        const rupees = Number(patch.amount);
        if (patch.amount === '' || patch.amount == null || !Number.isFinite(rupees) || rupees < 0 || rupees > 1e6) throw new DropError('bad_amount', 'Enter the final amount (₹) before marking the job Done.');
        j.amount = Math.round(rupees * 100);
        j.doneAt = Date.now();
      } else if (j.status === 'done') j.doneAt = null; // undo Done: amount kept as the starting value
      j.status = patch.status;
      j.history.push({ status: j.status, at: Date.now() });
    }
    await writeStore(s);
    return j;
  });
}

export function errorResponse(e) {
  if (e instanceof DropError) return Response.json({ error: e.message, code: e.code }, { status: e.status });
  console.error('[drop]', e);
  return Response.json({ error: 'Something went wrong on our side. Please try again.' }, { status: 500 });
}
export const clientIp = (req) => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
