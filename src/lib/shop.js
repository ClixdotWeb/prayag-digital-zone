// Shop contact links built from the SHOP setting in lib/data.js (WhatsApp number, phones, map). Pure: no JSX, testable.
import { SHOP } from './data';

/** Click-to-WhatsApp link to the shop number (SHOP.whatsapp) with the message filled in. */
export const waLink = (text) => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
export const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOP.mapQuery)}`;
export const callHref = `tel:${SHOP.phones[0][1]}`;
