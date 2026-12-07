// "Send files to print": tokens, staff queue, Done amount, customer view.  Run:  npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolated folder (never touches the real uploads/drop).
process.env.DROP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'drop-test-'));
process.env.PRINT_STAFF_KEY = 'staff-test-key';

const D = await import('../src/lib/drop.js');
const SV = await import('../src/server/drop-server.js');
const pdf = Buffer.from('%PDF-1.4 test');
const upload = async (name = 'a.pdf') => (await SV.saveDropFile(name, pdf)).id;

test('customer job gets the next token for today and starts as New', async () => {
  const a = await SV.createJob({ fileIds: [await upload()], notes: '2 copies', kind: 'a3', pickup: 'here' });
  const b = await SV.createJob({ fileIds: [await upload('photo.jpg'), await upload('cv.docx')], pickup: 'later', pickupTime: '17:30', phone: '98765 43210' });
  assert.equal(b.token, a.token + 1);
  assert.equal(a.status, 'new'); assert.equal(a.source, 'web'); assert.equal(a.a3, true); assert.equal(b.a3, false);
  assert.equal(b.files.length, 2);
  assert.equal(D.pickupText(b), 'Collect at 5:30 PM'); assert.equal(D.pickupText(a), 'At the shop now');
});

test('customer must send at least one file; time needed for "collect later"; files only used once', async () => {
  await assert.rejects(SV.createJob({ fileIds: [] }), /at least one file/);
  await assert.rejects(SV.createJob({ fileIds: [await upload()], pickup: 'later', pickupTime: '' }), /time/);
  const id = await upload();
  await SV.createJob({ fileIds: [id] });
  await assert.rejects(SV.createJob({ fileIds: [id] }), /already sent/);
  await assert.rejects(SV.createJob({ fileIds: ['00000000-0000-0000-0000-000000000000'] }), /not found/);
});

test('blocked file types and empty files are refused', async () => {
  await assert.rejects(SV.saveDropFile('page.html', Buffer.from('<script>')), /can't be sent/);
  await assert.rejects(SV.saveDropFile('run.exe', Buffer.from('MZ')), /can't be sent/);
  await assert.rejects(SV.saveDropFile('a.pdf', Buffer.alloc(0)), /empty/);
});

test('staff manual job: no files needed, keeps its source', async () => {
  const j = await SV.createJob({ source: 'pendrive', kind: 'a3', notes: '10 A3 colour' }, { staff: true });
  assert.equal(j.source, 'pendrive'); assert.equal(j.files.length, 0); assert.equal(j.a3, true);
  const k = await SV.createJob({ source: 'web' }, { staff: true });
  assert.equal(k.source, 'walkin', 'staff jobs cannot pretend to be online uploads');
});

test('statuses go New → Printing → Ready → Done, one step at a time; Done needs the amount', async () => {
  const j = await SV.createJob({ fileIds: [await upload()] });
  await assert.rejects(SV.updateJob(j.id, { status: 'ready' }), /one step/);
  await SV.updateJob(j.id, { status: 'printing' });
  await SV.updateJob(j.id, { status: 'ready' });
  await assert.rejects(SV.updateJob(j.id, { status: 'done' }), /final amount/);
  await assert.rejects(SV.updateJob(j.id, { status: 'done', amount: '' }), /final amount/);
  await assert.rejects(SV.updateJob(j.id, { status: 'done', amount: -5 }), /final amount/);
  const done = await SV.updateJob(j.id, { status: 'done', amount: '45.50' });
  assert.equal(done.status, 'done'); assert.equal(done.amount, 4550); assert.ok(done.doneAt);
  assert.deepEqual(done.history.map((h) => h.status), ['new', 'printing', 'ready', 'done']);
  const undone = await SV.updateJob(j.id, { status: 'ready' });
  assert.equal(undone.doneAt, null); assert.equal(undone.amount, 4550, 'amount kept as the starting value');
  assert.ok((await SV.listJobs()).some((x) => x.id === j.id && x.amount === 4550), 'amount is saved with the job');
});

test('customer view never includes the amount or contact details', async () => {
  const j = await SV.createJob({ fileIds: [await upload()], phone: '9876543210', name: 'Asha', notes: 'secret notes' });
  await SV.updateJob(j.id, { status: 'printing' }); await SV.updateJob(j.id, { status: 'ready' });
  await SV.updateJob(j.id, { status: 'done', amount: 120 });
  const v = SV.publicView(await SV.getJob(j.id));
  assert.deepEqual(Object.keys(v).sort(), ['createdAt', 'day', 'files', 'id', 'pickup', 'status', 'statusText', 'token']);
  assert.ok(!JSON.stringify(v).includes('120') && !JSON.stringify(v).includes('9876543210'));
});

test('staff key is required and checked', () => {
  assert.throws(() => SV.checkStaffKey(''), /Wrong staff key/);
  assert.throws(() => SV.checkStaffKey('nope'), /Wrong staff key/);
  SV.checkStaffKey('staff-test-key');
});

test('tokens stay unique when many customers send at once', async () => {
  const ids = await Promise.all(Array.from({ length: 10 }, () => upload()));
  const jobs = await Promise.all(ids.map((id) => SV.createJob({ fileIds: [id] })));
  assert.equal(new Set(jobs.map((j) => j.token)).size, 10);
});

test('WhatsApp ready link: Indian numbers get +91, message is "Print #N is ready"', () => {
  assert.equal(D.readyWhatsAppLink({ token: 12, phone: '98765 43210' }), 'https://wa.me/919876543210?text=Print%20%2312%20is%20ready');
  assert.equal(D.readyWhatsAppLink({ token: 3, phone: '+91 98765-43210' }), 'https://wa.me/919876543210?text=Print%20%233%20is%20ready');
  assert.equal(D.readyWhatsAppLink({ token: 3, phone: '' }), null);
  assert.equal(D.readyWhatsAppLink({ token: 3, phone: '123' }), null);
});

test('print type and copies: A3 Express is tagged, old "kind" values still work, copies are kept in range', async () => {
  const a = await SV.createJob({ fileIds: [await upload()], printType: 'a3x', copies: '25' });
  assert.equal(a.printType, 'a3x'); assert.equal(a.a3, true); assert.equal(a.copies, 25);
  assert.equal(D.printTypeLabel(a), 'A3 Express');
  const b = await SV.createJob({ fileIds: [await upload()], printType: 'fsc', copies: '0' });
  assert.equal(D.printTypeLabel(b), 'Foolscap Colour'); assert.equal(b.copies, 1); assert.equal(b.a3, false);
  const old = await SV.createJob({ fileIds: [await upload()], kind: 'a3' });
  assert.equal(old.printType, 'a3x'); assert.equal(old.a3, true);
  assert.equal(D.printTypeLabel({ kind: 'bw' }), 'A4 B&W');
  const big = await SV.createJob({ fileIds: [await upload()], printType: 'nonsense', copies: '99999' });
  assert.equal(big.printType, 'unsure'); assert.equal(big.copies, D.MAX_COPIES);
});
