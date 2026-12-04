'use client';
// Shared pieces for the service showcase pages (/book-binding, /thesis-printing): gallery photo with a placeholder,
// WhatsApp / map links from the SHOP setting in lib/data.js, and the "Visit the shop" block.
import { useState } from 'react';
import { SHOP } from '@/lib/data';
import Icon from '@/components/ui/Icon';

import { callHref, mapLink, waLink } from '@/lib/shop';

export { callHref, mapLink, waLink };

/** WhatsApp logo for the green "Send on WhatsApp" buttons. */
export const WaIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z" />
  </svg>
);

/** A gallery photo; until the real photo is added, a neat "photo coming soon" tile. */
export function GalleryPhoto({ src, alt }) {
  const [missing, setMissing] = useState(false);
  return (
    <figure className="bb-ph">
      {missing
        ? <div className="bb-ph-empty" role="img" aria-label={alt}><Icon name="layers" /><span>{alt}</span><small>Photo coming soon</small></div>
        : <img src={src} alt={alt} loading="lazy" onError={() => setMissing(true)} />}
    </figure>
  );
}

/** Address, hours, phones, Google Maps / WhatsApp / Call buttons and a small map. waText = the WhatsApp message. */
export function VisitShop({ waText }) {
  return (
    <div id="visit" className="card bb-visit">
      <h3>Visit the shop</h3>
      <p><b>{SHOP.name}</b><br />{SHOP.address}<br /><span className="muted">{SHOP.hours}</span></p>
      <p>{SHOP.phones.map(([label, tel], i) => <span key={tel}>{i > 0 && ' · '}<a href={`tel:${tel}`}>{label}</a></span>)}</p>
      <div className="bb-ctas">
        <a className="btn-primary bb-btn" href={mapLink} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
        <a className="btn bb-btn bb-wa" href={waLink(waText)} target="_blank" rel="noopener noreferrer">WhatsApp Us</a>
        <a className="btn bb-btn" href={callHref}>Call</a>
      </div>
      <iframe className="bb-map" title={`Map: ${SHOP.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        src={`https://maps.google.com/maps?q=${encodeURIComponent(SHOP.mapQuery)}&z=16&output=embed`} />
    </div>
  );
}
