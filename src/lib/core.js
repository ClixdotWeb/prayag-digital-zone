// Core logic (ported 1:1 from the prototype's core.js): helpers, pricing, demo data, status, uploads.
// The app state lives in `store.S`. Today it is saved in the browser (localStorage);
// later a Next.js backend can replace load()/save() and the functions in actions.js.
import { STAGES, PRODUCTS, SEED_COUPONS, MACHINES, OLD_MACHINES } from './data';

export const LS_KEY = 'printco-proto-v1';
export const DAY = 86400000;
export const ALLOWED_EXT = ['pdf', 'ai', 'psd', 'cdr', 'svg', 'png', 'jpg', 'jpeg', 'tif', 'tiff'];
export const MAX_FILE_MB = 100;

export const store = { S: null };

export const round2 = (n) => Math.round(n * 100) / 100;
export const inr = (n, dp = 2) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const fmtDate = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDT = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
/** Money everywhere in admin: Indian grouping, always 2 decimals (₹1,23,456.00). */
export const money = (n) => inr(n, 2);
export const uid = () => Math.random().toString(36).slice(2, 10);
export const sum = (arr, f) => arr.reduce((a, x) => a + (f ? f(x) : x), 0);
export const fileSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');

/* ---------- Change + toast events (the provider and Toasts component subscribe) ---------- */
const changeFns = new Set();
const toastFns = new Set();
export const onChange = (fn) => { changeFns.add(fn); return () => changeFns.delete(fn); };
export const onToast = (fn) => { toastFns.add(fn); return () => toastFns.delete(fn); };
export function toast(text, sub) { toastFns.forEach((fn) => fn({ id: uid(), text, sub })); }
/** Re-render the UI without saving (for in-memory UI state such as filters). */
export function rerender() { changeFns.forEach((fn) => fn()); }

/* ---------- Pricing ---------- */
export function product(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return null;
  const ed = (store.S && store.S.productEdits[id]) || {};
  const out = { ...p, ...ed };
  // Admin can price a quote-only choice later (₹ added per piece); it then stops asking for a quote.
  if (ed.choicePrices) {
    out.options = p.options.map((g) => (ed.choicePrices[g.key] && g.choices ? {
      ...g, choices: g.choices.map((c, i) => (ed.choicePrices[g.key][i] > 0 ? { ...c, add: ed.choicePrices[g.key][i], quote: false } : c)),
    } : g));
  }
  return out;
}

/* ---------- Option groups, quote-only products, categories ---------- */
/** Choice groups have `choices`; other field types: text, number, dims, upload. */
export const isChoice = (g) => !g.type;
/** A field with showIf only shows for some choices of another group. */
export const visible = (g, sel) => !g.showIf || (g.showIf.in || []).includes(sel?.[g.showIf.key] ?? 0);
/** A choice with offIf can't be picked while another group has one of those choices (e.g. 275 MIC: no Matte / Gloss). */
export const choiceOff = (c, sel) => !!c?.offIf && (c.offIf.in || []).includes(sel?.[c.offIf.key] ?? 0);
/** Move any single-choice pick that just became unavailable to the first choice still allowed. */
export function fixOff(p, sel) {
  for (const g of p.options) {
    if (!isChoice(g) || g.multi || !g.choices) continue;
    const cur = sel[g.key] ?? g.default ?? 0;
    if (!choiceOff(g.choices[cur], sel)) continue;
    const ok = g.choices.findIndex((c) => !choiceOff(c, sel));
    if (ok >= 0) sel[g.key] = ok;
  }
  return sel;
}
/** Priced products have a base price. Products without one show "Get a quote" until admin sets it. */
export const priced = (p) => typeof p.base === 'number' && p.base > 0;
/** True when the product, or any selected choice, has no rate yet (or the options need staff to check them). */
export function needsQuote(p, sel, fields, slots) {
  if (!priced(p)) return true;
  return !!quoteReason(p, sel, fields, slots);
}
/** Why the chosen options need a quote instead of an automatic price, or null. Shown above "Request a quote". */
export function quoteReason(p, sel, fields, slots) {
  for (const g of p.options) {
    if (!visible(g, sel)) continue;
    if (isChoice(g)) {
      const c = (g.multi ? (sel[g.key] || []) : [sel[g.key] ?? g.default ?? 0]).map((i) => g.choices[i]).find((x) => x?.quote);
      if (c) return c.quoteNote || 'The option you picked is priced on request.';
    } else if (g.type === 'number' && g.quoteAbove && numVal(g, fields) > g.quoteAbove) {
      return g.quoteNote || `More than ${g.quoteAbove} needs our staff to check it.`;
    } else if (g.type === 'upload' && g.quoteIfFile && (slots?.[g.key] || []).length) {
      return g.quoteNote || 'Our staff will check your file and send you a price.';
    }
  }
  for (const rule of p.quoteWhen || []) { const r = rule(sel, fields || {}, (k) => numVal(p.options.find((g) => g.key === k), fields)); if (r) return r; }
  return null;
}
/** Value of a number field as used for price and the order: at least `min`, rounded up to `multipleOf`, else its default. */
export function numVal(g, fields) {
  if (!g) return 0;
  let n = parseInt(fields?.[g.key], 10);
  if (!(n > 0)) n = g.default || 0;
  if (g.min) n = Math.max(g.min, n);
  if (g.multipleOf) n = Math.ceil(n / g.multipleOf) * g.multipleOf;
  return n;
}
/** Quantity as ordered: at least the minimum, rounded up to the product's step (e.g. booklets: even numbers only). */
export function normQty(p, q) {
  let n = Math.max(p.minQty, parseInt(q, 10) || p.minQty);
  if (p.qtyStep > 1) n = Math.ceil(n / p.qtyStep) * p.qtyStep;
  // Fixed steps (offset items: 1000, 2000, 3000…): snap up to the next step; above the last step, round up to `step`.
  if (p.qtyFixed && p.qtyPicks?.length) {
    const next = p.qtyPicks.find((x) => x >= n);
    n = next ?? Math.ceil(n / (p.step || 1)) * (p.step || 1);
  }
  if (p.maxQty) n = Math.min(n, p.maxQty); // e.g. stickers: up to 500 online, more via a quote
  return n;
}
/** Delivery-time text: "Ready in 5–7 working days" (outside-press items) or from `days`. */
export function readyText(p) {
  if (p.readyDays) return `Ready in ${p.readyDays} working days`;
  return p.days ? `Ready in ${p.days} working day${p.days === 1 ? '' : 's'}` : '';
}
/* ---------- Front / Back design upload (double-sided products) ---------- */
/** File types for the Front Side / Back Side boxes. */
export const SIDE_EXT = ['pdf', 'jpg', 'jpeg', 'png', 'ai', 'cdr'];
export const SIDE_LABEL = { front: 'Front side', back: 'Back side' };
/** The product's Single / Double side choice, if it has one (visiting cards, brochures, flyers, offset items…). */
export const sidesGroup = (p) => p.options.find((g) => g.key === 'sides' && isChoice(g) && g.choices.some((c) => /double/i.test(c.label)));
/** 'single' | 'double' when the product takes Front / Back files, else null (no sides option, or it is hidden). */
export function sideMode(p, sel) {
  const g = sidesGroup(p);
  if (!g || !visible(g, sel)) return null;
  if (p.oneUpload) return 'single'; // e.g. brochures: one design file covers both sides, no separate Back upload
  return /double/i.test(g.choices[sel?.[g.key] ?? g.default ?? 0]?.label || '') ? 'double' : 'single';
}
/** Sides still missing a file before the customer can order: Front always, Back too when double-sided. */
export function missingSides(p, sel, files) {
  const mode = sideMode(p, sel);
  if (!mode) return [];
  const need = mode === 'double' ? ['front', 'back'] : ['front'];
  return need.filter((s) => !(files || []).some((f) => f.side === s && !f.superseded));
}
/** "Front: card-a.pdf · Back: card-b.pdf" (or "2 design files"), for the cart and checkout summary. */
export function filesSummary(files) {
  const live = (files || []).filter((f) => !f.superseded);
  if (!live.length) return '';
  const sided = live.filter((f) => f.side);
  if (!sided.length) return `${live.length} design file${live.length === 1 ? '' : 's'} attached`;
  const order = { front: 0, back: 1 };
  return [...sided].sort((a, b) => order[a.side] - order[b.side]).map((f) => `${f.side === 'front' ? 'Front' : 'Back'}: ${f.name}`)
    .concat(live.length > sided.length ? [`+${live.length - sided.length} more`] : []).join(' · ');
}
/** A product belongs to its own category and to any extra sections (e.g. A3 Express Printing). */
export const inCat = (p, cat) => p.cat === cat || (p.sections || []).includes(cat);
/** Quantity discount tiers: [multiple of minimum quantity, price factor]. Default = the original formula. */
export const DEFAULT_TIERS = [[10, 0.7], [5, 0.8], [2.5, 0.9]];
export function allProducts(includeInactive) {
  return PRODUCTS.map((p) => product(p.id)).filter((p) => includeInactive || p.active !== false);
}
export function defaultSel(p) {
  const sel = {};
  p.options.filter(isChoice).forEach((g) => { sel[g.key] = g.multi ? [] : (g.default ?? 0); });
  return sel;
}
/** Starting values for text / number fields that have a default (e.g. booklet pages: 8). */
export function defaultFields(p) {
  return Object.fromEntries(p.options.filter((g) => !isChoice(g) && g.default !== undefined).map((g) => [g.key, g.default]));
}
/**
 * Price per piece = (base + choice `add`s + number fields × `addEach` + choice `addPer` × a number field) × choice `mult`s,
 * then the quantity tier; `flat` = one-time setup. `fields` holds number inputs such as booklet pages.
 */
export function calc(p, sel, qty, custom, fields) {
  let unit = p.base, mult = 1, flat = 0;
  for (const g of p.options) {
    if (!visible(g, sel)) continue;
    if (g.type === 'number' && g.addEach) { unit += numVal(g, fields) * g.addEach; continue; }
    if (!isChoice(g)) continue;
    const idxs = g.multi ? sel[g.key] || [] : [sel[g.key] ?? g.default ?? 0];
    for (const i of idxs) {
      const c = g.choices[i];
      if (!c) continue;
      if (c.custom) {
        const area = (+custom?.w || 0) * (+custom?.h || 0);
        const baseArea = c.customBase === 'A3' ? 297 * 420 : 210 * 297;
        mult *= Math.max(0.1, area / baseArea);
      }
      if (c.mult) mult *= c.mult;
      if (c.add) unit += c.add;
      if (c.addPer) unit += numVal(p.options.find((x) => x.key === c.addPer[0]), fields) * c.addPer[1];
      if (c.flat) flat += c.flat;
    }
  }
  const r = qty / p.minQty;
  const tiers = [...(p.tiers || DEFAULT_TIERS)].sort((a, b) => b[0] - a[0]);
  const tier = (tiers.find(([m]) => r >= m) || [0, 1])[1];
  const per = unit * mult * tier;
  return { per: round2(per), flat, tier, total: round2(per * qty + flat) };
}
/** Fixed quantity choices for a product (e.g. visiting cards: 100 / 200 / 500 / 1000 / 2000). */
export function qtyOptions(p) { return p.qtyPicks || [1, 2, 5, 10, 20].map((m) => p.minQty * m); }
/** Lowest starting price, or null for quote-only products. */
export function startPrice(p) { return priced(p) ? calc(p, defaultSel(p), p.minQty, null, defaultFields(p)).total : null; }
export function describe(p, sel, custom, fields) {
  return p.options.map((g) => {
    if (!visible(g, sel)) return null;
    if (g.type === 'upload') return null;
    if (g.type === 'number' && (g.multipleOf || g.addEach)) {
      // Rounded value, plus how many blank pages that adds (e.g. "Pages: 120 (118 + 2 blank)").
      const n = numVal(g, fields), typed = parseInt(fields?.[g.key], 10);
      return `${g.label}: ${n}${typed > 0 && typed < n && g.blankWord ? ` (${typed} + ${n - typed} ${g.blankWord})` : ''}`;
    }
    if (g.type === 'text' || g.type === 'number') { const v = String(fields?.[g.key] ?? '').trim(); return v ? `${g.specLabel || g.label}: ${v}` : null; }
    if (g.type === 'dims') { const v = fields?.[g.key] || {}; return v.w && v.h ? `${g.label}: ${v.w} × ${v.h} ${v.unit || g.unit || ''}`.trim() : null; }
    if (g.multi) {
      const v = (sel[g.key] || []).map((i) => g.choices[i]?.label).filter(Boolean);
      return v.length ? `${g.label}: ${v.join(', ')}` : null;
    }
    const c = g.choices[sel[g.key] ?? g.default ?? 0];
    if (!c) return null;
    if (c.custom) return `${g.label}: Custom ${custom?.w} × ${custom?.h} mm`;
    return `${g.specLabel || g.label}: ${c.label}`;
  }).filter(Boolean);
}
export function makeItem(pid, sel, qty, custom, files, fields) {
  const p = product(pid);
  const pr = calc(p, sel, qty, custom, fields);
  return {
    id: uid(), pid, name: p.name, sel: JSON.parse(JSON.stringify(sel)), qty, custom: custom ? { ...custom } : null,
    fields: fields ? JSON.parse(JSON.stringify(fields)) : undefined,
    specs: describe(p, sel, custom, fields), per: pr.per, flat: pr.flat, total: pr.total, files: files || [],
  };
}
export function repriceItem(it) {
  const p = product(it.pid);
  const pr = calc(p, it.sel, it.qty, it.custom, it.fields);
  Object.assign(it, { per: pr.per, flat: pr.flat, total: pr.total });
  it.specs = describe(p, it.sel, it.custom, it.fields);
}
export function couponCheck(code, sub) {
  const S = store.S;
  if (!code) return { ok: false };
  const c = S.coupons.find((x) => x.code.toUpperCase() === code.toUpperCase());
  if (!c) return { ok: false, msg: 'Offer code not found' };
  if (new Date(c.expires + 'T23:59:59') < new Date()) return { ok: false, msg: 'This offer has expired' };
  if (c.used >= c.limit) return { ok: false, msg: 'This offer has been fully used' };
  if (sub < c.min) return { ok: false, msg: `Minimum order ${inr(c.min, 0)} for this offer` };
  const disc = c.type === 'pct' ? round2((sub * c.value) / 100) : Math.min(c.value, sub);
  return { ok: true, coupon: c, disc };
}
export function totals(items, code, method) {
  const st = store.S.settings;
  const sub = round2(sum(items, (i) => i.total));
  const cc = couponCheck(code, sub);
  const disc = cc.ok ? cc.disc : 0;
  const taxable = round2(sub - disc);
  const gst = round2((taxable * st.gstPct) / 100);
  const delivery = method === 'pickup' ? 0 : method === 'express' ? st.expressFee : taxable >= st.freeAbove ? 0 : st.standardFee;
  return { sub, disc, coupon: cc.ok ? cc.coupon.code : null, couponMsg: code && !cc.ok ? cc.msg : null, taxable, gst, delivery, total: round2(taxable + gst + delivery) };
}

/* ---------- State: load / save (browser storage for now) ---------- */
/** Persist the state and re-render. Every mutation ends with save(). */
export function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(store.S)); }
  catch { toast('Browser storage is full', 'Artwork previews were not saved.'); }
  rerender();
}
export function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      store.S = JSON.parse(raw);
      if (store.S.settings.company === 'PrintCo') store.S.settings.company = 'BRD';
      mergeIdCardLanyard();
      // WhatsApp / walk-in enquiries (added later): older saved data has none. Old demo machine names → real machines.
      store.S.enquiries ||= [];
      store.S.nextEnquiry ||= 101;
      for (const o of store.S.orders || []) if (OLD_MACHINES[o.machine]) o.machine = OLD_MACHINES[o.machine];
      // Products removed from the catalogue drop out of carts and wishlists; past orders keep their own copy.
      const exists = (i) => i.kind === 'print' || !!PRODUCTS.find((p) => p.id === i.pid);
      store.S.cart = (store.S.cart || []).filter(exists);
      store.S.saved = (store.S.saved || []).filter(exists);
      store.S.wishlist = (store.S.wishlist || []).filter((id) => PRODUCTS.some((p) => p.id === id));
      cleanSelections();
      autoComplete();
      localStorage.setItem(LS_KEY, JSON.stringify(store.S));
      return;
    }
  } catch { /* fall through to demo data */ }
  store.S = seed();
  localStorage.setItem(LS_KEY, JSON.stringify(store.S));
}
/** PVC ID cards and lanyards are now one product ("PVC ID Card & Lanyard"). Saved cart / saved-for-later items and
 *  wishlists move over: old lanyard lines become "Lanyard only", old card lines "ID card only". */
function mergeIdCardLanyard() {
  const S = store.S;
  for (const it of [...(S.cart || []), ...(S.saved || [])]) {
    if (it.pid === 'lanyards') {
      const o = it.sel || {};
      it.pid = 'pvc-id-cards'; it.name = 'PVC ID Card & Lanyard';
      it.sel = { need: 2, width: o.width ?? 0, lsides: o.sides ?? 0, hook: o.hook ?? 0 };
    } else if (it.pid === 'pvc-id-cards' && it.sel && it.sel.need === undefined) {
      it.sel.need = 1; it.name = 'PVC ID Card & Lanyard';
    }
  }
  if (S.wishlist?.includes('lanyards')) S.wishlist = [...new Set(S.wishlist.map((id) => (id === 'lanyards' ? 'pvc-id-cards' : id)))];
}
/** Booklets used to have Pages as fixed buttons (8 / 16 / 32) and lamination None / Matte / Gloss / Velvet on the cover.
 *  Old saved cart lines keep their page count and cover lamination; B&W, binding and inner paper are gone (full colour, stapled). */
function migrateBooklet(it) {
  const s = it.sel;
  if (!Number.isInteger(s.pages) && !('binding' in s) && !('gsm' in s)) return; // already the new shape
  it.fields = { ...(it.fields || {}) };
  if (Number.isInteger(s.pages)) it.fields.pages = [8, 16, 32][s.pages] || 8;
  const oldLam = Number.isInteger(s.lamination) ? s.lamination : 0; // 0 None, 1 Matte, 2 Gloss, 3 Velvet
  it.sel = { size: Number.isInteger(s.size) ? s.size : 0, lamWhere: oldLam ? 1 : 0, lamination: oldLam === 2 ? 0 : 1 };
}
/** Drop saved choices for option groups a product no longer has (e.g. the old sticker size / material / finishing),
 *  fill in new groups with their default, and reprice cart items. Past orders keep their own copy. */
function cleanSelections() {
  const S = store.S;
  for (const it of [...(S.cart || []), ...(S.saved || [])]) {
    if (it.kind === 'print' || !it.sel) continue;
    const p = product(it.pid);
    if (!p) continue;
    if (it.pid === 'booklets') migrateBooklet(it);
    const sel = {};
    for (const g of p.options.filter(isChoice)) {
      const v = it.sel[g.key];
      sel[g.key] = g.multi ? (Array.isArray(v) ? v.filter((i) => g.choices[i]) : [])
        : (Number.isInteger(v) && g.choices[v] ? v : (g.default ?? 0));
    }
    if (p.qtyStep > 1) it.qty = normQty(p, it.qty);
    it.sel = sel;
    if (priced(p)) repriceItem(it); else it.specs = describe(p, it.sel, it.custom, it.fields);
  }
  for (const [pid, ed] of Object.entries(S.productEdits || {})) {
    const p = PRODUCTS.find((x) => x.id === pid);
    if (!p || !ed.choicePrices) continue;
    for (const key of Object.keys(ed.choicePrices)) if (!p.options.some((g) => g.key === key)) delete ed.choicePrices[key];
  }
}
export function resetDemo() { localStorage.removeItem(LS_KEY); store.S = seed(); save(); }

export const DEMO_USER = { name: 'Demo Customer', email: 'demo@example.com', phone: '+91 90000 00000', address: '2nd Floor, Mavoor Road', city: 'Kozhikode', state: 'Kerala', pin: '673004' };

export function seed() {
  const now = Date.now();
  const demo = { ...DEMO_USER };
  const S = {
    user: demo, role: 'customer', cart: [], saved: [], wishlist: ['brochures'], coupon: '',
    orders: [], quotes: [], tickets: [], messages: [], activity: [], productEdits: {}, enquiries: [], nextEnquiry: 101,
    coupons: JSON.parse(JSON.stringify(SEED_COUPONS)), nextOrder: 1001, nextQuote: 501,
    settings: { company: 'BRD', gstin: '32ABCDE1234F1Z5', gstPct: 18, standardFee: 80, freeAbove: 1500, expressFee: 200, advancePct: 50,
      heroTitle: 'Print anything. Order in minutes.', heroText: 'Choose your product and paper, upload your design and pay online. Delivered across Kerala and India.' },
  };
  store.S = S;
  const cust = [
    demo,
    { name: 'Malabar Bakes', email: 'orders@malabarbakes.example', phone: '+91 90000 11111', address: 'SM Street', city: 'Kozhikode', state: 'Kerala', pin: '673001' },
    { name: 'Green Leaf Ayurveda', email: 'hello@greenleaf.example', phone: '+91 90000 22222', address: 'Ring Road', city: 'Malappuram', state: 'Kerala', pin: '676505' },
    { name: 'Anil Kumar', email: 'anil@example.com', phone: '+91 90000 33333', address: 'MG Road', city: 'Bengaluru', state: 'Karnataka', pin: '560001' },
    { name: 'Calicut Dental Clinic', email: 'admin@cdc.example', phone: '+91 90000 44444', address: 'Nadakkavu', city: 'Kozhikode', state: 'Kerala', pin: '673011' },
  ];
  const mk = (c, lines, status, daysAgo, extra = {}) => {
    const items = lines.map(([pid, selPatch, qty, fields]) => {
      const p = product(pid);
      const sel = { ...defaultSel(p), ...selPatch };
      return makeItem(pid, sel, qty, null, [{ id: uid(), name: `${pid}-artwork.pdf`, size: 2400000 + Math.round(Math.random() * 9e6), ext: 'pdf', version: 1, at: now - daysAgo * DAY }],
        { ...defaultFields(p), ...fields });
    });
    const t = totals(items, '', 'standard');
    const created = now - daysAgo * DAY;
    const hist = [];
    for (let s = 0; s <= status; s++) hist.push({ s, at: created + s * (DAY / 3), by: STAGES[s].by });
    const maxDays = Math.max(...items.map((i) => product(i.pid).days));
    const o = {
      id: 'PO-' + S.nextOrder++, customer: { ...c }, items, totals: t, method: 'standard', notes: '', status, history: hist,
      createdAt: created, due: created + (maxDays + 1) * DAY, payments: [{ id: 'pay_' + uid(), amount: t.total, method: 'UPI', at: created + 60000 }],
      refunds: [], paid: t.total, operator: '', machine: '', prodNotes: '', courier: '', tracking: '', cancelled: false, ...extra,
    };
    S.orders.push(o);
    return o;
  };
  mk(cust[2], [['stickers', {}, 500], ['flyers', {}, 500]], 10, 12, { courier: 'DTDC', tracking: 'D12345678' });
  mk(cust[0], [['visiting-cards', { paper: 3, lamination: 3, finishing: [1] }, 500]], 10, 9, { courier: 'India Post', tracking: 'EK123456789IN' });
  mk(cust[1], [['booklets', {}, 100, { pages: 16 }]], 6, 6, { operator: 'Fathima', machine: MACHINES[0], prodNotes: 'Use client-supplied Pantone 186C for logo.' });
  mk(cust[4], [['posters', {}, 50], ['visiting-cards', {}, 300]], 4, 4, { operator: 'Suresh', machine: MACHINES[1] });
  mk(cust[0], [['brochures', { gsm: 1, lamination: 1 }, 250]], 8, 5, { courier: 'DTDC', tracking: 'D98765432' });
  mk(cust[3], [['flyers', { size: 1 }, 1000]], 3, 3);
  mk(cust[0], [['posters', { gsm: 1 }, 20]], 2, 1);
  mk(cust[1], [['brochures', {}, 500]], 1, 0);
  // A part-paid order
  const pp = mk(cust[4], [['booklets', { cover: 1, coverGsm: 1 }, 100, { pages: 24 }]], 1, 0);
  pp.paid = round2(pp.totals.total / 2);
  pp.payments[0].amount = pp.paid;
  pp.payments[0].note = 'Advance 50%';
  // A Print Now job (B&W A4, priced from the files' page counts) so admin and production show print details.
  const pf = (name, pages, size) => ({ id: uid(), name, size, ext: 'pdf', pages, version: 1, at: now - DAY / 4 });
  const pj = mk(cust[3], [['flyers', {}, 500]], 3, 0);
  pj.items = [{
    id: uid(), kind: 'print', pid: null, name: 'B&W A4 printing', qty: 210, per: 1.5, flat: 0, total: 315, totalPaise: 31500,
    specs: ['A4', 'Black & white', 'Double side', '42 page(s) × 5 copies', '105 sheets'],
    files: [pf('project-report-part-1.pdf', 12, 1840000), pf('project-report-part-2.pdf', 30, 4120000)],
    print: { options: { type: 'bw', side: 'double', size: 'A4', gsm: null, copies: 5, manualQty: null },
      quote: { quantity: 210, pages: 42, copies: 5, sheets: 105, manual: false, ratePerUnit: 150, total: 31500, effectiveRate: 150, slabLabel: '100–499' } },
  }];
  pj.method = 'pickup';
  pj.totals = totals(pj.items, '', 'pickup');
  pj.paid = pj.totals.total;
  pj.payments[0].amount = pj.paid;
  pj.due = now + DAY;

  S.quotes.push(
    { id: 'Q-' + S.nextQuote++, name: 'Kasavu Textiles', email: 'buy@kasavu.example', phone: '+91 90000 55555', product: 'PVC ID Card & Lanyard', qty: 250, details: 'Staff ID cards, double side, with printed lanyards. Need before Onam.', files: [], status: 'new', at: now - DAY / 2 },
    { id: 'Q-' + S.nextQuote++, name: demo.name, email: demo.email, phone: demo.phone, product: 'Wedding cards with foil + envelope', qty: 300, details: 'Square 6 × 6 in, gold foil, matching envelope.', files: [], status: 'sent', price: 21000, validUntil: now + 10 * DAY, adminNote: 'Includes envelopes and gold foiling on front. 7 working days.', at: now - 2 * DAY },
  );
  S.tickets.push({ id: 'T-1', email: demo.email, name: demo.name, subject: 'Change delivery address for PO-1005', msg: 'Please deliver to our new office.', status: 'open', at: now - DAY });
  // WhatsApp / walk-in service enquiries (thesis, design / DTP…) logged from the dashboard
  const inDays = (n) => { const d = new Date(now + n * DAY); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  S.enquiries.push(
    { id: 'E-' + S.nextEnquiry++, name: 'Dr. Anjali R', phone: '+91 90000 66666', service: 'Thesis', source: 'WhatsApp', note: 'MD thesis, 140 pages: typing corrections + 3 rexine copies with gold title', expected: inDays(3), status: 'progress', at: now - 2 * DAY },
    { id: 'E-' + S.nextEnquiry++, name: 'Rahul K', phone: '+91 90000 77777', service: 'Record book', source: 'Walk-in', note: 'MBBS record book, 2 copies, spiral', expected: inDays(1), status: 'new', at: now - DAY / 3 },
  );
  S.activity.push({ at: now - DAY, who: 'System', what: 'Demo data created' });
  return S;
}

// Delivered orders auto-complete 3 days after delivery.
export function autoComplete() {
  store.S.orders.forEach((o) => {
    if (o.status === 9) {
      const d = o.history.find((h) => h.s === 9);
      if (d && Date.now() - d.at > 3 * DAY) setStatus(o, 10, 'Automatic', true, true);
    }
  });
}

/* ---------- Status, messages, activity ---------- */
const MSG_EVENTS = { 1: 'Payment received', 3: 'Artwork approved', 4: 'Printing started', 8: 'Order shipped', 9: 'Order delivered' };
export function setStatus(o, s, by, silent, noSave) {
  o.status = s;
  o.history.push({ s, at: Date.now(), by });
  log(by, `${o.id} → ${STAGES[s].name}`);
  if (MSG_EVENTS[s] && !silent) {
    let text = `${MSG_EVENTS[s]}: your order ${o.id}`;
    if (s === 8) text += ` was shipped via ${o.courier}, tracking ${o.tracking}`;
    notify(o.customer, text);
  }
  if (!noSave) save();
}
export function notify(to, text, alsoAdmin) {
  const S = store.S;
  S.messages.unshift({ at: Date.now(), to: to.name, email: to.email, channels: 'Email · SMS · WhatsApp', text });
  if (alsoAdmin) S.messages.unshift({ at: Date.now(), to: 'Admin', email: 'admin', channels: 'Email · WhatsApp', text });
  toast(text, `Sent to ${to.name} by email, SMS and WhatsApp`);
}
export function log(who, what) { store.S.activity.unshift({ at: Date.now(), who, what }); }

/* ---------- Artwork upload (browser only) ---------- */
function thumb(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 260, r = Math.min(1, max / Math.max(img.width || max, img.height || max));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round((img.width || max) * r));
      c.height = Math.max(1, Math.round((img.height || max) * r));
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(); };
    img.src = url;
  });
}
/** Validates files and returns records (same rules as the prototype). Resolves to [] if none are valid. */
export async function readUploads(fileList, allowed = ALLOWED_EXT) {
  const out = [];
  for (const f of Array.from(fileList || [])) {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (!allowed.includes(ext)) { toast(`${f.name}: format not allowed`, 'Use ' + allowed.map((x) => x.toUpperCase()).join(', ')); continue; }
    if (f.size > MAX_FILE_MB * 1048576) { toast(`${f.name}: file too large`, `Maximum ${MAX_FILE_MB} MB per file`); continue; }
    const rec = { id: uid(), name: f.name, size: f.size, ext, version: 1, at: Date.now() };
    if (['png', 'jpg', 'jpeg', 'svg'].includes(ext)) { try { rec.preview = await thumb(f); } catch { /* no preview */ } }
    else if (ext === 'pdf') rec.blobUrl = URL.createObjectURL(f); // session-only preview
    out.push(rec);
  }
  return out;
}
