'use client';
import Link from 'next/link';
import { use } from 'react';
import { useApp } from '@/context/StoreProvider';
import { CATEGORIES, DESIGN_HELP_ON } from '@/lib/data';
import { calc, choiceOff, inr, isChoice, MAX_FILE_MB, missingSides, needsQuote, normQty, numVal, priced, product, qtyOptions, quoteReason, readyText, round2, SIDE_LABEL, sideMode, visible } from '@/lib/core';
import { addCfgFiles, addSlotFiles, addToCart, buyNow, initCfg, pickOption, removeCfgFile, removeSideFile, removeSlotFile, requestQuote, setCfg, setDim, setField, setSideFile, toggleWish } from '@/lib/actions';
import { HeartIcon, Photo } from '@/components/ui/Icon';
import { Drop, FileCard, SideBox } from '@/components/ui/Files';
import NotFoundCard from '@/components/shop/NotFound';

const UploadIcon = () => <span className="up-ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5M12 3v12" /></svg></span>;

function Price({ p, cfg, S }) {
  // Quote-only product, or options that need staff to check them (custom size, very high page count…) → no price, no Add to cart.
  if (needsQuote(p, cfg.sel, cfg.fields, cfg.slots)) {
    const reason = priced(p) ? quoteReason(p, cfg.sel, cfg.fields, cfg.slots) : null;
    return (
      <div className="ps-price ps-quote" id="pricebox">
        <div className="ps-total"><span>Price</span><b className="price-q">On request</b></div>
        <p className="muted small">{reason || 'This service is priced on request. Send your options and we will reply with a quote, usually within a working day.'}</p>
        <div className="ps-btns"><button className="btn-primary" onClick={() => requestQuote(p)}>{reason ? 'Request a quote' : 'Get a quote'}</button></div>
      </div>
    );
  }
  const typed = Math.max(0, parseInt(cfg.qty, 10) || 0);
  if (typed < p.minQty) return (
    <div className="ps-price" id="pricebox">
      <p className="price-wait">Choose your options and quantity to see your price.</p>
      <div className="ps-btns"><button className="btn-primary" disabled>Add to cart</button><button disabled>Buy now</button></div>
      {p.bulkQuote && <BulkQuote p={p} />}
    </div>
  );
  const qty = normQty(p, typed);
  const pr = calc(p, cfg.sel, qty, cfg.custom, cfg.fields);
  const gst = round2((pr.total * S.settings.gstPct) / 100);
  const missing = missingSides(p, cfg.sel, cfg.files);
  return (
    <div className="ps-price" id="pricebox">
      <div className="ps-total"><span>Your price</span><b className="price-big">{inr(pr.total)}</b></div>
      <p className="muted small">{qty.toLocaleString('en-IN')} pcs · {inr(pr.per)} per piece{pr.flat > 0 ? ` · includes ${inr(pr.flat)} setup` : ''} · + {inr(gst)} GST at checkout</p>
      {missing.length > 0 && <p className="small ps-warn">Upload the {missing.map((x) => SIDE_LABEL[x].toLowerCase()).join(' and ')} design to order.</p>}
      <div className="ps-btns"><button className="btn-primary" onClick={addToCart} disabled={missing.length > 0}>Add to cart</button><button onClick={buyNow} disabled={missing.length > 0}>Buy now</button></div>
      {p.bulkQuote && <BulkQuote p={p} />}
    </div>
  );
}
/** "Request bulk quote" for large orders (events, conferences): opens the quote form with the chosen options. */
function BulkQuote({ p }) {
  return (
    <div className="ps-bulk">
      <button type="button" onClick={() => requestQuote(p)}>{p.bulkQuote}</button>
      {p.bulkQuoteHint && <span className="muted small">{p.bulkQuoteHint}</span>}
    </div>
  );
}

/** One option group: choice chips, or a text / number / size / upload field. */
function Field({ p, g, cfg }) {
  if (isChoice(g)) {
    // A fixed option (e.g. stickers: always an A3 sheet) is shown as a label, not something to pick.
    if (g.fixed) return (
      <div className="ps-opt">
        <div className="ps-lbl">{g.label}</div>
        <div><b>{g.choices[0].label}</b>{g.hint && <span className="muted small"> · {g.hint}</span>}</div>
      </div>
    );
    // A long list of sizes (e.g. envelopes) shows as a dropdown instead of chips.
    if (g.select) return (
      <label className="ps-opt ps-field"><span className="ps-lbl">{g.label}</span>
        <select value={cfg.sel[g.key] ?? 0} onChange={(e) => pickOption(p, g.key, +e.target.value)} style={{ maxWidth: 360 }}>
          {g.choices.map((c, i) => <option key={c.label} value={i}>{c.label}</option>)}
        </select>
        {g.hint && <span className="muted small">{g.hint}</span>}
      </label>
    );
    const isCustom = !g.multi && g.choices[cfg.sel[g.key]]?.custom;
    return (
      <div className="ps-opt">
        <div className="ps-lbl">{g.label}{g.multi && <span className="muted"> · optional</span>}</div>
        {g.hint && <div className="muted small" style={{ marginBottom: 6 }}>{g.hint}</div>}
        <div className="chips">{g.choices.map((c, i) => {
          const on = g.multi ? (cfg.sel[g.key] || []).includes(i) : cfg.sel[g.key] === i;
          const off = choiceOff(c, cfg.sel);
          return <button key={c.label} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} disabled={off} title={off ? 'Not available with this paper thickness' : undefined} onClick={() => pickOption(p, g.key, i)}>{c.label}</button>;
        })}</div>
        {isCustom && <div className="row" style={{ marginTop: 8 }}>
          <label className="field" style={{ flex: 1 }}>Width (mm)<input type="number" min="50" max="1500" value={cfg.custom.w} onChange={(e) => setCfg('w', e.target.value)} /></label>
          <label className="field" style={{ flex: 1 }}>Height (mm)<input type="number" min="50" max="1500" value={cfg.custom.h} onChange={(e) => setCfg('h', e.target.value)} /></label></div>}
      </div>
    );
  }
  const v = cfg.fields[g.key];
  if (g.type === 'text') return (
    <label className="ps-opt ps-field"><span className="ps-lbl">{g.label}{g.optional && <span className="muted"> · optional</span>}</span>
      {g.multiline ? <textarea rows="3" value={v || ''} placeholder={g.placeholder} onChange={(e) => setField(g.key, e.target.value)} />
        : <input value={v || ''} placeholder={g.placeholder} onChange={(e) => setField(g.key, e.target.value)} />}
    </label>
  );
  if (g.type === 'number' && g.picks) {
    // Number input with quick-pick buttons; rounds up to a multiple (booklet pages: 4) and warns above a limit.
    const typed = parseInt(v, 10), n = numVal(g, cfg.fields), m = g.multipleOf;
    return (
      <div className="ps-opt"><div className="ps-lbl">{g.label}{m ? <span className="muted"> · multiples of {m}</span> : null}</div>
        <div className="row ps-numpick">
          <input type="number" inputMode="numeric" min={g.min || 1} step={m || 1} value={v ?? ''} aria-label={g.label} onChange={(e) => setField(g.key, e.target.value)} />
          <div className="chips">{g.picks.map((q) => <button key={q} type="button" className={`chip ${typed === q ? 'on' : ''}`} aria-pressed={typed === q} onClick={() => setField(g.key, q)}>{q}</button>)}</div>
        </div>
        {typed > 0 && typed < (g.min || 0) && <p className="small ps-warn">The minimum is {g.min} pages, so we&apos;ll make it {n}.</p>}
        {typed >= (g.min || 0) && m && typed % m !== 0 && <p className="small ps-warn">Booklets need pages in multiples of {m}. We&apos;ll make it {n} ({n - typed} blank page{n - typed === 1 ? '' : 's'}), or <Link href="/page/contact">contact us</Link>.</p>}
        {g.quoteAbove && n > g.quoteAbove && <p className="small ps-warn">{g.quoteNote}</p>}
      </div>
    );
  }
  if (g.type === 'number') return (
    <label className="ps-opt ps-field"><span className="ps-lbl">{g.label}</span>
      <input type="number" inputMode="numeric" min={g.min || 1} value={v || ''} placeholder={g.placeholder} onChange={(e) => setField(g.key, e.target.value)} style={{ maxWidth: 220 }} />
    </label>
  );
  if (g.type === 'dims' && g.units) {
    const unit = v?.unit || g.unit;
    return (
      <div className="ps-opt"><div className="ps-lbl">{g.label}</div>
        <div className="chips" style={{ marginBottom: 8 }}>{g.units.map((u) => <button key={u} type="button" className={`chip ${unit === u ? 'on' : ''}`} aria-pressed={unit === u} onClick={() => setDim(g.key, 'unit', u)}>{u === 'in' ? 'inches' : u}</button>)}</div>
        <div className="row ps-dims">
          <label className="field">Width<input type="number" inputMode="decimal" min="0" step="any" value={v?.w || ''} onChange={(e) => setDim(g.key, 'w', e.target.value)} /></label>
          <span aria-hidden="true">×</span>
          <label className="field">Height<input type="number" inputMode="decimal" min="0" step="any" value={v?.h || ''} onChange={(e) => setDim(g.key, 'h', e.target.value)} /></label>
        </div>
        {g.hint && <p className="small ps-warn">{g.hint}</p>}
      </div>
    );
  }
  if (g.type === 'dims') return (
    <div className="ps-opt"><div className="ps-lbl">{g.label} <span className="muted">· in {g.unit}</span></div>
      <div className="row ps-dims">
        <label className="field">Width<input type="number" inputMode="decimal" min="0" step="any" value={v?.w || ''} onChange={(e) => setDim(g.key, 'w', e.target.value)} /></label>
        <span aria-hidden="true">×</span>
        <label className="field">Height<input type="number" inputMode="decimal" min="0" step="any" value={v?.h || ''} onChange={(e) => setDim(g.key, 'h', e.target.value)} /></label>
      </div>
    </div>
  );
  if (g.type === 'upload') {
    const files = cfg.slots[g.key] || [];
    return (
      <div className="ps-opt"><div className="ps-lbl">{g.label}{g.hint && <span className="muted"> · {g.hint}</span>}</div>
        {g.note && <p className="muted small" style={{ margin: '0 0 8px' }}>{g.note}</p>}
        <Drop className="drop up-simple" allow={g.allow} accept={g.allow.map((x) => '.' + x).join(',')} onFiles={(r) => addSlotFiles(g.key, r)}>
          <UploadIcon />
          <span className="up-txt"><b>Drop file or browse</b><small>{g.allow.map((x) => x.toUpperCase()).join(', ')} · up to {MAX_FILE_MB} MB</small></span>
          <span className="up-btn">Upload</span>
        </Drop>
        {files.length > 0 && <div className="files">{files.map((f) => <FileCard key={f.id} f={f} onRemove={() => removeSlotFile(g.key, f.id)} />)}</div>}
      </div>
    );
  }
  return null;
}

export default function ProductPage({ params }) {
  const { id } = use(params);
  const { S } = useApp();
  const p = product(id);
  if (!p || p.active === false) return <NotFoundCard />;
  const cfg = initCfg(p);
  const wished = S.wishlist.includes(id);
  const quoteOnly = !priced(p);
  const sided = sideMode(p, cfg.sel); // 'single' | 'double' | null
  return (
    <div className="page dr-pd ps"><div className="crumbs"><Link href="/">Home</Link> / <Link href={`/products?cat=${p.cat}`}>{CATEGORIES.find((c) => c.id === p.cat).name}</Link> / {p.name}</div>
      <div className="ps-grid">
        {/* Left: photo + about */}
        <div className="ps-left">
          <div className="pd-art photo ps-photo">
            <Photo id={p.id} alt={p.name} />
            <button type="button" className={`wish-btn ${wished ? 'on' : ''}`} onClick={() => toggleWish(p.id)} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wished}><HeartIcon filled={wished} size={22} /></button>
          </div>
          <h1>{p.name}</h1>
          <p className="ps-desc">{p.desc}</p>
          <ul className="ps-specs">{p.specs.map((s) => <li key={s}>{s}</li>)}</ul>
          {quoteOnly
            ? <p className="muted small">Price and delivery time are confirmed in your quote.</p>
            : <p className="muted small">{p.readyDays ? `${readyText(p)} after design approval` : p.days ? `${readyText(p)} after design approval` : 'Delivery time confirmed after your order'} · Minimum {p.minQty.toLocaleString('en-IN')} {p.minQty === 1 ? 'piece' : 'pcs'}</p>}
          <div className="ps-links">
            <Link href={`/quote?product=${encodeURIComponent(p.id)}`}>Get a bulk quote</Link>
            <Link href="/samples">Paper samples</Link>
          </div>
        </div>

        {/* Right: one simple card — options → quantity → design → price (or quote) */}
        <div className="ps-card">
          <h2>Choose your options</h2>
          {p.options.filter((g) => visible(g, cfg.sel) && !(sided && g.key === 'notes')).map((g) => <Field key={g.key} p={p} g={g} cfg={cfg} />)}
          <div className="ps-opt">
            <div className="ps-lbl">{quoteOnly ? 'Quantity / copies' : 'Quantity'}</div>
            {p.qtyPicks && !p.qtyFixed && (!quoteOnly || p.maxQty) ? (
              // Typed quantity with quick picks (certificates, booklets); booklets round up to even numbers (A5 prints 2 per sheet).
              <>
                <div className="row ps-numpick">
                  <input type="number" inputMode="numeric" min={p.minQty} max={p.maxQty} step={p.qtyStep} placeholder={`Min ${p.minQty}`} aria-label="Quantity" value={cfg.qty} onChange={(e) => setCfg('qty', e.target.value)} />
                  <div className="chips">{qtyOptions(p).map((q) => <button key={q} type="button" className={`chip ${+cfg.qty === q ? 'on' : ''}`} aria-pressed={+cfg.qty === q} onClick={() => setCfg('qty', q)}>{q}</button>)}</div>
                </div>
                {parseInt(cfg.qty, 10) > 0 && normQty(p, cfg.qty) !== parseInt(cfg.qty, 10) && (
                  <p className="small ps-warn">{parseInt(cfg.qty, 10) < p.minQty ? `The minimum is ${p.minQty}` : p.maxQty && parseInt(cfg.qty, 10) > p.maxQty ? `The maximum online is ${p.maxQty} (ask for a quote for more)` : `Quantities are in steps of ${p.qtyStep}${p.qtyStepWhy ? ` (${p.qtyStepWhy})` : ''}`}, so we&apos;ll make it {normQty(p, cfg.qty)}.</p>)}
              </>
            ) : quoteOnly
              ? <input className="ps-qty" type="number" inputMode="numeric" min="1" placeholder="How many?" aria-label="Quantity" value={cfg.qty} onChange={(e) => setCfg('qty', e.target.value)} />
              : <div className="chips">{qtyOptions(p).map((q) => (
                <button key={q} className={`chip ${+cfg.qty === q ? 'on' : ''}`} aria-pressed={+cfg.qty === q} onClick={() => setCfg('qty', q)}>{q.toLocaleString('en-IN')}</button>
              ))}</div>}
            {!quoteOnly && <p className="muted small ps-note">Need a different quantity? <Link href={`/quote?product=${encodeURIComponent(p.id)}`}>Ask for a quote</Link></p>}
          </div>
          {sided ? (
            // Double-sided products: separate Front / Back boxes (Back only for Double side; both required to order).
            <div className="ps-opt">
              <div className="ps-lbl">Your design <span className="muted">· {sided === 'double' ? 'front and back' : 'front'}{quoteOnly ? ', optional for a quote' : ''}</span></div>
              <div className={`side-boxes ${sided}`}>
                {(sided === 'double' ? ['front', 'back'] : ['front']).map((side) => (
                  <SideBox key={side} side={side} required={!quoteOnly} file={cfg.files.find((f) => f.side === side)}
                    onFile={(rec) => setSideFile(side, rec)} onRemove={() => removeSideFile(side)} />
                ))}
              </div>
              {p.options.filter((g) => g.key === 'notes' && visible(g, cfg.sel)).map((g) => <Field key={g.key} p={p} g={g} cfg={cfg} />)}
            </div>
          ) : (
          <div className="ps-opt">
            <div className="ps-lbl">{quoteOnly ? 'Your file / artwork' : 'Your design'} <span className="muted">· you can also upload later</span></div>
            <Drop className="drop up-simple" onFiles={addCfgFiles} accept=".pdf,.ai,.psd,.cdr,.svg,.png,.jpg,.jpeg,.tif,.tiff">
              <UploadIcon />
              <span className="up-txt"><b>Drop files or browse</b><small>PDF, AI, PSD, CDR, PNG, JPG · up to {MAX_FILE_MB} MB</small></span>
              <span className="up-btn">Upload</span>
            </Drop>
            {cfg.files.length > 0 && <div className="files" id="cfgFiles">{cfg.files.map((f) => <FileCard key={f.id} f={f} onRemove={() => removeCfgFile(f.id)} />)}</div>}
          </div>
          )}
          {DESIGN_HELP_ON.includes(p.id) && <p className="ps-design-help">Don&apos;t have a design? <Link href="/design-services">We&apos;ll design it for you.</Link></p>}
          <Price p={p} cfg={cfg} S={S} />
        </div>
      </div>
    </div>
  );
}
