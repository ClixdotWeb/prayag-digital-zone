'use client';
// The admin dashboard's ONE data layer. The dashboard UI reads only from here:
//  - dashboardData(S, p): everything that comes from the shop store (today: demo data in localStorage via store.S)
//  - usePrintQueue(): today's Print Now jobs from the print-queue API (server)
// To move to a real database later, change these two functions (e.g. fetch from API routes); the UI stays the same.
// All counting rules live in lib/metrics.js, shared with Reports, Orders and the Production screen.
import { useCallback, useEffect, useRef, useState } from 'react';
import { MACHINES } from './data';
import {
  customerList, dueSoon, kpis, machineLoad, needsAction, openEnquiries, ordersByStatus, ordersPlaced, pipeline, printSummary,
  PROD_STEPS, revenueByDay, topItems,
} from './metrics';
import { getStaffKey, listQueue, setStaffKey } from './drop-client';

/** Everything the dashboard shows from the shop store, for the chosen period p. */
export function dashboardData(S, p, now = Date.now()) {
  const stages = pipeline(S.orders);
  return {
    k: kpis(S, p, now),
    needs: needsAction(S, now),
    recent: [...S.orders].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5),
    steps: PROD_STEPS.map((s) => ({ status: s, count: stages[s] })),
    due: dueSoon(S.orders, now),
    machines: machineLoad(S.orders, MACHINES),
    // The Reports graphs, for the dashboard's date range (Today → revenue shows the last 7 days)
    charts: {
      rev: revenueByDay(S.orders, p),
      status: ordersByStatus(S.orders, p),
      top: topItems(S.orders, p),
      custs: customerList(ordersPlaced(S.orders, p.start, p.end)).slice(0, 6),
    },
    enquiries: openEnquiries(S, now),
    // CSV downloads for the period (formerly on Reports)
    exports: {
      placed: S.orders.filter((o) => o.createdAt >= p.start && o.createdAt < p.end),
      payments: S.orders.flatMap((o) => [
        ...o.payments.map((x) => [x.at, 'Payment', o.id, o.customer.name, x.method, x.id, x.amount]),
        ...(o.refunds || []).map((r) => [r.at, 'Refund', o.id, o.customer.name, r.reason, r.id, -r.amount]),
      ]).filter((r) => r[0] >= p.start && r[0] < p.end).sort((a, b) => a[0] - b[0]),
    },
  };
}

/**
 * Today's Print Now (send files / print queue) jobs. The print-queue API needs the staff key; it is the same key the
 * /print-queue screen saves in this browser, so staff who opened the queue once are not asked again.
 * state: 'loading' | 'ok' | 'needKey' | 'error' | 'off' (role may not see the queue). Refreshes every 15 s.
 */
export function usePrintQueue(enabled = true) {
  const [key, setKey] = useState(null);
  const [res, setRes] = useState({ state: enabled ? 'loading' : 'off', jobs: [], error: '' });
  const alive = useRef(true);
  useEffect(() => { alive.current = true; setKey(getStaffKey()); return () => { alive.current = false; }; }, []);
  const load = useCallback(async () => {
    if (!enabled || key === null) return;
    if (!key) { setRes({ state: 'needKey', jobs: [], error: '' }); return; }
    try {
      const d = await listQueue(key);
      if (alive.current) setRes({ state: 'ok', jobs: d.jobs, error: '' });
    } catch (e) {
      if (!alive.current) return;
      if (e.status === 401 || e.status === 503) { setStaffKey(''); setKey(''); setRes({ state: 'needKey', jobs: [], error: e.message }); }
      else setRes((r) => ({ ...r, state: r.jobs.length ? 'ok' : 'error', error: e.message }));
    }
  }, [enabled, key]);
  useEffect(() => {
    if (!enabled) { setRes({ state: 'off', jobs: [], error: '' }); return undefined; }
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [enabled, load]);
  const saveKey = (k) => { setStaffKey(k); setRes({ state: 'loading', jobs: [], error: '' }); setKey(k); };
  return { ...res, summary: printSummary(res.jobs), saveKey };
}
