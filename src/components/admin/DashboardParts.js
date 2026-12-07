'use client';
// Dashboard panels: Print Now today, production snapshot, WhatsApp / walk-in enquiries and the small charts.
// Data comes in as props from lib/dashboard-data.js (the dashboard's one data layer). Money is shown only to
// roles that may see it: revenue / balance → can('finance'); the Print Now total → Owner only.
import Link from 'next/link';
import { useState } from 'react';
import { STAGES } from '@/lib/data';
import { fmtDate, inr } from '@/lib/core';
import { ENQUIRY_SERVICES, ENQUIRY_SOURCES, ENQUIRY_STATUSES, parseDay } from '@/lib/metrics';
import { printTypeLabel, STATUS_LABEL } from '@/lib/drop';
import { logEnquiry, setEnquiryStatus } from '@/lib/actions';
import { can, canOpen, getRole, STAFF_ROLES } from '@/lib/roles';
import { Empty } from './ui';
import DateField from '@/components/ui/DateField';

const num = (n) => Number(n || 0).toLocaleString('en-IN');
const rs = (n) => inr(n, 0); // whole rupees, Indian grouping: ₹1,00,000
const who = () => STAFF_ROLES[getRole()]?.label || 'Staff';

/* ---------- Print Now today ---------- */
function KeyForm({ onKey, error }) {
  const [v, setV] = useState('');
  return (
    <form className="pn-key" onSubmit={(e) => { e.preventDefault(); if (v.trim()) onKey(v.trim()); }}>
      <p className="small muted">Enter the staff key once (saved in this browser).</p>
      {error && <p className="small warn-text">{error}</p>}
      <div className="row"><input type="password" aria-label="Staff key" placeholder="Staff key" value={v} onChange={(e) => setV(e.target.value)} />
        <button type="submit" className="btn-sm btn-primary">Show queue</button></div>
    </form>
  );
}

export function PrintNowPanel({ pq }) {
  const s = pq.summary;
  const shown = s.list.slice(0, 8);
  return (
    <section className="card pn">
      <div className="card-h"><h2>Print Now today {pq.state === 'ok' && <span className="badge">{s.today}</span>}</h2>
        <Link href="/print-queue" className="small">Open print queue →</Link></div>
      {pq.state === 'loading' && <p className="small muted">Loading…</p>}
      {pq.state === 'needKey' && <KeyForm onKey={pq.saveKey} error={pq.error} />}
      {pq.state === 'error' && <Empty>Could not load the print queue: {pq.error}</Empty>}
      {pq.state === 'ok' && (!shown.length ? <Empty>No Print Now jobs today.</Empty> : (
        <ul className="pn-list">{shown.map((j) => (
          <li key={j.id} className={`pn-row${j.a3 ? ' a3' : ''}`}>
            <span className="pn-token">#{j.token}</span>
            <span className="pn-what"><b>{j.name || 'Walk-in customer'}</b>
              <span className="small muted">{printTypeLabel(j)} · {j.copies || 1} cop{(j.copies || 1) === 1 ? 'y' : 'ies'}</span></span>
            {j.a3 && <span className="pn-tag">A3 Express</span>}
            <span className={`pn-st s-${j.status}`}>{STATUS_LABEL[j.status]}</span>
          </li>))}
        </ul>))}
      {pq.state === 'ok' && s.list.length > shown.length && <p className="small muted">+{s.list.length - shown.length} more in the print queue</p>}
      {pq.state === 'ok' && getRole() === 'owner' && (
        <p className="pn-total">Today&apos;s Print Now total <b>{rs(s.amountToday)}</b> <span className="small muted">· amounts entered when jobs are marked Done</span></p>
      )}
    </section>
  );
}

/* ---------- Production snapshot ---------- */
function DueList({ title, list }) {
  return (
    <div className="ps-due">
      <h3>{title} <span className="muted">({list.length})</span></h3>
      {!list.length ? <p className="small muted">Nothing due.</p> : <ul>{list.slice(0, 4).map((o) => (
        <li key={o.id}>{canOpen('order') ? <Link href={`/admin/order/${o.id}`}>{o.id}</Link> : <b>{o.id}</b>}
          <span className="small muted"> · {o.customer.name}</span></li>))}
        {list.length > 4 && <li className="small muted">+{list.length - 4} more</li>}</ul>}
    </div>
  );
}

export function ProductionSnapshot({ d }) {
  return (
    <section className="card">
      <div className="card-h"><h2>Production snapshot</h2><Link href="/admin/orders?status=production" className="small">In production →</Link></div>
      <ol className="pipe ps-pipe">{d.steps.map(({ status, count }) => (
        <li key={status}><Link href={`/admin/orders?status=stage-${status}`} className={`pipe-step${count ? '' : ' zero'}${status >= 3 && status <= 6 ? ' prod' : ''}`}>
          <b>{count}</b><span>{STAGES[status].name}</span></Link></li>))}</ol>
      <div className="ps-grid">
        <DueList title="Due today" list={d.due.today} />
        <DueList title="Due tomorrow" list={d.due.tomorrow} />
      </div>
      <details className="ps-mach">
        <summary>Machines <span className="muted">· {d.machines.rows.reduce((t, m) => t + m.jobs, 0)} job{d.machines.rows.reduce((t, m) => t + m.jobs, 0) === 1 ? '' : 's'} on machines now</span></summary>
        <ul>{d.machines.rows.map((m) => <li key={m.name} className={m.jobs ? 'busy' : ''}><span>{m.name}</span><b>{m.jobs}</b></li>)}</ul>
        {d.machines.unassigned > 0 && <p className="small muted">{d.machines.unassigned} job{d.machines.unassigned === 1 ? '' : 's'} not assigned to a machine</p>}
      </details>
    </section>
  );
}

/* ---------- WhatsApp / walk-in enquiries ---------- */
function LogEnquiry({ onDone }) {
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    if (!String(fd.name).trim()) return setErr('Enter the customer name.');
    logEnquiry(fd, who());
    onDone();
  };
  return (
    <form className="enq-form" onSubmit={submit}>
      <div className="enq-grid">
        <label className="field">Customer name<input name="name" required autoFocus /></label>
        <label className="field">Phone<input name="phone" type="tel" inputMode="tel" /></label>
        <label className="field">Service<select name="service" defaultValue={ENQUIRY_SERVICES[0]}>{ENQUIRY_SERVICES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="field">Came in by<select name="source" defaultValue="WhatsApp">{ENQUIRY_SOURCES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="field">Expected date<DateField name="expected" ariaLabel="Expected date" /></label>
      </div>
      <label className="field">Short note<input name="note" maxLength={200} placeholder="e.g. 120 pages, 3 rexine copies, gold title" /></label>
      {err && <p className="small warn-text">{err}</p>}
      <div className="row"><button type="submit" className="btn-sm btn-primary">Save enquiry</button><button type="button" className="btn-sm" onClick={onDone}>Cancel</button></div>
    </form>
  );
}

const NEXT_ENQ = { new: 'progress', progress: 'correction', correction: 'done' };
export function Enquiries({ list }) {
  const [open, setOpen] = useState(false);
  const contacts = can('contacts');
  const label = Object.fromEntries(ENQUIRY_STATUSES);
  return (
    <section className="card enq">
      <div className="card-h"><h2>Enquiries <span className="badge">{list.length}</span><span className="small muted enq-sub">WhatsApp &amp; walk-in</span></h2>
        {!open && <button type="button" className="btn-sm btn-primary" onClick={() => setOpen(true)}>+ Log</button>}</div>
      {open && <LogEnquiry onDone={() => setOpen(false)} />}
      {!list.length ? <Empty>No open enquiries.</Empty> : <ul className="enq-list">{list.map((e) => (
        <li key={e.id} className={e.late ? 'late' : ''}>
          <span className="enq-main"><span className="enq-title"><b>{e.name}</b><span className="enq-svc">{e.service}</span></span>
            <span className="small muted">{e.id} · {e.source}{contacts && e.phone ? <> · <a href={`tel:${e.phone.replace(/\s/g, '')}`}>{e.phone}</a></> : null}
              {e.expected ? ` · expected ${fmtDate(parseDay(e.expected))}` : ''}{e.late ? ' · overdue' : ''}</span>
            {e.note && <span className="small">{e.note}</span>}</span>
          <span className="enq-act">
            <select aria-label={`Status of ${e.id}`} value={e.status} onChange={(ev) => setEnquiryStatus(e.id, ev.target.value, who())}>
              {ENQUIRY_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            <button type="button" className="btn-sm" onClick={() => setEnquiryStatus(e.id, NEXT_ENQ[e.status], who())}>→ {label[NEXT_ENQ[e.status]]}</button>
          </span>
        </li>))}</ul>}
    </section>
  );
}
