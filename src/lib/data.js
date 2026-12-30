// Seed data for the prototype. All prices are placeholders (₹, before GST).
// Option choice fields: add = ₹ added per piece, mult = multiplier on per-piece price, flat = one-time setup charge.

const STAGES = [
  { name: 'Order placed', by: 'Automatic' },
  { name: 'Payment received', by: 'Automatic' },
  { name: 'Artwork checked', by: 'Admin' },
  { name: 'Design approved', by: 'Customer / Admin' },
  { name: 'Printing', by: 'Production' },
  { name: 'Finishing', by: 'Production' },
  { name: 'Quality check', by: 'Production' },
  { name: 'Packed', by: 'Production' },
  { name: 'Shipped', by: 'Admin' },
  { name: 'Delivered', by: 'Admin' },
  { name: 'Completed', by: 'Automatic' },
];

/* ===== Graphic Design & DTP Services page (/design-services) — edit these to change the page ===== */
/** Years of experience: fill in a number (e.g. 15). Empty = "Experienced in design, DTP and thesis work" (no number shown). */
const DESIGN_YEARS = '';
const DESIGN_EXPERIENCE = DESIGN_YEARS ? `${DESIGN_YEARS}+ years of experience in design, DTP and thesis work` : 'Experienced in design, DTP and thesis work';
/** WhatsApp message the "Send on WhatsApp" button fills in (goes to SHOP.whatsapp). */
const DESIGN_WA_TEXT = 'Hi, I need design / DTP work.';
/** Services (no prices). href = optional link to another page. */
const DESIGN_SERVICES = [
  { name: 'Graphic Designing', desc: 'Visiting cards, flyers, posters, brochures, certificates, invitations and more.' },
  { name: 'DTP', desc: 'Typing, page setting and layout in Malayalam & English.' },
  { name: 'Thesis work', desc: 'Typing, editing, formatting and setting for doctors and medical students.', href: '/thesis-printing', linkText: 'Thesis & record books' },
];
/** Gallery: replace with real work (same file names in public/img/design/). A missing file shows "photo coming soon". */
const DESIGN_GALLERY = [
  { src: '/img/design/design-1.jpg', alt: 'Visiting card design' },
  { src: '/img/design/design-2.jpg', alt: 'Poster design' },
  { src: '/img/design/design-3.jpg', alt: 'Brochure layout' },
  { src: '/img/design/design-4.jpg', alt: 'Certificate design' },
  { src: '/img/design/design-5.jpg', alt: 'Invitation design' },
  { src: '/img/design/design-6.jpg', alt: 'Malayalam DTP page' },
];
/** Product pages that show "Don't have a design? We'll design it for you." */
const DESIGN_HELP_ON = ['visiting-cards', 'flyers', 'certificates', 'booklets'];

const CATEGORIES = [
  { id: 'a3-express', name: 'A3 Express Printing', blurb: 'High-quality, high-speed digital printing up to A3 size.' },
  { id: 'cards', name: 'Visiting Cards' },
  { id: 'certificates', name: 'Certificate Printing', blurb: 'Premium certificates for doctors, medical events, CMEs, conferences and institutions.' },
  { id: 'marketing', name: 'Brochures, Flyers & Posters' },
  { id: 'stationery', name: 'Booklets & Catalogues' },
  { id: 'stickers', name: 'Sticker Printing' },
  { id: 'id-cards', name: 'PVC ID Card & Lanyard', blurb: 'PVC ID, smart and membership cards with matching printed lanyards.' },
  { id: 'badges', name: 'Button Badges', blurb: 'Pin and button badges for events, schools and brands.' },
  { id: 'letterheads', name: 'Letterhead / Note Pad', blurb: 'Letterheads and branded notepads with your logo, for offices, clinics, schools and events.' },
  { id: 'envelopes', name: 'Envelope Printing', blurb: 'Logo-printed business envelopes for sending cards, certificates and official documents.' },
  // Service page, not a product category: menu and category lists link to `href` instead of listing products.
  { id: 'thesis', name: 'Thesis & Record Books', href: '/thesis-printing', photo: 'thesis-printing', blurb: 'Typing, editing, printing and binding for thesis, record books and log books.' },
  { id: 'binding', name: 'Book Binding', href: '/book-binding', photo: 'book-binding', blurb: 'Rexine, spiral, wiro and more. Ask us or visit the shop.' },
  { id: 'offset', name: 'Offset Printing', blurb: 'Notices, flyers, form sheets, UV, cloth, flex and vinyl printing in bulk.' },
  { id: 'design', name: 'Graphic Design & DTP', href: '/design-services', photo: 'design-services', blurb: 'Design, typing and page layout in Malayalam & English.' },
  { id: 'services', name: 'Other Services', blurb: 'Shape cutting and seal making.' },
];

/* ===== Outside-press (offset) items in Other Services: Visiting Card Printing, Offset Printing (Notices & Flyers) =====
   Edit papers, sizes, quantity steps and delivery time here. Prices are PLACEHOLDERS: set the real ones here or in
   Admin → Products & pricing. Never put the outside press's name in anything customers see. */
const OFFSET_READY_DAYS = '5–7'; // shown as "Ready in 5–7 working days": fill in the real days
const OFFSET_MAX_DAYS = 7;       // used for the order's due date
const OFFSET_CARD = {
  papers: [                      // paper / finish type; mult = price factor against the first one
    { label: 'Art Card 300 GSM (matte)', mult: 1 },
    { label: 'Art Card 300 GSM (gloss)', mult: 1 },
    { label: 'Art Card 350 GSM', mult: 1.15 },
    { label: 'Matte laminated', mult: 1.3 },
    { label: 'Gloss laminated', mult: 1.3 },
    { label: 'Velvet touch laminated', mult: 1.6 },
    { label: 'Textured card', mult: 1.5 },
  ],
  qtys: [1000, 2000, 3000, 5000, 10000], // quantity steps: nothing below the first one
};
const OFFSET_SHEETS = {
  papers: [                      // paper (GSM); the default is the one marked default
    { label: '70 GSM Maplitho', mult: 0.7 },
    { label: '90 GSM Art Paper', mult: 0.85 },
    { label: '130 GSM Art Paper', mult: 1, default: true },
    { label: '170 GSM Art Paper', mult: 1.25 },
  ],
  sizes: [                       // size; the default is the one marked default
    { label: 'A5 (148 × 210 mm)', mult: 0.55 },
    { label: 'A4 (210 × 297 mm)', mult: 1, default: true },
    { label: 'A3 (297 × 420 mm)', mult: 1.9 },
  ],
  qtys: [1000, 2000, 3000, 5000, 10000],
};
const defIdx = (list) => Math.max(0, list.findIndex((x) => x.default));

/* Certificate Printing papers: add, rename or reorder papers here; the first one is the default.
   mult = price factor against 300 GSM (placeholder rates). */
const CERTIFICATE_PAPERS = [
  { label: '300 GSM (standard)', mult: 1 },
  { label: 'Special Paper', mult: 1.5 },
  { label: 'Texture Metallic', mult: 2 },
];

/* Envelope Printing sizes: edit, reorder or add sizes here; the envelope size dropdown is built from this list.
   label = what the customer sees; mm = exact size (optional, shown in brackets when set). */
const ENVELOPE_SIZES = [
  { label: 'A3 Envelope' },
  { label: 'A4 Envelope' },
  { label: 'A5 Envelope' },
  { label: '9 × 6 inch' },
  { label: '10.5 × 4.5 inch (long / DL-style)' },
];

const O = {
  sides: { key: 'sides', label: 'Printing', choices: [{ label: 'Single side' }, { label: 'Double side', mult: 1.35 }] },
  colour: { key: 'colour', label: 'Colour', choices: [{ label: 'Full colour' }, { label: 'Black & white', mult: 0.7 }] },
  lam: { key: 'lamination', label: 'Lamination', choices: [{ label: 'None' }, { label: 'Matte', add: 0.25, mult: 1.08 }, { label: 'Gloss', add: 0.25, mult: 1.08 }, { label: 'Velvet', add: 0.6, mult: 1.15 }] },
  paperStd: { key: 'paper', label: 'Paper material', choices: [{ label: 'Matte' }, { label: 'Gloss' }, { label: 'Art paper', mult: 1.05 }, { label: 'Textured', mult: 1.25 }, { label: 'Premium', mult: 1.4 }] },
  sizeA: { key: 'size', label: 'Size', choices: [{ label: 'A4 (210 × 297 mm)' }, { label: 'A5 (148 × 210 mm)', mult: 0.55 }, { label: 'A3 (297 × 420 mm)', mult: 1.9 }, { label: 'Custom size', custom: true }] },
};

const PRODUCTS = [
  {
    id: 'visiting-cards', sections: ['a3-express'], name: 'Visiting Cards', cat: 'cards', art: 'card', color: '#1f6feb', popular: true,
    desc: 'Crisp business cards on thick card stock. The first impression that stays in a wallet.',
    specs: ['Standard 89 × 54 mm', 'Bleed 3 mm on all sides', 'CMYK, 300 DPI artwork'],
    base: 1.4, minQty: 150, step: 100, qtyPicks: [150, 300, 500, 1000, 2000], qtyFixed: true, days: 3,
    options: [
      { key: 'size', label: 'Size', choices: [{ label: 'Standard (89 × 54 mm)' }, { label: 'Square (64 × 64 mm)', mult: 1.15 }] },
      { key: 'gsm', label: 'Paper thickness', choices: [{ label: '300 GSM' }, { label: '275 MIC', mult: 0.92 }] },
      { ...O.paperStd, choices: O.paperStd.choices.filter((c) => c.label !== 'Premium').map((c) => (c.label === 'Art paper' ? { ...c, label: 'LMO' }
        : ['Matte', 'Gloss', 'Textured'].includes(c.label) ? { ...c, offIf: { key: 'gsm', in: [1] } } : c)) }, // 275 MIC: LMO only
      O.sides, O.colour, { ...O.lam, choices: [...O.lam.choices, { label: 'Hologram', add: 0.8, mult: 1.2 }] },
      { key: 'finishing', label: 'Finishing', multi: true, choices: [
        { label: 'Spot UV', add: 0.5, flat: 400 }, { label: 'Foiling', add: 1.0, flat: 600 }, { label: 'Embossing', add: 1.0, flat: 800 },
        { label: 'Corner rounding', add: 0.2 }, { label: 'Die cutting', add: 0.5, flat: 1000 }] },
      { key: 'notes', label: 'Notes', type: 'text', multiline: true, optional: true, placeholder: 'e.g. same design on both sides, please adjust the logo' },
    ],
  },
  {
    id: 'brochures', sections: ['a3-express'], name: 'Brochures', oneUpload: true, cat: 'marketing', art: 'brochure', color: '#c2185b', popular: true,
    desc: 'Folded brochures for menus, product ranges and services. Delivered folded and ready to hand out.',
    specs: ['Tri-fold or bi-fold', 'Delivered folded', 'Leave 5 mm safe area near folds'],
    base: 9, minQty: 50, step: 50, days: 4,
    options: [
      { key: 'size', label: 'Size', default: 1, choices: [{ label: 'A3', mult: 1.9 }, { label: 'A4' }, { label: 'A5', mult: 0.55 }] },
      { key: 'gsm', label: 'Paper thickness', choices: [{ label: '130 GSM' }, { label: '170 GSM', mult: 1.15 }, { label: '230 GSM', mult: 1.3 }, { label: '300 GSM', mult: 1.45 }] },
      { ...O.paperStd, choices: O.paperStd.choices.filter((c) => c.label !== 'Premium') }, { ...O.sides, choices: [{ label: 'Double side' }, { label: 'Single side', mult: 0.75 }] }, O.colour, O.lam,
      { key: 'finishing', label: 'Finishing', multi: true, choices: [{ label: 'UV coating', add: 1.5 }, { label: 'Spot UV', add: 3, flat: 800 }] },
      { key: 'notes', label: 'Notes', type: 'text', multiline: true, optional: true, placeholder: 'e.g. same design on both sides, please adjust the logo' },
    ],
  },
  {
    id: 'flyers', sections: ['a3-express'], name: 'Flyers & Leaflets', cat: 'marketing', art: 'flyer', color: '#f57c00', popular: true,
    desc: 'Promote offers, events and launches. Budget-friendly in large runs.',
    specs: ['Sizes A5, A4, A3 or custom', 'Bleed 3 mm', 'PDF preferred'],
    base: 3.2, minQty: 100, step: 100, days: 2,
    options: [
      O.sizeA,
      { key: 'gsm', label: 'Paper thickness', choices: [{ label: '130 GSM' }, { label: '100 GSM', mult: 0.85 }, { label: '170 GSM', mult: 1.15 }] },
      // Full colour only (black & white is done through Print Now): shown as a fixed label, no B&W price.
      O.paperStd, O.sides, { key: 'colour', label: 'Colour', fixed: true, choices: [{ label: 'Full colour' }] }, O.lam,
      { key: 'notes', label: 'Notes', type: 'text', multiline: true, optional: true, placeholder: 'e.g. same design on both sides, please adjust the logo' },
    ],
  },
  {
    id: 'posters', sections: ['a3-express'], name: 'Posters', cat: 'marketing', art: 'poster', color: '#6a1b9a',
    desc: 'High-impact posters for shops, events and walls.',
    specs: ['Up to A0 on request', 'Minimum 150 DPI at print size'],
    base: 45, minQty: 5, step: 5, days: 2,
    options: [
      { key: 'size', label: 'Size', choices: [{ label: 'A3 (297 × 420 mm)' }, { label: 'A4 (210 × 297 mm)', mult: 0.55 }, { label: 'Custom size', custom: true, customBase: 'A3' }] },
      { key: 'gsm', label: 'Paper thickness', choices: [{ label: '170 GSM' }, { label: '250 GSM', mult: 1.2 }, { label: '300 GSM', mult: 1.35 }] },
      { key: 'paper', label: 'Paper material', choices: [{ label: 'Gloss' }, { label: 'Matte' }, { label: 'Premium', mult: 1.4 }] },
      O.lam,
    ],
  },
  {
    id: 'stickers', name: 'Custom Stickers', cat: 'stickers', art: 'sticker', color: '#00897b', popular: true,
    desc: 'Art, PVC and clear stickers for branding, packaging and giveaways, printed on A3 sheets.',
    specs: ['Printed on A3 sheets (297 × 420 mm)', 'Optional scoring (kiss-cut) so each sticker peels off on its own'],
    base: 2.5, minQty: 1, maxQty: 500, step: 1, qtyPicks: [100, 200, 300, 400, 500], days: 3, // typed 1–500, quick picks in hundreds
    keywords: 'sticker printing art pvc clear custom a3 sheet scoring kiss-cut',
    // Price = Sticker type + Quantity + Scoring. Size is always an A3 sheet (fixed: shown as a label, not picked).
    options: [
      { key: 'stype', label: 'Sticker type', choices: [{ label: 'Art sticker' }, { label: 'PVC sticker', quote: true }, { label: 'Clear sticker', quote: true }, { label: 'Custom sticker', quote: true }] },
      { key: 'size', label: 'Size', fixed: true, choices: [{ label: 'A3 Express' }] },
      // Scoring price is a placeholder (₹ added per piece), same as the old die-cut rate; set the real rate here.
      { key: 'scoring', label: 'Scoring required?', specLabel: 'Scoring', showIf: { key: 'stype', in: [3] }, // Custom sticker only
        hint: 'Sticker is scored so each one can be peeled off the sheet individually.',
        choices: [{ label: 'No' }, { label: 'Yes', add: 0.4 }] },
    ],
  },
  {
    // Own category, like Sticker Printing. Priced on request until admin sets a base price, so "Get a quote" handles
    // every order; the last size choice is for custom sizes and bulk orders.
    id: 'envelopes', name: 'Envelope Printing', cat: 'envelopes', art: 'letterhead', color: '#5d4037', base: null, minQty: 1, step: 1, days: null,
    desc: 'Logo-printed business envelopes for companies and institutions: send cards, certificates and official documents in your own branded envelope.',
    specs: ['A3, A4, A5, 9 × 6 in and 10.5 × 4.5 in (long)', 'Custom sizes and bulk orders on request', 'Price on request'],
    keywords: 'envelope cover office corporate business official letter logo printed',
    options: [
      { key: 'size', label: 'Size', select: true, choices: [
        ...ENVELOPE_SIZES.map((s) => ({ label: s.mm ? `${s.label} (${s.mm})` : s.label })),
        { label: 'Custom size / bulk order (request a quote)', quote: true }] },
      { key: 'customSize', label: 'Custom size', type: 'dims', unit: 'mm', showIf: { key: 'size', in: [ENVELOPE_SIZES.length] } },
      { key: 'type', label: 'Envelope', choices: [{ label: 'Custom envelope' }, { label: 'Branded envelope' }] },
      { key: 'colour', label: 'Colour', choices: [{ label: 'Full colour' }, { label: 'Single colour' }] },
    ],
  },
  {
    id: 'booklets', sections: ['a3-express'], name: 'Booklets & Catalogues', cat: 'stationery', art: 'booklet', color: '#ad1457',
    desc: 'Full-colour catalogues, manuals and company profiles, centre-stapled, with an optional thicker cover and lamination.',
    specs: ['Full colour only (black & white: use Print Now)', 'Pages in multiples of 4', 'Cover = one sheet wrapping front and back', 'Even quantities (A5 prints 2 per sheet)'],
    // Price per copy = (base + pages × ₹4 + cover + lamination) × size factor, then quantity discount.
    // All rates are placeholders (₹, before GST). Uses only: size, page count, quantity, cover paper, lamination.
    base: 6, minQty: 10, step: 2, qtyStep: 2, qtyStepWhy: 'even numbers only: A5 prints 2 per sheet', qtyPicks: [10, 20, 50, 100], days: 6,
    tiers: [[25, 0.7], [12.5, 0.8], [5, 0.9]], // 250+ copies −30%, 125+ −20%, 50+ −10%
    // "Unusual combinations" that staff should check before pricing (add more rules here).
    quoteWhen: [(sel, fields, num) => (sel.lamWhere === 2 && num('pages') > 32
      ? 'Laminating every page of a booklet over 32 pages makes it too thick to staple neatly. Our staff will check and send you a price.' : null)],
    options: [
      { key: 'size', label: 'Size', choices: [
        { label: 'A4 (210 × 297 mm)' }, { label: 'A5 (148 × 210 mm)', mult: 0.55 }, { label: 'Square (210 × 210 mm)' },
        { label: 'A4 Landscape (297 × 210 mm)' }, { label: 'A5 Landscape (210 × 148 mm)', mult: 0.55 },
        { label: 'Custom size', quote: true, quoteNote: 'Custom sizes are checked by our staff first. Send your options and we’ll confirm the size and price, usually within a working day.' }] },
      { key: 'customSize', label: 'Custom size', type: 'dims', units: ['mm', 'in'], unit: 'mm', showIf: { key: 'size', in: [5] },
        hint: 'Our staff will confirm whether this size can be done.' },
      { key: 'colour', label: 'Colour', fixed: true, choices: [{ label: 'Full colour' }] },
      { key: 'pages', label: 'Pages', type: 'number', min: 8, multipleOf: 4, default: 8, picks: [8, 16, 24, 32], addEach: 4, blankWord: 'blank',
        quoteAbove: 64, quoteNote: 'Booklets over 64 pages may need a different binding. Our staff will confirm and send you a price.' },
      { key: 'cover', label: 'Cover paper', hint: 'The cover is one sheet that wraps the front and back. Inside pages stay normal paper.',
        choices: [{ label: 'Same as inside pages' }, { label: 'Thicker cover' }] },
      { key: 'coverGsm', label: 'Cover thickness', showIf: { key: 'cover', in: [1] }, choices: [{ label: '250 gsm', add: 6 }, { label: '300 gsm', add: 8 }] },
      { key: 'lamWhere', label: 'Lamination', specLabel: 'Lamination', default: 1,
        choices: [{ label: 'No lamination' }, { label: 'Cover only', add: 5 }, { label: 'All pages', add: 5, addPer: ['pages', 1.5] }] },
      { key: 'lamination', label: 'Lamination finish', showIf: { key: 'lamWhere', in: [1, 2] }, choices: [{ label: 'Gloss' }, { label: 'Matte' }] },
      { key: 'notes', label: 'Special requirements', type: 'text', multiline: true, optional: true,
        placeholder: 'Anything not covered above, e.g. thick cover + matte lamination, an unusual size, a binding type' },
    ],
  },
  /* ===================== Flyer services (quote-only until admin sets a base price) =====================
     base: null → no price yet: the site shows "Get a quote" instead of a price and Add to cart.
     Field types besides choice groups: text, number, dims (width × height), upload (extra file slot).
     showIf: { key, in: [choice indexes] } shows a field only for those choices. */
  /* ---------- A3 Express Printing (new items) ---------- */
  {
    id: 'magazines', name: 'Magazines', cat: 'a3-express', art: 'booklet', color: '#ad1457', base: null, minQty: 1, step: 1, days: null,
    desc: 'Full-colour magazines and newsletters, printed on our A3 express press.',
    specs: ['A4 or A5', 'Page count in multiples of 4', 'Price on request'],
    options: [
      { key: 'size', label: 'Size', choices: [{ label: 'A4' }, { label: 'A5' }] },
      { key: 'pages', label: 'Number of pages', type: 'number', min: 4, placeholder: 'e.g. 24' },
      { key: 'binding', label: 'Binding', choices: [{ label: 'Centre staple' }, { label: 'Perfect binding' }] },
      { key: 'lamination', label: 'Cover lamination', choices: [{ label: 'None' }, { label: 'Matte' }, { label: 'Gloss' }] },
    ],
  },
  {
    // Own category, like Sticker Printing (main product: the shop is next to a medical college).
    // Price = base × paper × size, then quantity discount. Custom size or a name list → "Request a quote".
    id: 'certificates', name: 'Certificate Printing', cat: 'certificates', art: 'letterhead', color: '#b8860b', popular: true,
    desc: 'Premium certificate printing for doctors, medical events, conferences and institutions. 300 GSM, special and metallic papers available.',
    specs: ['300 GSM, special and texture metallic papers', 'A4, A3 or custom size', 'Full colour, single side', 'Different name on each certificate: upload a name list'],
    keywords: 'certificate certificates doctor doctors medical cme conference seminar workshop award institution college hospital metallic premium',
    base: 30, minQty: 1, step: 1, qtyPicks: [10, 25, 50, 100], days: 2, // placeholder rate: ₹30 per A4 certificate on 300 GSM
    tiers: [[100, 0.8], [50, 0.85], [25, 0.9]], // 25+ −10%, 50+ −15%, 100+ −20%
    bulkQuote: 'Request bulk quote', bulkQuoteHint: 'Events, conferences and CMEs: send your details for a bulk price.',
    options: [
      { key: 'paper', label: 'Paper', choices: CERTIFICATE_PAPERS.map((x) => ({ label: x.label, mult: x.mult })) },
      { key: 'size', label: 'Size', choices: [{ label: 'A4 (210 × 297 mm)' }, { label: 'A3 (297 × 420 mm)', mult: 1.9 },
        { label: 'Custom size', quote: true, quoteNote: 'Custom sizes are checked by our staff first. Send your options and we’ll confirm the size and price, usually within a working day.' }] },
      { key: 'customSize', label: 'Custom size', type: 'dims', units: ['mm', 'in'], unit: 'mm', showIf: { key: 'size', in: [2] },
        hint: 'Our staff will confirm whether this size can be done.' },
      { key: 'printing', label: 'Printing', fixed: true, choices: [{ label: 'Full colour, single side' }] },
      { key: 'names', label: 'Name list (Excel / CSV / PDF)', type: 'upload', allow: ['xlsx', 'xls', 'csv', 'pdf'],
        hint: 'Optional', note: 'Upload a name list if each certificate has a different name. We’ll print each one.',
        quoteIfFile: true, quoteNote: 'With a name list, our staff check the names and send you a price, usually within a working day.' },
      { key: 'notes', label: 'Special requirements', type: 'text', multiline: true, optional: true,
        placeholder: 'e.g. signature placement, serial numbers, deadline' },
    ],
  },
  {
    id: 'wedding-cards', name: 'Wedding Cards', cat: 'a3-express', art: 'card', color: '#8e1b24', base: null, minQty: 1, step: 1, days: null,
    desc: 'Wedding and event invitations, with matching envelopes on request.',
    specs: ['Your design or ours', 'Price on request'],
    options: [
      { key: 'size', label: 'Size', choices: [{ label: '5 × 7 in' }, { label: '6 × 6 in' }, { label: 'Custom size' }] },
      { key: 'customSize', label: 'Custom size', type: 'dims', unit: 'in', showIf: { key: 'size', in: [2] } },
      { key: 'paper', label: 'Paper material', choices: [{ label: 'Art card' }, { label: 'Textured' }, { label: 'Premium' }] },
      { key: 'finishing', label: 'Finishing', multi: true, choices: [{ label: 'Gold foiling' }, { label: 'Embossing' }, { label: 'Matching envelope' }] },
    ],
  },
  {
    id: 'souvenirs', name: 'Souvenirs', cat: 'a3-express', art: 'booklet', color: '#00695c', base: null, minQty: 1, step: 1, days: null,
    desc: 'Souvenir books for anniversaries, festivals and functions.',
    specs: ['A4 or A5', 'Price on request'],
    options: [
      { key: 'size', label: 'Size', choices: [{ label: 'A4' }, { label: 'A5' }] },
      { key: 'pages', label: 'Number of pages', type: 'number', min: 4, placeholder: 'e.g. 48' },
      { key: 'colour', label: 'Inside pages', choices: [{ label: 'Full colour' }, { label: 'Black & white' }, { label: 'Mixed' }] },
      { key: 'binding', label: 'Binding', choices: [{ label: 'Centre staple' }, { label: 'Perfect binding' }] },
    ],
  },
  {
    id: 'notices', name: 'Notices', cat: 'a3-express', art: 'flyer', color: '#455a64', base: null, minQty: 1, step: 1, days: null,
    desc: 'Notices and handbills for announcements, meetings and offers.',
    specs: ['A5, A4 or A3', 'Price on request'],
    options: [
      { key: 'size', label: 'Size', choices: [{ label: 'A5' }, { label: 'A4' }, { label: 'A3' }] },
      { key: 'colour', label: 'Colour', choices: [{ label: 'Black & white' }, { label: 'Full colour' }] },
      { key: 'sides', label: 'Printing', choices: [{ label: 'Single side' }, { label: 'Double side' }] },
    ],
  },

  /* Book Binding is not orderable online: it is a service page (/book-binding, see BINDING_* below). */

  /* ---------- Letterheads and notepads (price on request: set real rates in Admin → Products & pricing) ---------- */
  {
    id: 'letterheads', name: 'Letterhead Printing', cat: 'letterheads', art: 'letterhead', color: '#37474f', base: null, minQty: 100, maxQty: 1000, step: 1, qtyPicks: [100, 250, 500, 750, 1000], days: null, // typed 100–1000
    desc: 'Letterheads with your logo, address and contact details for offices, clinics, schools and businesses.',
    specs: ['A4 and A5', 'Single or double side', 'Price on request'],
    keywords: 'letterhead letter head letter pad office stationery company logo',
    options: [
      { key: 'size', label: 'Size', choices: [{ label: 'A4' }, { label: 'A5' }] },
      { key: 'gsm', label: 'Paper thickness', choices: [{ label: '80 GSM' }, { label: '100 GSM' }] },
      { key: 'paper', label: 'Paper material', choices: [{ label: 'Maplitho' }, { label: 'Bond paper' }] },
      { key: 'sides', label: 'Printing', choices: [{ label: 'Single side' }, { label: 'Double side' }] },
      { key: 'colour', label: 'Colour', choices: [{ label: 'Full colour' }, { label: 'Single colour' }] },
      { key: 'pad', label: 'Do you want to make a pad?', specLabel: 'Pad', hint: 'Sheets glued at the top into a tear-off pad.', choices: [{ label: 'No' }, { label: 'Yes' }] },
      { key: 'notes', label: 'Notes', type: 'text', multiline: true, optional: true, placeholder: 'e.g. logo on top, address in the footer' },
    ],
  },
  {
    id: 'notepads', name: 'Notepad Printing', cat: 'letterheads', art: 'booklet', color: '#5d4037', base: null, minQty: 1, step: 1, days: null,
    desc: 'Branded notepads with your logo on every sheet, for offices, events, hotels and giveaways.',
    specs: ['A4, A5 and A6', '25, 50 or 100 sheets per pad', 'Price on request'],
    keywords: 'notepad note pad writing pad memo pad scribbling pad office stationery logo',
    options: [
      { key: 'size', label: 'Size', choices: [{ label: 'A4' }, { label: 'A5' }, { label: 'A6' }] },
      { key: 'sheets', label: 'Sheets per pad', choices: [{ label: '25 sheets' }, { label: '50 sheets' }, { label: '100 sheets' }] },
      { key: 'gsm', label: 'Paper thickness', choices: [{ label: '70 GSM' }, { label: '80 GSM' }] },
      { key: 'paper', label: 'Paper material', choices: [{ label: 'Maplitho' }, { label: 'Bond paper' }] },
      { key: 'colour', label: 'Colour', choices: [{ label: 'Full colour' }, { label: 'Single colour' }] },
      { key: 'binding', label: 'Binding', choices: [{ label: 'Top glued' }, { label: 'Spiral' }] },
      { key: 'notes', label: 'Notes', type: 'text', multiline: true, optional: true, placeholder: 'e.g. logo on top, lines on the page' },
    ],
  },
  /* ---------- Other Services ---------- */
  {
    id: 'offset-printing', name: 'Offset Printing', cat: 'offset', art: 'flyer', color: '#283593', base: null, minQty: 1, step: 1, days: null,
    desc: 'Form sheets, UV print, embossing, cloth, flex and vinyl printing.',
    specs: ['Best value for large quantities', 'Price on request'],
    options: [
      { key: 'type', label: 'Service', choices: [{ label: 'Form sheets' }, { label: 'UV print' }, { label: 'Embossing' }, { label: 'Cloth print' }, { label: 'Flex print' }, { label: 'Vinyl print' }] },
      { key: 'size', label: 'Size', choices: [{ label: 'A4' }, { label: 'A3' }, { label: 'Other (tell us)' }], showIf: { key: 'type', in: [0, 1, 2] } },
      { key: 'dims', label: 'Width × height', type: 'dims', unit: 'ft', showIf: { key: 'type', in: [3, 4, 5] } },
      { key: 'colour', label: 'Colour', choices: [{ label: 'Full colour' }, { label: 'Single colour' }] },
    ],
  },
  {
    // Offset visiting cards (outside press): from 1000, fixed quantity steps only. Separate from the main "Visiting Cards".
    id: 'offset-visiting-cards', name: 'Visiting Card Printing', cat: 'cards', art: 'card', color: '#1f6feb',
    desc: 'Offset-printed visiting cards in bulk, from 1000 cards. Choose your card and finish, upload your design and we handle the rest.',
    specs: ['Standard size 89 × 54 mm', 'From 1000 cards', 'Upload your design (PDF or image)'],
    keywords: 'visiting card business card offset bulk 1000 laminated velvet',
    base: 0.6, minQty: OFFSET_CARD.qtys[0], step: 1000, qtyPicks: OFFSET_CARD.qtys, qtyFixed: true, // placeholder: ₹0.60 per card
    days: OFFSET_MAX_DAYS, readyDays: OFFSET_READY_DAYS, tiers: [[5, 0.8], [3, 0.85], [2, 0.9]],
    bulkQuote: 'Request bulk quote', bulkQuoteHint: 'Large quantities, special paper or finishes (foil, spot UV…)',
    options: [
      { key: 'paper', label: 'Paper / finish', choices: OFFSET_CARD.papers.map((x) => ({ label: x.label, mult: x.mult })) },
      { key: 'size', label: 'Size', fixed: true, choices: [{ label: 'Standard (89 × 54 mm)' }] },
      { key: 'sides', label: 'Printing', choices: [{ label: 'Single side' }, { label: 'Double side', mult: 1.6 }] },
      { key: 'notes', label: 'Special requirements', type: 'text', multiline: true, optional: true, placeholder: 'e.g. names for each set, rounded corners, deadline' },
    ],
  },
  {
    // Offset sheets (outside press): notices, flyers, handbills. From 1000, fixed quantity steps only.
    id: 'offset-sheets', name: 'Offset Printing (Notices & Flyers)', cat: 'offset', art: 'flyer', color: '#283593',
    desc: 'Low-cost offset printing for notices, flyers and handbills in bulk, from 1000 copies. 130 GSM A4 is the most popular.',
    specs: ['130 GSM A4 and more', 'From 1000 copies', 'Upload your design (PDF or image)'],
    keywords: 'offset notice notices flyer flyers handbill pamphlet leaflet bulk 1000 130 gsm a4 maplitho',
    base: 1.2, minQty: OFFSET_SHEETS.qtys[0], step: 1000, qtyPicks: OFFSET_SHEETS.qtys, qtyFixed: true, // placeholder: ₹1.20 per A4 sheet
    days: OFFSET_MAX_DAYS, readyDays: OFFSET_READY_DAYS, tiers: [[5, 0.75], [3, 0.82], [2, 0.9]],
    bulkQuote: 'Request bulk quote', bulkQuoteHint: 'Large quantities, special paper or finishes',
    options: [
      { key: 'paper', label: 'Paper', default: defIdx(OFFSET_SHEETS.papers), choices: OFFSET_SHEETS.papers.map((x) => ({ label: x.label, mult: x.mult })) },
      { key: 'size', label: 'Size', default: defIdx(OFFSET_SHEETS.sizes), choices: OFFSET_SHEETS.sizes.map((x) => ({ label: x.label, mult: x.mult })) },
      { key: 'sides', label: 'Printing', choices: [{ label: 'Single side' }, { label: 'Double side', mult: 1.6 }] },
      { key: 'colour', label: 'Colour', choices: [{ label: 'Full colour' }, { label: 'Single colour (black)', mult: 0.6 }] },
      { key: 'notes', label: 'Special requirements', type: 'text', multiline: true, optional: true, placeholder: 'e.g. numbering, perforation, deadline' },
    ],
  },
  {
    id: 'shape-cutting', name: 'Shape Cutting & Scoring', cat: 'services', art: 'box', color: '#8d6e63', base: null, minQty: 1, step: 1, days: null,
    desc: 'Custom shape cutting, and scoring & creasing for folders, boxes and cards.',
    specs: ['Send your die-line or shape', 'Price on request'],
    options: [
      { key: 'type', label: 'Service', choices: [{ label: 'Custom shape cutting' }, { label: 'Scoring & creasing' }] },
      { key: 'for', label: 'For', choices: [{ label: 'Folders' }, { label: 'Boxes' }, { label: 'Cards' }, { label: 'Other (tell us)' }] },
      { key: 'dims', label: 'Finished size', type: 'dims', unit: 'mm' },
    ],
  },
  {
    id: 'seal-making', name: 'Seal Making', cat: 'services', art: 'card', color: '#b71c1c', base: null, minQty: 1, step: 1, days: null,
    desc: 'Pre-ink seals made to your text or logo.',
    specs: ['Send your text and logo', 'Price on request'],
    keywords: 'stamp pre-ink seal self-inking',
    options: [
      { key: 'type', label: 'Seal type', fixed: true, choices: [{ label: 'Pre-ink seal' }] },
      { key: 'sealText', label: 'Seal text', type: 'text', multiline: true, placeholder: 'Type the text exactly as it should appear' },
      { key: 'ink', label: 'Ink colour', choices: [{ label: 'Blue' }, { label: 'Black' }, { label: 'Red' }, { label: 'Violet' }, { label: 'Green' }] },
      { key: 'logo', label: 'Logo', type: 'upload', allow: ['png', 'jpg', 'jpeg', 'pdf', 'svg', 'ai', 'cdr'], hint: 'Optional' },
    ],
  },
  {
    // Card and lanyard in one product (the old /product/lanyards page redirects here; see next.config.mjs).
    // "What do you need?" shows only the card fields, only the lanyard fields, or both.
    id: 'pvc-id-cards', name: 'PVC ID Card & Lanyard', cat: 'id-cards', art: 'card', color: '#1565c0', base: null, minQty: 1, step: 1, days: null,
    desc: 'PVC ID cards, smart cards and membership cards printed with each person’s name and photo, with matching printed lanyards. Order the cards, the lanyards, or both.',
    specs: ['CR80 card size (85.6 × 54 mm)', 'Upload a data sheet and photos', 'Your logo or text printed along the strap', 'Price on request'],
    keywords: 'identity card school office staff employee delegate conference event lanyard tag strap',
    options: [
      { key: 'need', label: 'What do you need?', specLabel: 'Order', choices: [{ label: 'ID card + lanyard' }, { label: 'ID card only' }, { label: 'Lanyard only' }] },
      { key: 'type', label: 'Card type', choices: [{ label: 'PVC ID card' }, { label: 'Smart card' }, { label: 'Membership card' }, { label: 'Delegate card' }], showIf: { key: 'need', in: [0, 1] } },
      { key: 'sides', label: 'Card printing', choices: [{ label: 'Single side' }, { label: 'Double side' }], showIf: { key: 'need', in: [0, 1] } },
      { key: 'width', label: 'Lanyard strap width', choices: [{ label: '12 mm' }, { label: '16 mm' }, { label: '20 mm' }, { label: '25 mm' }], showIf: { key: 'need', in: [0, 2] } },
      { key: 'lsides', label: 'Lanyard printing', choices: [{ label: 'One side' }, { label: 'Both sides' }], showIf: { key: 'need', in: [0, 2] } },
      { key: 'hook', label: 'Lanyard hook', choices: [{ label: 'Metal hook' }, { label: 'Plastic hook' }, { label: 'With card holder' }, { label: 'Double side hook' }], showIf: { key: 'need', in: [0, 2] } },
      { key: 'datasheet', label: 'Data sheet (Excel / CSV)', type: 'upload', allow: ['xlsx', 'xls', 'csv'], hint: 'Name, ID number and other details, one person per row', showIf: { key: 'need', in: [0, 1] } },
      { key: 'photos', label: 'Photos (ZIP)', type: 'upload', allow: ['zip'], hint: 'Name each photo to match the data sheet', showIf: { key: 'need', in: [0, 1] } },
    ],
  },
  {
    id: 'button-badges', name: 'Button Badges', cat: 'badges', art: 'sticker', color: '#c62828', base: null, minQty: 1, step: 1, days: null,
    desc: 'Round badges, square badges, name plates and custom badges with your artwork.',
    specs: ['Round, square and name plate badges', 'Price on request'],
    keywords: 'pin badge button badge round square name plate',
    options: [
      { key: 'type', label: 'Badge type', choices: [{ label: 'Round badge' }, { label: 'Square badge' }, { label: 'Name plate' }, { label: 'Custom badge' }] },
      { key: 'size', label: 'Size', choices: [{ label: '32 mm' }, { label: '44 mm' }, { label: '58 mm' }, { label: '75 mm' }] },
    ],
  },
];

// Ids with a photo at /public/img/<id>.jpg; everything else shows the same-size branded placeholder tile.
const PHOTO_IDS = ['thesis-printing', 'hero', 'about-hero', 'button-badges', 'envelopes', 'pvc-id-cards', 'seal-making', 'shape-cutting', 'offset-printing', 'book-binding', 'notices', 'souvenirs', 'wedding-cards', 'magazines', 'certificates', 'visiting-cards', 'brochures', 'flyers', 'posters', 'stickers', 'booklets'];

// Home page "Our Services" (the flyer's groups) and highlights.
const SERVICE_GROUPS = [
  { title: 'A3 Express Printing', items: 'Brochures, magazines, posters, visiting cards, wedding cards, souvenirs, flyers, notices, booklets, catalogues', href: '/products?cat=a3-express' },
  { title: 'Certificate Printing', items: 'Doctors, medical events, CMEs and conferences: 300 GSM, special and metallic papers', href: '/product/certificates' },
  { title: 'Graphic Design & DTP', items: `${DESIGN_EXPERIENCE}. Malayalam & English.`, href: '/design-services' },
  { title: 'Thesis & Record Books', items: 'Typing, editing, printing and binding. Send it on WhatsApp.', href: '/thesis-printing' },
  { title: 'Book Binding', items: 'Rexine, spiral, wiro and more. Any cover colour.', href: '/book-binding' },
  { title: 'Sticker Printing', items: 'Art, PVC, clear and custom stickers on A3 sheets', href: '/product/stickers' },
  { title: 'Envelope Printing', items: 'Logo-printed business envelopes: A3, A4, A5, 9 × 6 in, 10.5 × 4.5 in and custom', href: '/product/envelopes' },
  { title: 'Offset Printing', items: 'Form sheets, UV print, embossing, cloth, flex and vinyl print', href: '/product/offset-printing' },
  { title: 'Shape Cutting & Scoring', items: 'Custom shapes, scoring and creasing for folders, boxes and cards', href: '/product/shape-cutting' },
  { title: 'Seal Making', items: 'Pre-ink seals with your text or logo', href: '/product/seal-making' },
  { title: 'PVC ID Card & Lanyard', items: 'PVC ID, smart and membership cards, customised lanyards, or both', href: '/product/pvc-id-cards' },
  { title: 'Button Badges', items: 'Pin, button, event and custom badges', href: '/product/button-badges' },
];
const HIGHLIGHTS = [['award', 'High Quality Printing'], ['bolt', 'Fast Turnaround'], ['layers', 'Multiple Media Options'], ['star', 'Custom Finishing'], ['box', 'Bulk & Retail Orders']];

const SEED_COUPONS = [
  { code: 'WELCOME10', type: 'pct', value: 10, min: 500, expires: '2026-12-31', limit: 500, used: 41 },
  { code: 'CORP500', type: 'flat', value: 500, min: 5000, expires: '2027-03-31', limit: 50, used: 6 },
];

const SAMPLE_LIBRARY = [
  { name: 'Paper samples (photo sheet)', type: 'Paper samples' },
  { name: 'GSM thickness guide', type: 'Paper samples' },
  { name: 'CMYK colour chart', type: 'Colour charts' },
  { name: 'Visiting card template (AI / PDF)', type: 'Templates' },
  { name: 'Tri-fold brochure template', type: 'Templates' },
  { name: 'Velvet vs matte lamination', type: 'Texture photos' },
];

const OPERATORS = ['Suresh', 'Fathima', 'Arun', 'Nikhil'];

/* ===== Our machines: the big machine cards on the website (photos in public/img/machines/<id>.jpg) ===== */
const BIG_MACHINES = [
  { id: 'colour-press', name: 'Colour production press', desc: 'Sharp, consistent digital colour for cards, brochures and posters.' },
  { id: 'lamination', name: 'Lamination', desc: 'Gloss and matt lamination that protects and finishes your prints.' },
  { id: 'cutting', name: 'Cutting', desc: 'Precise trimming so every piece comes out exact.' },
  { id: 'digital-press', name: 'Digital printing & copying', desc: 'Fast short runs, copies and finished booklets.' },
];

/* ===== "Also in our shop": small machine cards under the big machine photos (homepage) =====
   Add, remove or reorder freely. photo = put the real photo at that path (any size; cropped to fit).
   href = optional link to the related service. The last two are suggestions: rename or remove them. */
const SHOP_MACHINES = [
  { name: 'Seal / Stamp Making Machine', desc: 'Pre-ink seals', photo: '/img/machines/small/seal-stamp.jpg', href: '/product/seal-making' },
  { name: 'ID Card / PVC Card Printer', desc: 'ID cards, PVC cards', photo: '/img/machines/small/id-card-printer.jpg', href: '/product/pvc-id-cards' },
  { name: 'Epson Colour Printer', desc: 'Photo & colour prints', photo: '/img/machines/small/epson-colour.jpg', href: '/print' },
  { name: 'Sticker Cutting Machine', desc: 'Sticker cutting & scoring', photo: '/img/machines/small/sticker-cutting.jpg', href: '/product/stickers' },
  { name: 'Binding Machine', desc: 'Spiral, wiro & hard binding', photo: '/img/machines/small/binding.jpg', href: '/book-binding' },
  { name: 'Badge Making Machine', desc: 'Button & pin badges', photo: '/img/machines/small/badge.jpg', href: '/product/button-badges' },
];
/** Machines staff assign jobs to (production screen, dashboard): the same list as "Our machines" on the website. */
const MACHINES = [...BIG_MACHINES, ...SHOP_MACHINES].map((m) => m.name);
/** Old demo machine names in saved data → the real machine they stand for. */
const OLD_MACHINES = { 'Offset — Heidelberg SM52': 'Colour production press', 'Digital — Konica C4080': 'Digital printing & copying', 'Large format — Roland': 'Colour production press', 'Die cutter': 'Cutting', 'Lamination unit': 'Lamination' };

/* ===== Shop contact (used on the Book Binding page) ===== */
const SHOP = {
  name: 'Prayag Digital Zone',
  address: 'Medical College Road, Kovoor, Kozhikode 673008, Kerala',
  hours: 'Mon–Sat 9:30 am – 7:00 pm',
  phones: [['081130 33888', '+918113033888'], ['094952 22288', '+919495222288']],
  whatsapp: '918113033888',
  mapQuery: 'Prayag Digital Zone, Medical College Road, Kovoor, Kozhikode 673008',
};

/* ===== Book Binding service page (/book-binding) — edit these lists to change the page ===== */
/** Binding types we do (no prices). Add, edit or reorder freely. */
const BINDING_TYPES = [
  { name: 'Rexine Binding', desc: 'Strong hard cover with gold lettering.' },
  { name: 'Hard Binding', desc: 'Board cover. Built to last.' },
  { name: 'Perfect Binding', desc: 'Glued spine, just like a real book.' },
  { name: 'Soft Binding', desc: 'Quick and budget-friendly.' },
  { name: 'Spiral Binding', desc: 'Opens flat. Perfect for projects.' },
  { name: 'Wiro Binding', desc: 'Neat metal wire, a smart finish.' },
];
/** "Good for" tags. */
const BINDING_USES = [['print', 'Project reports'], ['award', 'Theses & dissertations'], ['layers', 'Record books'], ['box', 'Office files']];
/** Gallery: replace these with real photos from the shop (same file names in public/img/binding/, any size; cropped to fit).
    A missing file shows a "photo coming soon" placeholder. */
const BINDING_GALLERY = [
  { src: '/img/book-binding.jpg', alt: 'Bound books' },
  { src: '/img/binding/binding-1.jpg', alt: 'Rexine bound thesis' },
  { src: '/img/binding/binding-2.jpg', alt: 'Hard bound record books' },
  { src: '/img/binding/binding-3.jpg', alt: 'Spiral bound project reports' },
  { src: '/img/binding/binding-4.jpg', alt: 'Wiro bound office files' },
  { src: '/img/binding/binding-5.jpg', alt: 'Gold lettering on a cover' },
];

/* ===== Thesis, Record Book & Log Book Printing service page (/thesis-printing) — edit these to change the page ===== */
/** WhatsApp message the "Send on WhatsApp" button fills in (goes to SHOP.whatsapp). */
const THESIS_WA_TEXT = 'Hi, I need thesis / record book printing.';
/** What we do (no prices). */
const THESIS_SERVICES = [
  { name: 'Typing', desc: 'Notes or drafts, typed neatly.' },
  { name: 'Editing', desc: 'Quick corrections and changes.' },
  { name: 'Formatting', desc: 'Margins, headings, page numbers.' },
  { name: 'Printing', desc: 'Black & white or colour.' },
  { name: 'Binding', desc: 'Rexine, hard or spiral.' },
];
/** "Good for" tags. */
const THESIS_USES = [['award', 'Thesis'], ['layers', 'Record books'], ['check', 'Log books']];
/** Gallery: replace with real photos (same file names in public/img/thesis/). A missing file shows "photo coming soon". */
const THESIS_GALLERY = [
  { src: '/img/thesis-printing.jpg', alt: 'Bound thesis and record books' },
  { src: '/img/thesis/thesis-2.jpg', alt: 'Record books' },
  { src: '/img/thesis/thesis-3.jpg', alt: 'Log books' },
  { src: '/img/thesis/thesis-4.jpg', alt: 'Typing and formatting' },
  { src: '/img/thesis/thesis-5.jpg', alt: 'Printed pages ready for binding' },
];

/** Service pages that show up in product search (not orderable). inCat = also shown as a card in that category's listing. */
const SERVICE_PAGES = [
  { id: 'design-services', name: 'Graphic Design & DTP Services', href: '/design-services', photo: 'design-services', inCat: 'services',
    desc: 'Design, typing and page layout in Malayalam & English. We can design it for you.',
    keywords: 'graphic design designing designer dtp typing page setting layout malayalam english visiting card flyer poster brochure certificate invitation logo thesis' },
  { id: 'thesis-printing', name: 'Thesis, Record Book & Log Book Printing', href: '/thesis-printing', photo: 'thesis-printing',
    desc: 'Typing, editing, formatting, printing and binding. Send it on WhatsApp.',
    keywords: 'thesis dissertation record book record books log book logbook typing editing formatting printing binding doctor doctors medical college student students mbbs md ms pg' },
  { id: 'book-binding', name: 'Book Binding', href: '/book-binding', photo: 'book-binding',
    desc: 'Rexine, spiral, wiro and more. Any cover colour.',
    keywords: 'book binding bind rexine hard perfect soft spiral wiro thesis dissertation project report record book office file cover lettering gold' },
];

export { BIG_MACHINES, OLD_MACHINES, SHOP_MACHINES, DESIGN_YEARS, DESIGN_EXPERIENCE, DESIGN_WA_TEXT, DESIGN_SERVICES, DESIGN_GALLERY, DESIGN_HELP_ON, THESIS_WA_TEXT, THESIS_SERVICES, THESIS_USES, THESIS_GALLERY, OFFSET_CARD, OFFSET_SHEETS, OFFSET_READY_DAYS, SHOP, SERVICE_PAGES, BINDING_TYPES, BINDING_USES, BINDING_GALLERY, STAGES, CATEGORIES, CERTIFICATE_PAPERS, ENVELOPE_SIZES, PRODUCTS, PHOTO_IDS, SERVICE_GROUPS, HIGHLIGHTS, SEED_COUPONS, SAMPLE_LIBRARY, OPERATORS, MACHINES };
