'use client';
// /send/<id> — the customer's token and live status (checks every 10 s). No price, no contact details.
import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import { STATUSES } from '@/lib/drop';
import { getPublicJob } from '@/lib/drop-client';

const STEPS = [['new', 'Received'], ['printing', 'Printing'], ['ready', 'Ready']];

export default function SendStatus({ params }) {
  const { id } = use(params);
  const [job, setJob] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let alive = true;
    const load = () => getPublicJob(id).then((j) => { if (alive) { setJob(j); setErr(''); } }).catch((e) => alive && setErr(e.message));
    load();
    const t = setInterval(load, 10000);
    return () => { alive = false; clearInterval(t); };
  }, [id]);

  if (err && !job) return (
    <div className="page dp"><h1>Print job</h1><div className="card"><p>{err}</p><Link className="btn btn-sm" href="/send">Send files</Link></div></div>
  );
  if (!job) return <div className="page dp"><p className="price-wait">Loading…</p></div>;
  const at = STATUSES.indexOf(job.status);
  return (
    <div className="page dp">
      <div className="crumbs"><Link href="/">Home</Link> / <Link href="/send">Send files to print</Link> / Print #{job.token}</div>
      <div className="ps-card dp-card dp-token-card">
        <p className="dp-token-lbl">Your token</p>
        <p className="dp-token">#{job.token}</p>
        <p className={`dp-status s-${job.status}`} aria-live="polite">{job.statusText}</p>
        <ol className="dp-steps">{STEPS.map(([s, l], i) => <li key={s} className={i <= at ? 'on' : ''}>{l}</li>)}</ol>
        <dl className="dp-facts">
          <div><dt>Pickup</dt><dd>{job.pickup}</dd></div>
          <div><dt>Files</dt><dd>{job.files}</dd></div>
          <div><dt>Sent</dt><dd>{new Date(job.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</dd></div>
        </dl>
        <p className="muted small">Show this token number at the counter. This page updates by itself.</p>
        <Link className="btn btn-sm" href="/send">Send more files</Link>
      </div>
    </div>
  );
}
