'use client';
// /print-queue — staff screen for "Send files to print" tokens: New → Printing → Ready → Done.
// Checks for new jobs every 4 s and plays a sound for each one. A3 Express jobs get a colour tag.
// Staff enter the final amount when marking a job Done; it's saved with the job and never shown to the customer.
// "Add job manually" logs jobs that still arrive on WhatsApp or a pen drive, so every job is in this one queue.
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fileSize } from '@/lib/core';
import { can, getRole, STAFF_ROLES } from '@/lib/roles';
import { MAX_COPIES, pickupText, PRINT_TYPES, printTypeLabel, readyWhatsAppLink, SOURCES, STATUS_LABEL } from '@/lib/drop';
import { downloadDropFile, getStaffKey, listQueue, patchJob, sendJob, setStaffKey } from '@/lib/drop-client';
import DropFiles, { useDropFiles } from '@/components/drop/DropFiles';

const COLS = ['new', 'printing', 'ready'];
const NEXT = { new: ['printing', 'Start printing'], printing: ['ready', 'Mark ready'] };
const PREV = { printing: 'new', ready: 'printing', done: 'ready' };
const SOUND_PREF = 'prayag-queue-sound';
const rupees = (paise) => '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const ago = (t, now) => { const m = Math.max(0, Math.round((now - t) / 60000)); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ${m % 60} min ago`; };

/** Short two-note chime (no audio file needed). Browsers allow sound only after staff have clicked on the page once. */
let ctx;
function chime() {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    [[880, 0], [1320, 0.18]].forEach(([f, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d;
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.4);
    });
  } catch { /* no audio available */ }
}

function KeyGate({ onKey, error }) {
  const [v, setV] = useState('');
  return (
    <div className="page"><h1>Print queue</h1>
      <form className="card pq-key" onSubmit={(e) => { e.preventDefault(); onKey(v.trim()); }}>
        <p>Enter the staff key to open the print queue on this computer. It is remembered in this browser.</p>
        {error && <p className="pr-err">{error}</p>}
        <label className="field">Staff key<input type="password" value={v} onChange={(e) => setV(e.target.value)} autoFocus required /></label>
        <button className="btn-primary" type="submit">Open queue</button>
      </form>
    </div>
  );
}

function DoneForm({ job, onDone, onCancel }) {
  const [amt, setAmt] = useState(job.amount != null ? String(job.amount / 100) : '');
  return (
    <form className="pq-done" onSubmit={(e) => { e.preventDefault(); onDone(amt); }}>
      <label className="field">Final amount (₹)<input type="number" inputMode="decimal" min="0" step="0.01" required autoFocus value={amt} onChange={(e) => setAmt(e.target.value)} /></label>
      <button className="btn-primary" type="submit">Save &amp; Done</button>
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  );
}

function JobCard({ j, now, fresh, act, staffKey, showContacts }) {
  const [finishing, setFinishing] = useState(false);
  const wa = readyWhatsAppLink(j);
  const dl = (f) => downloadDropFile(f, staffKey).catch((e) => alert(e.message));
  return (
    <article className={`pq-job${j.a3 ? ' a3' : ''}${fresh ? ' fresh' : ''}`}>
      <header className="pq-job-h">
        <span className="pq-token">#{j.token}</span>
        {j.a3 && <span className="pq-tag a3">A3 Express</span>}
        {j.source !== 'web' && <span className="pq-tag src">{SOURCES[j.source]}</span>}
        <span className="pq-age">{ago(j.createdAt, now)}</span>
      </header>
      <p className="pq-type"><b>{printTypeLabel(j)}</b> · {j.copies || 1} cop{(j.copies || 1) === 1 ? 'y' : 'ies'}</p>
      <p className={`pq-pick${j.pickup === 'here' ? ' here' : ''}`}>{pickupText(j)}</p>
      {(j.name || (showContacts && j.phone)) && <p className="pq-who">{j.name}{showContacts && j.phone ? ` · ${j.phone}` : ''}</p>}
      {j.notes && <p className="pq-notes">{j.notes}</p>}
      {j.files.length > 0 && (
        <ul className="pq-files">{j.files.map((f) => (
          <li key={f.id}><button type="button" className="link" onClick={() => dl(f)} title="Download">{f.name}</button> <span className="muted small">{fileSize(f.size)}</span></li>
        ))}</ul>
      )}
      {finishing ? <DoneForm job={j} onCancel={() => setFinishing(false)} onDone={(amount) => act(j, { status: 'done', amount }).then((ok) => ok && setFinishing(false))} />
        : (
          <div className="pq-actions">
            {NEXT[j.status] && <button className="btn-primary" onClick={() => act(j, { status: NEXT[j.status][0] })}>{NEXT[j.status][1]}</button>}
            {j.status === 'ready' && <button className="btn-primary" onClick={() => setFinishing(true)}>Done…</button>}
            {j.status === 'ready' && (wa
              ? <a className="btn pq-wa" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp “Print #{j.token} is ready”</a>
              : <span className="muted small">No WhatsApp number</span>)}
            <span className="pq-more">
              <button type="button" className="link" onClick={() => act(j, { a3: !j.a3 })}>{j.a3 ? 'Remove A3 tag' : 'Tag A3 Express'}</button>
              {PREV[j.status] && <button type="button" className="link" onClick={() => act(j, { status: PREV[j.status] })}>Back to {STATUS_LABEL[PREV[j.status]]}</button>}
            </span>
          </div>
        )}
    </article>
  );
}

function ManualJob({ staffKey, onCreated, onClose }) {
  const df = useDropFiles(staffKey);
  const [f, setF] = useState({ source: 'whatsapp', printType: 'a3x', copies: '1', pickup: 'here', pickupTime: '', name: '', phone: '', notes: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { onCreated(await sendJob({ ...f, fileIds: df.ready.map((x) => x.id) }, staffKey)); }
    catch (e2) { setErr(e2.message); setBusy(false); }
  };
  return (
    <form className="card pq-manual" onSubmit={submit}>
      <div className="row between"><h2 style={{ margin: 0 }}>Add job manually</h2><button type="button" className="link" onClick={onClose}>Close</button></div>
      <p className="muted small">For jobs that come in on WhatsApp, a pen drive or at the counter, so all jobs are in this queue. Files are optional.</p>
      <div className="pq-grid">
        <label className="field">Came in by<select value={f.source} onChange={up('source')}>{Object.entries(SOURCES).filter(([k]) => k !== 'web').map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="field">Paper &amp; colour<select value={f.printType} onChange={up('printType')}>{PRINT_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="field">Copies<input type="number" min="1" max={MAX_COPIES} value={f.copies} onChange={up('copies')} /></label>
        <label className="field">Pickup<select value={f.pickup} onChange={up('pickup')}><option value="here">At the shop now</option><option value="later">Collect later</option></select></label>
        {f.pickup === 'later' && <label className="field">Collect at<input type="time" required value={f.pickupTime} onChange={up('pickupTime')} /></label>}
        <label className="field">Customer name<input value={f.name} onChange={up('name')} maxLength={80} /></label>
        <label className="field">WhatsApp number<input type="tel" value={f.phone} onChange={up('phone')} maxLength={20} /></label>
      </div>
      <label className="field">What to print<textarea rows="2" value={f.notes} onChange={up('notes')} maxLength={2000} placeholder="e.g. 10 copies A3 colour, 2 files from pen drive" /></label>
      <DropFiles df={df} compact />
      {err && <p className="pr-err">{err}</p>}
      <div className="row" style={{ marginTop: 10 }}><button className="btn-primary" type="submit" disabled={busy || df.uploading}>{busy ? 'Adding…' : df.uploading ? 'Waiting for uploads…' : 'Add to queue'}</button></div>
    </form>
  );
}

export default function PrintQueue() {
  const [key, setKey] = useState(null); // null = not read yet
  const [keyErr, setKeyErr] = useState('');
  const [jobs, setJobs] = useState(null);
  const [now, setNow] = useState(0);
  const [netErr, setNetErr] = useState('');
  const [sound, setSound] = useState(true);
  const [fresh, setFresh] = useState(new Set());
  const [manual, setManual] = useState(false);
  const seen = useRef(null);
  const soundRef = useRef(true);
  soundRef.current = sound;

  useEffect(() => { setKey(getStaffKey()); try { setSound(localStorage.getItem(SOUND_PREF) !== 'off'); } catch { /* storage blocked */ } }, []);

  const refresh = useCallback(async () => {
    if (!key) return;
    try {
      const d = await listQueue(key);
      setNow(d.now); setNetErr('');
      const ids = d.jobs.map((j) => j.id);
      if (seen.current) {
        const added = d.jobs.filter((j) => !seen.current.has(j.id));
        if (added.length) {
          if (soundRef.current) added.forEach((_, i) => setTimeout(chime, i * 700));
          setFresh((s) => new Set([...s, ...added.map((j) => j.id)]));
          setTimeout(() => setFresh((s) => { const n = new Set(s); added.forEach((j) => n.delete(j.id)); return n; }), 15000);
        }
      }
      seen.current = new Set(ids);
      setJobs(d.jobs);
    } catch (e) {
      if (e.status === 401 || e.status === 503) { setStaffKey(''); setKey(''); setKeyErr(e.message); }
      else setNetErr(e.message);
    }
  }, [key]);

  useEffect(() => {
    if (!key) return;
    refresh();
    const t = setInterval(refresh, 4000);
    return () => clearInterval(t);
  }, [key, refresh]);

  const openCount = jobs ? jobs.filter((j) => j.status === 'new').length : 0;
  useEffect(() => { if (jobs) document.title = openCount ? `(${openCount}) New prints — Print queue` : 'Print queue'; });

  const role = getRole();
  if (!can('printQueue')) return (
    <div className="page"><h1>No access</h1>
      <div className="card"><p>The <b>{STAFF_ROLES[role]?.label || role}</b> role can&apos;t open the print queue.</p><Link className="btn btn-sm" href={STAFF_ROLES[role]?.home || '/'}>Go back</Link></div></div>
  );
  if (key === null) return null;
  if (!key) return <KeyGate error={keyErr} onKey={(k) => { setStaffKey(k); setKeyErr(''); seen.current = null; setKey(k); }} />;

  const act = async (j, patch) => {
    try {
      const updated = await patchJob(j.id, patch, key);
      setJobs((js) => js.map((x) => (x.id === updated.id ? updated : x)));
      return true;
    } catch (e) { alert(e.message); return false; }
  };
  const toggleSound = () => { const v = !sound; setSound(v); try { localStorage.setItem(SOUND_PREF, v ? 'on' : 'off'); } catch { /* ignore */ } if (v) chime(); };
  const showMoney = can('prices'), showContacts = can('contacts') || role === 'production';
  const by = (s) => (jobs || []).filter((j) => j.status === s).sort((a, b) => a.createdAt - b.createdAt);
  const done = (jobs || []).filter((j) => j.status === 'done').sort((a, b) => b.doneAt - a.doneAt);

  return (
    <div className="page pq">
      <div className="row between pq-top">
        <h1>Print queue</h1>
        <div className="row">
          <button type="button" className="btn" onClick={toggleSound} aria-pressed={sound}>{sound ? '🔔 Sound on' : '🔕 Sound off'}</button>
          <button type="button" className="btn-primary" onClick={() => setManual((m) => !m)}>+ Add job manually</button>
        </div>
      </div>
      <p className="muted small">Customers send files at <Link href="/send">/send</Link> and get a token. New jobs appear here by themselves{sound ? ' with a sound' : ''}. Customers never see prices in this flow.</p>
      {netErr && <p className="pr-err">{netErr} Retrying…</p>}
      {manual && <ManualJob staffKey={key} onClose={() => setManual(false)} onCreated={(j) => { seen.current?.add(j.id); setJobs((js) => [...(js || []), j]); setManual(false); }} />}

      {!jobs ? <p className="price-wait">Loading…</p> : (
        <div className="pq-cols">
          {COLS.map((s) => (
            <section key={s} className={`pq-col c-${s}`}>
              <h2>{STATUS_LABEL[s]} <span className="pq-count">{by(s).length}</span></h2>
              {by(s).length ? by(s).map((j) => <JobCard key={j.id} j={j} now={now} fresh={fresh.has(j.id)} act={act} staffKey={key} showContacts={showContacts} />)
                : <p className="muted small pq-empty">No jobs</p>}
            </section>
          ))}
        </div>
      )}

      {done.length > 0 && <>
        <h2 className="mt">Done <span className="muted small">· last 3 days</span></h2>
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="tbl"><thead><tr><th>Token</th><th>Day</th><th>Type</th><th>Customer</th><th>Done at</th>{showMoney && <th className="num">Amount</th>}<th /></tr></thead>
            <tbody>{done.map((j) => (
              <tr key={j.id}>
                <td><b>#{j.token}</b>{j.a3 && <span className="pq-tag a3 sm">A3</span>}</td><td>{j.day}</td><td>{SOURCES[j.source]}</td><td>{j.name || '—'}</td>
                <td>{new Date(j.doneAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</td>
                {showMoney && <td className="num">{rupees(j.amount)}</td>}
                <td><button type="button" className="link" onClick={() => act(j, { status: 'ready' })}>Undo</button></td>
              </tr>
            ))}</tbody></table>
        </div>
      </>}
    </div>
  );
}
