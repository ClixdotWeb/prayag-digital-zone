'use client';
// /book-binding — service showcase, NOT an orderable product (no options, prices or cart).
// Binding jobs vary too much to order online, so customers contact us, WhatsApp us or visit the shop.
// Content lives in lib/data.js: BINDING_TYPES, BINDING_USES, BINDING_GALLERY, SHOP.
// The enquiry form becomes a quote request in Admin → Quotes (staff), never a cart item.
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/context/StoreProvider';
import { BINDING_GALLERY, BINDING_TYPES, BINDING_USES } from '@/lib/data';
import { submitQuote } from '@/lib/actions';
import Icon from '@/components/ui/Icon';
import { GalleryPhoto, VisitShop, waLink } from '@/components/service/ServiceParts';

function Enquiry() {
  const { S } = useApp();
  const u = S.user || {};
  const [sent, setSent] = useState(null);
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    if (String(fd.phone).replace(/\D/g, '').length < 10) return setErr('Enter a phone number with at least 10 digits.');
    const details = [`Binding: ${fd.type}`, `Copies: ${fd.copies}`, fd.need ? `Details: ${fd.need}` : ''].filter(Boolean).join('\n');
    setSent(submitQuote({ name: fd.name.trim(), phone: fd.phone.trim(), email: u.email || '', product: 'Book Binding', qty: fd.copies, details }));
  };
  if (sent) return (
    <div className="card bb-form bb-sent" role="status">
      <h3>Thanks! We&apos;ll call you soon.</h3>
      <p>Your reference: <b>{sent}</b></p>
    </div>
  );
  return (
    <form className="card bb-form" onSubmit={submit}>
      <h3>Get a price</h3>
      <p className="muted small">Tell us what you need. We&apos;ll call you back.</p>
      <div className="bb-grid">
        <label className="field">Your name<input name="name" required defaultValue={u.name || ''} autoComplete="name" /></label>
        <label className="field">Phone / WhatsApp<input name="phone" type="tel" inputMode="tel" required defaultValue={u.phone || ''} autoComplete="tel" /></label>
        <label className="field">Binding type<select name="type" defaultValue={BINDING_TYPES[0].name}>
          {BINDING_TYPES.map((t) => <option key={t.name}>{t.name}</option>)}<option>Not sure, help me choose</option></select></label>
        <label className="field">Number of copies<input name="copies" type="number" inputMode="numeric" min="1" required defaultValue="1" /></label>
      </div>
      <label className="field">Anything else? <span className="muted">· optional</span><textarea name="need" rows="3" maxLength={1000}
        placeholder="e.g. 3 thesis copies, maroon rexine, gold title" /></label>
      {err && <p className="pr-err" role="alert">{err}</p>}
      <button className="btn-primary" type="submit">Get my price</button>
    </form>
  );
}

export default function BookBinding() {
  return (
    <div className="page bb">
      <div className="crumbs"><Link href="/">Home</Link> / Book Binding</div>

      <section className="bb-hero">
        <div className="bb-hero-txt">
          <span className="bb-badge">Book Binding Available</span>
          <h1>Book Binding</h1>
          <p className="bb-lead">Strong, neat binding for your reports, theses and record books. Right here near Medical College.</p>
          <ul className="bb-uses">{BINDING_USES.map(([i, t]) => <li key={t}><Icon name={i} />{t}</li>)}</ul>
          <div className="bb-ctas">
            <a className="btn-primary bb-btn" href="#enquiry">Contact Us</a>
            <a className="btn bb-btn bb-wa" href={waLink('Hi, I need book binding. ')} target="_blank" rel="noopener noreferrer">WhatsApp Us</a>
            <a className="btn bb-btn" href="#visit">Visit Shop</a>
          </div>
        </div>
        <div className="bb-hero-ph"><GalleryPhoto {...BINDING_GALLERY[0]} /></div>
      </section>

      <section className="bb-sec">
        <h2>Choose your binding</h2>
        <div className="bb-types">{BINDING_TYPES.map((t) => (
          <article key={t.name} className="bb-type"><h3>{t.name}</h3><p>{t.desc}</p></article>
        ))}</div>
        <p className="bb-note">Covers in any colour or design. Just tell us what you want!</p>
      </section>

      {BINDING_GALLERY.length > 1 && (
        <section className="bb-sec">
          <h2>Our work</h2>
          <div className="bb-gallery">{BINDING_GALLERY.slice(1).map((g) => <GalleryPhoto key={g.src} {...g} />)}</div>
        </section>
      )}

      <section className="bb-sec bb-contact">
        <div id="enquiry"><Enquiry /></div>
        <VisitShop waText="Hi, I need book binding. " />
      </section>
    </div>
  );
}
