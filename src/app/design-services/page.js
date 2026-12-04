'use client';
// /design-services — "Graphic Design & DTP Services" showcase. NOT an orderable product: no options, prices or cart.
// Customers send it on WhatsApp, call, or visit the shop.
// Content lives in lib/data.js: DESIGN_YEARS / DESIGN_EXPERIENCE, DESIGN_WA_TEXT, DESIGN_SERVICES, DESIGN_GALLERY; shop details in SHOP.
import Link from 'next/link';
import { DESIGN_EXPERIENCE, DESIGN_GALLERY, DESIGN_SERVICES, DESIGN_WA_TEXT } from '@/lib/data';
import Icon from '@/components/ui/Icon';
import { callHref, GalleryPhoto, VisitShop, waLink, WaIcon } from '@/components/service/ServiceParts';

export default function DesignServices() {
  const wa = waLink(DESIGN_WA_TEXT);
  return (
    <div className="page bb th">
      <div className="crumbs"><Link href="/">Home</Link> / Graphic Design &amp; DTP Services</div>

      <section className="bb-hero">
        <div className="bb-hero-txt">
          <span className="bb-badge">Malayalam &amp; English</span>
          <h1>Graphic Design &amp; DTP Services</h1>
          <p className="bb-lead">No design? We&apos;ll make it for you.</p>
          <p className="ds-exp"><Icon name="award" /> {DESIGN_EXPERIENCE}</p>
          <div className="bb-ctas th-ctas">
            <a className="th-wa" href={wa} target="_blank" rel="noopener noreferrer"><WaIcon /> Send on WhatsApp</a>
            <a className="btn bb-btn" href={callHref}>Call Us</a>
            <a className="btn bb-btn" href="#visit">Visit Shop</a>
          </div>
        </div>
        <div className="bb-hero-ph"><GalleryPhoto {...DESIGN_GALLERY[0]} /></div>
      </section>

      <section className="bb-sec">
        <h2>What we do</h2>
        <div className="bb-types">{DESIGN_SERVICES.map((t) => (
          <article key={t.name} className="bb-type"><h3>{t.name}</h3><p>{t.desc}</p>
            {t.href && <Link className="ds-more" href={t.href}>{t.linkText || 'Learn more'} <Icon name="arrow" /></Link>}</article>
        ))}</div>
      </section>

      {DESIGN_GALLERY.length > 1 && (
        <section className="bb-sec">
          <h2>Our work</h2>
          <div className="bb-gallery">{DESIGN_GALLERY.slice(1).map((g) => <GalleryPhoto key={g.src} {...g} />)}</div>
        </section>
      )}

      <section className="bb-sec bb-contact">
        <div className="card th-cta">
          <h3>Tell us what you need</h3>
          <p className="muted">Send your text, photos or a sample on WhatsApp. We&apos;ll design it and share a proof.</p>
          <a className="th-wa" href={wa} target="_blank" rel="noopener noreferrer"><WaIcon /> Send on WhatsApp</a>
          <a className="btn bb-btn" href={callHref}>Or call us</a>
        </div>
        <VisitShop waText={DESIGN_WA_TEXT} />
      </section>
    </div>
  );
}
