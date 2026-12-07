'use client';
// Date picker in the site's own style (the browser's calendar can't be restyled).
// Value is "YYYY-MM-DD" like <input type="date">. Controlled (value + onChange) or inside a form (name + defaultValue):
// a hidden input carries the value, so FormData and `required` keep working.
import { useEffect, useId, useRef, useState } from 'react';

const pad = (n) => String(n).padStart(2, '0');
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const show = (s) => fromKey(s)?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) || '';
const WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function DateField({ value, onChange, name, defaultValue = '', min, max, required, ariaLabel, placeholder = 'Pick a date', className = '' }) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const v = controlled ? value || '' : inner;
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => fromKey(v) || new Date());
  const [alignRight, setAlignRight] = useState(false);
  const box = useRef(null);
  const id = useId();

  const pick = (key) => { if (!controlled) setInner(key); onChange?.(key); setOpen(false); };
  useEffect(() => {
    if (!open) return undefined;
    const d = fromKey(v) || new Date(); setView(new Date(d.getFullYear(), d.getMonth(), 1));
    const r = box.current?.getBoundingClientRect();
    setAlignRight(!!r && r.left + 300 > window.innerWidth);
    const click = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', click); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', click); document.removeEventListener('keydown', key); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const y = view.getFullYear(), m = view.getMonth();
  const first = new Date(y, m, 1).getDay();
  const days = Array.from({ length: 42 }, (_, i) => new Date(y, m, 1 - first + i));
  const today = toKey(new Date());
  const off = (k) => (min && k < min) || (max && k > max);

  return (
    <span className={`df ${className}`} ref={box}>
      <button type="button" className={`df-btn${v ? '' : ' empty'}`} aria-haspopup="dialog" aria-expanded={open} aria-label={ariaLabel ? `${ariaLabel}: ${show(v) || 'not set'}` : undefined}
        onClick={() => setOpen((o) => !o)}>
        <span>{show(v) || placeholder}</span>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
      </button>
      {name && <input className="df-native" name={name} value={v} required={required} onChange={() => {}} tabIndex={-1} aria-hidden="true" />}
      {open && (
        <div className={`df-pop${alignRight ? ' right' : ''}`} role="dialog" aria-label={ariaLabel || 'Choose a date'} id={id}>
          <div className="df-head">
            <button type="button" className="df-nav" aria-label="Previous month" onClick={() => setView(new Date(y, m - 1, 1))}>‹</button>
            <b>{view.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</b>
            <button type="button" className="df-nav" aria-label="Next month" onClick={() => setView(new Date(y, m + 1, 1))}>›</button>
          </div>
          <div className="df-grid" role="grid">
            {WEEK.map((w) => <span key={w} className="df-wd">{w}</span>)}
            {days.map((d) => {
              const k = toKey(d);
              return (
                <button type="button" key={k} disabled={off(k)} onClick={() => pick(k)} aria-pressed={k === v} aria-label={show(k)}
                  className={`df-day${d.getMonth() !== m ? ' out' : ''}${k === today ? ' today' : ''}${k === v ? ' on' : ''}`}>{d.getDate()}</button>
              );
            })}
          </div>
          <div className="df-foot">
            {!required && <button type="button" onClick={() => pick('')}>Clear</button>}
            <button type="button" disabled={off(today)} onClick={() => pick(today)}>Today</button>
          </div>
        </div>
      )}
    </span>
  );
}
