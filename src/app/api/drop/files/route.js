// POST /api/drop/files — upload one file (field "file") for "Send files to print". No login.
// Staff (header x-staff-key) skip the flood limit, for "Add job manually" with files from a pen drive.
import { DROP_MAX_MB } from '@/lib/drop';
import { checkStaffKey, clientIp, DropError, errorResponse, rateLimit, saveDropFile } from '@/server/drop-server';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const key = req.headers.get('x-staff-key');
    if (key) checkStaffKey(key); else rateLimit(clientIp(req), 'file', 60);
    const len = Number(req.headers.get('content-length') || 0);
    if (len > (DROP_MAX_MB + 1) * 1048576) throw new DropError('too_large', `This file is larger than ${DROP_MAX_MB} MB. Please compress it or split it.`, 413);
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') throw new DropError('no_file', 'No file received.');
    return Response.json({ file: await saveDropFile(file.name, Buffer.from(await file.arrayBuffer())) });
  } catch (e) { return errorResponse(e); }
}
