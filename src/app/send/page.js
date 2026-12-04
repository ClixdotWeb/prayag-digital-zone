'use client';
// /send — "Send files to print": no login, WhatsApp-style. Customer adds files and a note, says when they'll collect,
// and gets a token (Print #12). No price is shown anywhere in this flow: staff set the amount at the counter.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DropFiles, { useDropFiles } from '@/components/drop/DropFiles';
import { KINDS } from '@/lib/drop';
import { recentJobs, rememberJob, sendJob } from '@/lib/drop-client';

/** Default "collect at": one hour from now, rounded up to the next quarter hour. */
function inAnHour() {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function SendPage() {
  const router = useRouter();
  const df = useDropFiles();
  const [notes, setNotes] = useState('');
  const [kind, setKind] = useState('unsure');
  const [pickup, setPickup] = useState('here');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [recent, setRecent] = useState([]);
  useEffect(() => { setRecent(recentJobs()); setTime(inAnHour()); }, []);

  const canSend = df.ready.length > 0 && !df.uploading && !busy;
  const submit = async (e) => {
    e.preventDefault();
    if (!canSend) return;
    setBusy(true); setErr('');
    try {
      const job = await sendJob({ fileIds: df.ready.map((f) => f.id), notes, kind, pickup, pickupTime: time, name, phone });
      rememberJob(job);
      router.push(`/send/${job.id}`);
    } catch (e2) { setErr(e2.message); setBusy(false); }
  };

  return (
    <div className="page dp">
      <div className="crumbs"><Link href="/">Home</Link> / Send files to print</div>
      <h1>Send files to print</h1>
      <p className="dp-lead">No login needed. Send your files from your phone, get a token number, and collect your prints at the counter.</p>

      {recent.length > 0 && (
        <p className="dp-recent">Your recent tokens: {recent.map((r, i) => <span key={r.id}>{i > 0 && ', '}<Link href={`/send/${r.id}`}>Print #{r.token}</Link></span>)}</p>
      )}

      <form className="ps-card dp-card" onSubmit={submit}>
        <div className="ps-opt">
          <div className="ps-lbl">1. Your files</div>
          <DropFiles df={df} />
        </div>

        <label className="ps-opt ps-field">
          <span className="ps-lbl">2. What should we print? <span className="muted">· optional</span></span>
          <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000}
            placeholder="e.g. 2 copies of each, colour, A3, staple together" />
        </label>

        <div className="ps-opt">
          <div className="ps-lbl">Print type</div>
          <div className="chips">{KINDS.map(([k, l]) => <button key={k} type="button" className={`chip ${kind === k ? 'on' : ''}`} aria-pressed={kind === k} onClick={() => setKind(k)}>{l}</button>)}</div>
        </div>

        <div className="ps-opt">
          <div className="ps-lbl">3. Pickup</div>
          <div className="chips">
            <button type="button" className={`chip ${pickup === 'here' ? 'on' : ''}`} aria-pressed={pickup === 'here'} onClick={() => setPickup('here')}>I&apos;m at the shop</button>
            <button type="button" className={`chip ${pickup === 'later' ? 'on' : ''}`} aria-pressed={pickup === 'later'} onClick={() => setPickup('later')}>Collect later</button>
          </div>
          {pickup === 'later' && (
            <label className="field dp-time">Collect at<input type="time" required value={time} onChange={(e) => setTime(e.target.value)} /></label>
          )}
        </div>

        <div className="ps-opt dp-who">
          <label className="field">Your name <span className="muted">· optional</span><input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" /></label>
          <label className="field">WhatsApp number <span className="muted">· optional</span>
            <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} autoComplete="tel" placeholder="We'll message you when it's ready" /></label>
        </div>

        {err && <p className="pr-err" role="alert">{err}</p>}
        <div className="dp-send">
          <button type="submit" className="btn-primary" disabled={!canSend}>
            {busy ? 'Sending…' : df.uploading ? 'Waiting for uploads…' : 'Send to print'}</button>
          {!df.files.length && <span className="muted small">Add at least one file</span>}
        </div>
      </form>
    </div>
  );
}
