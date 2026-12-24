'use client';
// /admin/login — staff sign in. src/proxy.js sends every /admin page here until the staff member is signed in.
import { useEffect, useState } from 'react';
import { setRole } from '@/lib/roles';

const safeNext = (n) => (n && n.startsWith('/admin/') && !n.startsWith('/admin/login') && !n.startsWith('//') ? n : '/admin/dashboard');

export default function StaffLogin() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [show, setShow] = useState(false);
  useEffect(() => { document.title = 'Staff sign in · PRAYAG Admin'; }, []);

  async function submit(e) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/staff/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fd) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(d.message || 'Could not sign in.'); setBusy(false); return; }
      setRole(d.role);
      window.location.replace(safeNext(new URLSearchParams(window.location.search).get('next')));
    } catch { setErr('No connection. Check the internet and try again.'); setBusy(false); }
  }

  return (
    <div className="adm-login">
      <form className="adm-login-box" onSubmit={submit}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/logo-light.png" alt="Prayag Digital Zone" className="adm-login-logo" width="439" height="300" />
        <h1>Staff sign in</h1>
        <p className="muted small">Admin panel for Prayag Digital Zone staff.</p>
        <label className="field">Email
          <input name="email" type="email" autoComplete="username" required autoFocus inputMode="email" />
        </label>
        <label className="field">Password
          <span className="adm-login-pw">
            <input name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required minLength={8} />
            <button type="button" className="adm-login-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>{show ? 'Hide' : 'Show'}</button>
          </span>
        </label>
        {err && <p className="adm-login-err" role="alert">{err}</p>}
        <button type="submit" className="btn btn-primary adm-login-go" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="muted small adm-login-help">Forgot your password? Ask the owner.</p>
      </form>
    </div>
  );
}
