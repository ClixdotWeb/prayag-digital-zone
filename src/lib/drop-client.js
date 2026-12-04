// Browser calls for "Send files to print" and the staff print queue (/api/drop/*).
const STAFF_KEY = 'prayag-staff-key';
const RECENT = 'prayag-drop-recent';

export const getStaffKey = () => { try { return localStorage.getItem(STAFF_KEY) || ''; } catch { return ''; } };
export const setStaffKey = (k) => { try { k ? localStorage.setItem(STAFF_KEY, k) : localStorage.removeItem(STAFF_KEY); } catch { /* storage blocked */ } };

/** The customer's recent tokens on this phone, so a refresh or a later visit can find them again. */
export function recentJobs() { try { return JSON.parse(localStorage.getItem(RECENT) || '[]'); } catch { return []; } }
export function rememberJob(j) {
  try { localStorage.setItem(RECENT, JSON.stringify([{ id: j.id, token: j.token, day: j.day }, ...recentJobs().filter((x) => x.id !== j.id)].slice(0, 5))); } catch { /* storage blocked */ }
}

async function call(url, opts = {}, key) {
  const headers = { ...(opts.headers || {}) };
  if (key) headers['x-staff-key'] = key;
  let res;
  try { res = await fetch(url, { ...opts, headers, cache: 'no-store' }); }
  catch { throw new Error('Could not reach the server. Check your connection and try again.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || 'Something went wrong. Please try again.'); e.status = res.status; e.code = data.code; throw e; }
  return data;
}

/** Uploads one file with progress (0–1). XHR, because fetch can't report upload progress. */
export function uploadDropFile(file, { key, onProgress } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/drop/files');
    if (key) xhr.setRequestHeader('x-staff-key', key);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress?.(e.loaded / e.total); };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status >= 200 && xhr.status < 300 && data.file) resolve(data.file);
      else reject(new Error(data.error || 'Upload failed. Please try again.'));
    };
    xhr.onerror = () => reject(new Error('Upload failed. Check your connection and try again.'));
    const fd = new FormData();
    fd.append('file', file);
    xhr.send(fd);
  });
}

export const sendJob = (body, key) => call('/api/drop/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, key).then((d) => d.job);
export const getPublicJob = (id) => call(`/api/drop/jobs/${encodeURIComponent(id)}`).then((d) => d.job);
export const listQueue = (key) => call('/api/drop/jobs', {}, key);
export const patchJob = (id, patch, key) => call(`/api/drop/jobs/${encodeURIComponent(id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) }, key).then((d) => d.job);

/** Staff file download: fetched with the staff key, then saved by the browser. */
export async function downloadDropFile(f, key) {
  let res;
  try { res = await fetch(`/api/drop/files/${f.id}`, { headers: { 'x-staff-key': key } }); }
  catch { throw new Error('Could not reach the server.'); }
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Download failed.');
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: f.name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
