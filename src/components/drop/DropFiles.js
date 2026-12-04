'use client';
// WhatsApp-style file picker: tap to add files (any number, added in several goes), each uploads straight away
// with a progress bar; remove any before sending. Used by /send and by the staff "Add job manually" form.
import { useRef, useState } from 'react';
import { fileSize } from '@/lib/core';
import { DROP_MAX_FILES, DROP_MAX_MB, DROP_TYPES, precheckDrop } from '@/lib/drop';
import { uploadDropFile } from '@/lib/drop-client';

/** Hook: the file list plus helpers. ready = uploaded files ({ id, name, size, ext }). */
export function useDropFiles(staffKey) {
  const [files, setFiles] = useState([]); // { key, name, size, status: 'uploading'|'ok'|'error', progress, error?, meta? }
  const set = (key, patch) => setFiles((fs) => fs.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const add = (list) => {
    // Uploads start here, outside the state update (React may run updaters twice in development).
    let room = DROP_MAX_FILES - files.filter((f) => f.status !== 'error').length;
    const next = Array.from(list || []).map((f) => {
      const key = Math.random().toString(36).slice(2);
      const bad = room <= 0 ? `Send up to ${DROP_MAX_FILES} files at a time.` : precheckDrop(f);
      if (!bad) {
        room -= 1;
        uploadDropFile(f, { key: staffKey, onProgress: (p) => set(key, { progress: p }) })
          .then((meta) => set(key, { status: 'ok', progress: 1, meta }))
          .catch((e) => set(key, { status: 'error', error: e.message }));
      }
      return { key, name: f.name, size: f.size, status: bad ? 'error' : 'uploading', progress: 0, error: bad || undefined };
    });
    setFiles((fs) => [...fs, ...next]);
  };
  return {
    files, add,
    remove: (key) => setFiles((fs) => fs.filter((x) => x.key !== key)),
    clear: () => setFiles([]),
    ready: files.filter((f) => f.status === 'ok').map((f) => f.meta),
    uploading: files.some((f) => f.status === 'uploading'),
  };
}

const ext = (n) => (n.split('.').pop() || '').slice(0, 4).toUpperCase();

export default function DropFiles({ df, compact }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  return (
    <div className="dp-files">
      <button type="button" className={`dp-add${over ? ' over' : ''}${compact ? ' compact' : ''}`} onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); df.add(e.dataTransfer.files); }}>
        <span className="dp-add-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.4 11.6-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" /></svg></span>
        <span className="dp-add-txt"><b>{df.files.length ? 'Add more files' : 'Choose files'}</b>
          <small>PDF, photos, Word, Excel, PowerPoint, CDR, AI, PSD, ZIP · up to {DROP_MAX_MB} MB each</small></span>
      </button>
      <input ref={input} type="file" hidden multiple accept={DROP_TYPES.map((x) => '.' + x).join(',')} onChange={(e) => { df.add(e.target.files); e.target.value = ''; }} />
      {df.files.length > 0 && (
        <ul className="dp-list">
          {df.files.map((f) => (
            <li key={f.key} className={f.status}>
              <span className="dp-ext">{ext(f.name)}</span>
              <span className="dp-name"><b title={f.name}>{f.name}</b>
                <small>{f.status === 'error' ? f.error : f.status === 'uploading' ? `Uploading… ${Math.round(f.progress * 100)}%` : `${fileSize(f.size)} · sent`}</small>
                {f.status === 'uploading' && <span className="dp-bar"><i style={{ width: `${Math.round(f.progress * 100)}%` }} /></span>}
              </span>
              {f.status === 'ok' && <span className="dp-tick" aria-label="Uploaded">✓</span>}
              <button type="button" className="dp-x" onClick={() => df.remove(f.key)} aria-label={`Remove ${f.name}`}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
