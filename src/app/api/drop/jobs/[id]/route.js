// GET /api/drop/jobs/<id> — the customer's status page: token, status and pickup only (no amount, no contact details).
// PATCH /api/drop/jobs/<id> — staff: { status }, { status: 'done', amount }, { a3 } (header x-staff-key).
import { checkStaffKey, errorResponse, getJob, publicView, updateJob } from '@/server/drop-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    return Response.json({ job: publicView(await getJob(id)) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return errorResponse(e); }
}
export async function PATCH(req, { params }) {
  try {
    checkStaffKey(req.headers.get('x-staff-key'));
    const { id } = await params;
    const body = await req.json();
    return Response.json({ job: await updateJob(id, { status: body.status, amount: body.amount, a3: body.a3 }) });
  } catch (e) { return errorResponse(e); }
}
