// POST /api/drop/jobs — send the uploaded files as one print job and get a token. No login.
//   With header x-staff-key it is "Add job manually" (WhatsApp / pen drive / walk-in; files optional).
// GET /api/drop/jobs — the staff queue (header x-staff-key).
import { checkStaffKey, clientIp, createJob, errorResponse, listJobs, publicView, rateLimit } from '@/server/drop-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const key = req.headers.get('x-staff-key');
    if (key) checkStaffKey(key); else rateLimit(clientIp(req), 'job', 30);
    const job = await createJob(await req.json(), { staff: !!key });
    return Response.json({ job: key ? job : publicView(job) });
  } catch (e) { return errorResponse(e); }
}
export async function GET(req) {
  try {
    checkStaffKey(req.headers.get('x-staff-key'));
    return Response.json({ jobs: await listJobs(), now: Date.now() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return errorResponse(e); }
}
