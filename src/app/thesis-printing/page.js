'use client';
// /thesis-printing — "Thesis, Record Book & Log Book Printing" service showcase. NOT an orderable product:
// no options, prices or cart. Customers send it on WhatsApp, call, or visit the shop.
// Content lives in lib/data.js: THESIS_WA_TEXT, THESIS_SERVICES, THESIS_USES, THESIS_GALLERY; shop details in SHOP.
import Link from 'next/link';
import { THESIS_GALLERY, THESIS_SERVICES, THESIS_USES, THESIS_WA_TEXT } from '@/lib/data';
import Icon from '@/components/ui/Icon';
import { callHref, GalleryPhoto, VisitShop, waLink, WaIcon } from '@/components/service/ServiceParts';

export default function ThesisPrinting() {
  const wa = waLink(THESIS_WA_TEXT);
  return (
    <div className="page bb th">
      <div className="crumbs"><Link href="/">Home</Link> / Thesis, Record Book &amp; Log Book Printing</div>

      <section className="bb-hero">
        <div className="bb-hero-txt">
          <span className="bb-badge">Popular with medical students</span>
          <h1>Thesis, Record Book &amp; Log Book Printing</h1>
          <p className="bb-lead">Typing to binding, all in one place.</p>
          <ul className="bb-uses">{THESIS_USES.map(([i, t]) => <li key={t}><Icon name={i} />{t}</li>)}</ul>
          <div className="bb-ctas th-ctas">
            <a className="th-wa" href={wa} target="_blank" rel="noopener noreferrer"><WaIcon /> Send on WhatsApp</a>
            <a className="btn bb-btn" href={callHref}>Call Us</a>
            <a className="btn bb-btn" href="#visit">Visit Shop</a>
          </div>
        </div>
        <div className="bb-hero-ph"><GalleryPhoto {...THESIS_GALLERY[0]} /></div>
      </section>

      <section className="bb-sec">
        <h2>What we do</h2>
        <div className="bb-types">{THESIS_SERVICES.map((t) => (
          <article key={t.name} className="bb-type"><h3>{t.name}</h3><p>{t.desc}</p></article>
        ))}</div>
        <p className="bb-note">Send your file or notes on WhatsApp. We&apos;ll tell you the price and when it&apos;s ready.</p>
      </section>

      {THESIS_GALLERY.length > 1 && (
        <section className="bb-sec">
          <h2>Our work</h2>
          <div className="bb-gallery">{THESIS_GALLERY.slice(1).map((g) => <GalleryPhoto key={g.src} {...g} />)}</div>
        </section>
      )}

      <section className="bb-sec bb-contact">
        <div className="card th-cta">
          <h3>Fastest way: WhatsApp</h3>
          <p className="muted">Tap the button, attach your file and send. No login, no forms.</p>
          <a className="th-wa" href={wa} target="_blank" rel="noopener noreferrer"><WaIcon /> Send on WhatsApp</a>
          <a className="btn bb-btn" href={callHref}>Or call us</a>
        </div>
        <VisitShop waText={THESIS_WA_TEXT} />
      </section>
    </div>
  );
}
