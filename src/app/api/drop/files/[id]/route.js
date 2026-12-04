// GET /api/drop/files/<id> — staff download of a customer's file (header x-staff-key).
// Always sent as a download (never shown inline), so an uploaded HTML/SVG file can't run in the site.
import { checkStaffKey, errorResponse, readDropFile } from '@/server/drop-server';

export const runtime = 'nodejs';

export async function GET(req, { params }) {
  try {
    checkStaffKey(req.headers.get('x-staff-key'));
    const { id } = await params;
    const { meta, buf } = await readDropFile(id);
    return new Response(buf, { headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(meta.name)}`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    } });
  } catch (e) { return errorResponse(e); }
}
