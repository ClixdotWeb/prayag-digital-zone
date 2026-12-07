// "Send files to print" (token flow) — shared constants and helpers. Pure: no imports, no I/O.
// Used by the customer page (/send), the staff queue (/print-queue), the /api/drop/* routes and the tests.
// No price is ever part of the customer side of this flow: staff enter the amount only when marking a job Done.

export const DROP_MAX_MB = 50;
export const DROP_MAX_FILES = 20;
/** File types customers can send (like WhatsApp: documents, images, design files). */
export const DROP_TYPES = ['pdf', 'jpg', 'jpeg', 'png', 'heic', 'heif', 'webp', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'cdr', 'ai', 'psd', 'eps', 'zip'];

/** Queue statuses, in order. */
export const STATUSES = ['new', 'printing', 'ready', 'done'];
export const STATUS_LABEL = { new: 'New', printing: 'Printing', ready: 'Ready', done: 'Done' };
/** What the customer sees for each status (no prices). */
export const STATUS_CUSTOMER = {
  new: 'Received — waiting to print',
  printing: 'Printing now',
  ready: 'Ready — collect at the counter',
  done: 'Collected',
};

/** Paper size + colour, one choice. 'a3x' (A3 Express) jobs get the A3 Express colour tag in the staff queue. */
export const PRINT_TYPES = [
  ['a4bw', 'A4 B&W'], ['a4c', 'A4 Colour'], ['a3bw', 'A3 B&W'], ['a3c', 'A3 Colour'],
  ['fsbw', 'Foolscap B&W'], ['fsc', 'Foolscap Colour'], ['a3x', 'A3 Express'], ['unsure', 'Not sure'],
];
/** Older jobs had only kind: a3 / bw / unsure. */
const OLD_KIND = { a3: 'a3x', bw: 'a4bw', unsure: 'unsure' };
export const printTypeOf = (j) => (PRINT_TYPES.some(([k]) => k === j.printType) ? j.printType : OLD_KIND[j.kind] || 'unsure');
export const printTypeLabel = (j) => PRINT_TYPES.find(([k]) => k === printTypeOf(j))[1];
/** Kept for older code: the same choices as PRINT_TYPES. */
export const KINDS = PRINT_TYPES;
export const MAX_COPIES = 9999;
/** Where a job came from. 'web' = customer upload; the rest are logged by staff with "Add job manually". */
export const SOURCES = { web: 'Online', whatsapp: 'WhatsApp', pendrive: 'Pen drive', walkin: 'Walk-in', email: 'Email' };

export const extOf = (name) => (String(name).split('.').pop() || '').toLowerCase();
export function precheckDrop(file) {
  if (!DROP_TYPES.includes(extOf(file.name))) return `This file type can't be sent. Send PDF, images, Word, Excel, PowerPoint, CorelDRAW, Illustrator, Photoshop or ZIP.`;
  if (file.size > DROP_MAX_MB * 1048576) return `This file is larger than ${DROP_MAX_MB} MB. Please compress it or split it.`;
  if (!file.size) return 'This file is empty.';
  return null;
}

/** "17:30" → "5:30 PM". */
export function fmtTime(hhmm) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(hhmm || ''));
  if (!m) return '';
  const h = +m[1];
  return `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
}
export const pickupText = (j) => (j.pickup === 'later' ? `Collect at ${fmtTime(j.pickupTime)}` : "At the shop now");

/** Indian mobile numbers: 10 digits get +91. Returns digits only, or '' if it doesn't look like a phone number. */
export function waNumber(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = '91' + d;
  return d.length >= 11 && d.length <= 15 ? d : '';
}
/** Click-to-WhatsApp link with the ready message filled in. Staff press Send in WhatsApp. */
export function readyWhatsAppLink(job) {
  const n = waNumber(job.phone);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(`Print #${job.token} is ready`)}` : null;
}
