'use client';
// File cards, drag & drop upload areas and the per-item artwork block (customer / admin / production views).
import { useState } from 'react';
import { fileSize, readUploads, SIDE_EXT, SIDE_LABEL } from '@/lib/core';
import { downloadFile, orderArtwork } from '@/lib/actions';

export function FileCard({ f, onRemove, children }) {
  const th = f.preview ? <img src={f.preview} alt="" /> : f.url ? <a href={f.url}>{f.ext.toUpperCase()} ↓</a> : f.blobUrl ? <a href={f.blobUrl} target="_blank" rel="noopener">PDF ↗</a> : f.ext.toUpperCase();
  return (
    <div className="file" style={f.superseded ? { opacity: 0.55 } : undefined}>
      {onRemove && <button className="x btn-sm" onClick={onRemove} aria-label="Remove">×</button>}
      {f.side && <div className={`side-tag ${f.side}`}>{SIDE_LABEL[f.side]}</div>}
      <div className="thumb">{th}</div>
      <div className="name">{f.name}</div>
      <div className="muted">{fileSize(f.size)}{f.pages ? ` · ${f.pages} page${f.pages === 1 ? '' : 's'}` : ''} · v{f.version}{f.superseded ? ' · replaced' : ''}</div>
      {children}
    </div>
  );
}

/** <label class="drop"> with drag & drop; onFiles(records) gets validated file records. */
export function Drop({ className = 'drop', onFiles, multiple = true, accept, allow, children }) {
  const [over, setOver] = useState(false);
  const take = async (list) => { const recs = await readUploads(list, allow); if (recs.length) onFiles(recs); };
  return (
    <label className={`${className}${over ? ' over' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}>
      {children}
      <input type="file" multiple={multiple} hidden accept={accept} onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
    </label>
  );
}

/** Hidden file input inside a label (used for Replace / + Add file buttons). */
function PickFile({ className, style, multiple, onFiles, children }) {
  return (
    <label className={className} style={style}>{children}
      <input type="file" hidden multiple={multiple} onChange={async (e) => { const r = await readUploads(e.target.files); e.target.value = ''; if (r.length) onFiles(r); }} />
    </label>
  );
}

/** Front Side / Back Side upload box: empty drop area, or the file with a preview, Replace and Remove. */
export function SideBox({ side, file, onFile, onRemove, required }) {
  const accept = SIDE_EXT.map((x) => '.' + x).join(',');
  return (
    <div className={`side-box${file ? ' has' : ''}`}>
      <div className="side-box-h"><b>{SIDE_LABEL[side]}</b>{required && !file && <span className="side-req">Required</span>}</div>
      {file ? (
        <div className="side-file">
          <div className="side-thumb">{file.preview ? <img src={file.preview} alt={`${SIDE_LABEL[side]} preview`} />
            : file.blobUrl ? <a href={file.blobUrl} target="_blank" rel="noopener">PDF ↗<small>Open to check</small></a> : <span>{file.ext.toUpperCase()}</span>}</div>
          <div className="side-meta"><span className="side-name" title={file.name}>{file.name}</span><span className="muted small">{fileSize(file.size)}</span>
            <span className="side-acts">
              <Drop className="btn btn-sm" multiple={false} accept={accept} allow={SIDE_EXT} onFiles={(r) => onFile(r[0])}>Replace</Drop>
              <button type="button" className="btn-sm" onClick={onRemove}>Remove</button>
            </span></div>
        </div>
      ) : (
        <Drop className="side-drop" multiple={false} accept={accept} allow={SIDE_EXT} onFiles={(r) => onFile(r[0])}>
          <span className="side-plus" aria-hidden="true">+</span>
          <span className="side-drop-txt"><b>Upload {side} design</b><small>PDF · JPG · PNG · AI · CDR</small></span>
        </Drop>
      )}
    </div>
  );
}

const SIDE_ORDER = { front: 0, back: 1 };
export function ItemFiles({ o, it, idx, mode }) {
  const canReplace = mode === 'customer' && o.status <= 3 && !o.cancelled && it.kind !== 'print'; // print jobs are priced from their files
  // Front first, then Back, then any other files, so staff never mix them up.
  const files = [...it.files].sort((a, b) => (SIDE_ORDER[a.side] ?? 2) - (SIDE_ORDER[b.side] ?? 2));
  return (
    <>
      <div className="files">
        {files.length ? files.map((f) => (
          <FileCard key={f.id} f={f}>
            {!f.superseded && <>
              {mode !== 'customer' && (f.url ? <a className="btn btn-sm" href={f.url} download>Download{f.side ? ` ${f.side}` : ''}</a> : <button className="btn-sm" onClick={() => downloadFile(f.name)}>Download{f.side ? ` ${f.side}` : ''}</button>)}
              {canReplace && <PickFile className="btn btn-sm" onFiles={(r) => orderArtwork('replace', o.id, idx, r, f.id)}>Replace</PickFile>}
            </>}
          </FileCard>
        )) : <div className="muted small">No design uploaded yet.</div>}
      </div>
      {canReplace && <PickFile className="btn btn-sm" style={{ marginTop: 8 }} multiple onFiles={(r) => orderArtwork('add', o.id, idx, r)}>+ Add file</PickFile>}
    </>
  );
}
