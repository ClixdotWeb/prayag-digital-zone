'use client';
// Help & tutorials: one full training video (14 chapters) in a custom player.
// - Progress bar split into chapters, prev/next chapter, ±10 s, captions (English or Malayalam), speed,
//   picture-in-picture, theatre mode, fullscreen and keyboard shortcuts.
// - Side panel: watched progress, autoplay next chapter, search, Chapters / Transcript tabs.
// - Page language: English or Malayalam (labels, chapter names, captions). The voice is English.
// Data: public/tutorials/chapters.json (built with the video). ?ch=<chapter id> opens a chapter.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TUTORIALS, tutorialSrc } from '@/lib/tutorials';
import { getRole } from '@/lib/roles';

const L = {
  en: {
    title: 'Tutorial', intro: (m) => `Learn every admin page in ${m} minutes. Watch it all, or jump straight to the topic you need.`,
    watched: (a, b) => `Watched ${a} of ${b}`, auto: 'Play the next topic automatically', on: 'On', off: 'Off',
    search: 'Search the tutorial', topics: 'Topics', transcript: 'Transcript', now: 'Now playing', forYou: 'For you',
    none: 'Nothing found.', missing: 'The tutorial video is not ready yet.', missing2: 'It will play here once the video file is added to the website.',
    keys: 'Keyboard shortcuts', voice: 'The voice is in English. Malayalam subtitles are on.',
  },
  ml: {
    title: 'ട്യൂട്ടോറിയൽ', intro: (m) => `എല്ലാ admin page-ഉം ${m} മിനിറ്റിൽ മനസ്സിലാക്കാം. മുഴുവൻ കാണാം, അല്ലെങ്കിൽ വേണ്ട വിഷയത്തിലേക്ക് നേരെ പോകാം.`,
    watched: (a, b) => `${b}-ൽ ${a} കണ്ടു`, auto: 'അടുത്ത വിഷയം തനിയെ play ചെയ്യുക', on: 'On', off: 'Off',
    search: 'ട്യൂട്ടോറിയലിൽ തിരയുക', topics: 'വിഷയങ്ങൾ', transcript: 'എഴുത്ത്', now: 'ഇപ്പോൾ കാണുന്നു', forYou: 'നിങ്ങൾക്ക്',
    none: 'ഒന്നും കണ്ടില്ല.', missing: 'Tutorial video ഇതുവരെ തയ്യാറായിട്ടില്ല.', missing2: 'Video file website-ൽ ചേർത്താൽ ഇവിടെ play ആകും.',
    keys: 'Keyboard shortcuts', voice: 'ശബ്ദം English-ൽ ആണ്. മലയാളം subtitles കാണാം.',
  },
};
const KEYS = [['Space / K', 'Play / pause'], ['← / →', 'Back / forward 5 s'], ['J / L', 'Back / forward 10 s'], ['P / N', 'Previous / next topic'],
  ['C', 'Subtitles on / off'], ['M', 'Mute'], ['T', 'Theatre mode'], ['F', 'Fullscreen'], ['?', 'Show these shortcuts']];
const SPEEDS = [0.75, 1, 1.25, 1.5];
const LS = { lang: 'prayag-tut-lang', watched: 'prayag-tut-watched', auto: 'prayag-tut-auto' };
const read = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const I = { // small inline icons (24×24, stroke)
  play: 'M7 4.5v15l12.5-7.5L7 4.5Z', pause: 'M7 4h3.5v16H7zM13.5 4H17v16h-3.5z', prev: 'M6 5v14M19 5 9 12l10 7V5Z', next: 'M18 5v14M5 5l10 7-10 7V5Z',
  back: 'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5', fwd: 'M21 12a9 9 0 1 1-3-6.7L21 8m0-5v5h-5', vol: 'M11 5 6 9H2v6h4l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18.5 5a9.5 9.5 0 0 1 0 14',
  mute: 'M11 5 6 9H2v6h4l5 4V5Zm11 4-6 6m0-6 6 6', cc: 'M3 5h18v14H3zM10 10.5a2.5 2.5 0 1 0 0 3M17 10.5a2.5 2.5 0 1 0 0 3', keys: 'M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10',
  pip: 'M3 5h18v14H3zM12 12h7v5h-7z', theatre: 'M2 7h20v10H2z', full: 'M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6', search: 'm21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z',
  check: 'm5 12 5 5 9-10',
};
const Ico = ({ n, fill }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={fill ? 0 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={I[n]} /></svg>
);

export default function Tutorials() {
  const role = getRole();
  const vid = useRef(null), wrap = useRef(null), listBox = useRef(null), lastCh = useRef(-1), seeking = useRef(false);
  const [data, setData] = useState(null);
  const [missing, setMissing] = useState(false);
  const [lang, setLang] = useState('en');
  const [watched, setWatched] = useState([]);
  const [auto, setAuto] = useState(true);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [cc, setCc] = useState(true);
  const [capLang, setCapLang] = useState('en');
  const [theatre, setTheatre] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [tab, setTab] = useState('topics');
  const [q, setQ] = useState('');
  const tx = L[lang];

  useEffect(() => { // saved preferences (browser only)
    const l = read(LS.lang, 'en'); setLang(l); setCapLang(l);
    setWatched(read(LS.watched, [])); setAuto(read(LS.auto, true));
  }, []);
  useEffect(() => {
    fetch(tutorialSrc('chapters.json')).then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setMissing(true));
  }, []);

  const chapters = useMemo(() => (data ? TUTORIALS.map((v) => ({ ...v, ...data.chapters.find((c) => c.id === v.id) })).filter((c) => c.start != null) : []), [data]);
  const duration = data?.duration || 0;
  const idx = chapters.length ? Math.max(0, chapters.findLastIndex((c) => t >= c.start - 0.05)) : -1;
  const cur = chapters[idx];
  const name = (c) => (lang === 'ml' ? c.ml : c.title);

  const seek = useCallback((s, play) => {
    const el = vid.current; if (!el) return;
    seeking.current = true;
    el.currentTime = Math.min(Math.max(0, s), (duration || el.duration || 0) - 0.1);
    setT(el.currentTime);
    if (play) el.play().catch(() => {});
  }, [duration]);
  const goCh = useCallback((i, play = true) => { const c = chapters[i]; if (c) seek(c.start + 0.05, play); }, [chapters, seek]);
  const toggle = useCallback(() => { const el = vid.current; if (!el) return; if (el.paused) el.play().catch(() => {}); else el.pause(); }, []);
  const fullscreen = useCallback(() => { if (document.fullscreenElement) document.exitFullscreen(); else wrap.current?.requestFullscreen?.(); }, []);

  // ?ch=<id> from a "Watch how this works" button
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('ch'); if (!id || !chapters.length) return;
    const i = chapters.findIndex((c) => c.id === id);
    if (i >= 0) { goCh(i, false); wrap.current?.scrollIntoView({ block: 'start' }); }
  }, [chapters, goCh]);

  const markWatched = useCallback((id) => setWatched((w) => { if (w.includes(id)) return w; const n = [...w, id]; save(LS.watched, n); return n; }), []);
  const onTime = () => {
    const el = vid.current; const now = el.currentTime; setT(now);
    if (!chapters.length) return;
    const i = Math.max(0, chapters.findLastIndex((c) => now >= c.start - 0.05));
    const c = chapters[i];
    if (!el.paused && now - c.start > c.length * 0.9) markWatched(c.id);
    if (i !== lastCh.current) {
      const prev = lastCh.current; lastCh.current = i;
      if (!seeking.current && prev >= 0 && i === prev + 1 && !el.paused) {
        markWatched(chapters[prev].id);
        if (!auto) { el.pause(); el.currentTime = c.start + 0.05; }
      }
    }
    seeking.current = false;
  };

  // keyboard shortcuts
  useEffect(() => {
    const key = (e) => {
      if ((e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')) || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = vid.current; if (!el) return;
      const k = e.key.toLowerCase();
      const act = {
        ' ': toggle, k: toggle, arrowleft: () => seek(el.currentTime - 5), arrowright: () => seek(el.currentTime + 5),
        j: () => seek(el.currentTime - 10), l: () => seek(el.currentTime + 10), n: () => goCh(idx + 1), p: () => goCh(Math.max(0, idx - 1)),
        c: () => setCc((v) => !v), m: () => { el.muted = !el.muted; setMuted(el.muted); }, t: () => setTheatre((v) => !v), f: fullscreen, '?': () => setShowKeys((v) => !v),
      }[k];
      if (act) { e.preventDefault(); act(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [toggle, seek, goCh, idx, fullscreen]);

  // caption for the current time
  const caption = !cc || !data ? '' : capLang === 'ml'
    ? data.transcript.find((r) => r.ml && t >= r.start && t <= r.end + 0.4)?.ml || ''
    : data.transcript.flatMap((r) => r.lines).find((l) => t >= l.a && t <= l.b)?.t || '';

  // transcript / topic search
  const needle = q.trim().toLowerCase();
  const rows = (data?.transcript || []).filter((r) => !needle || r.en.toLowerCase().includes(needle) || r.ml.toLowerCase().includes(needle));
  const topics = chapters.map((c, i) => ({ c, i })).filter(({ c }) => !needle || [c.title, c.ml, c.learn, c.learnMl].some((x) => x.toLowerCase().includes(needle))
    || data.transcript.some((r) => r.ch === c.id && (r.en.toLowerCase().includes(needle) || r.ml.toLowerCase().includes(needle))));
  const activeRow = (data?.transcript || []).findLast((r) => t >= r.start - 0.05);
  useEffect(() => { // keep the active line in view inside the side list (not the page)
    const box = listBox.current; const el = box?.querySelector('.on'); if (!box || !el) return;
    if (el.offsetTop < box.scrollTop || el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop - box.clientHeight / 3;
  }, [activeRow, idx, tab]);

  const minutes = Math.round(duration / 60) || 26;
  const setL = (l) => { setLang(l); setCapLang(l); save(LS.lang, l); };

  return <div className={`tut${theatre ? ' theatre' : ''}`} lang={lang === 'ml' ? 'ml' : 'en'}>
    <div className="tut-top">
      <p className="muted">{tx.intro(minutes)}</p>
      <div className="tut-lang" role="group" aria-label="Language">
        <button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setL('en')}>English</button>
        <button type="button" className={lang === 'ml' ? 'on' : ''} aria-pressed={lang === 'ml'} onClick={() => setL('ml')}>മലയാളം</button>
      </div>
    </div>

    <div className="tut-full">
      <div className="tut-stage">
        {missing ? <div className="tut-missing"><span><b>{tx.missing}</b><br />{tx.missing2}</span></div> : (
          <div className="tut-video" ref={wrap}>
            <video ref={vid} playsInline preload="metadata" poster={tutorialSrc('full.png')} onClick={toggle}
              onTimeUpdate={onTime} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setMissing(true)}>
              <source src={tutorialSrc('full.mp4')} type="video/mp4" />
            </video>
            {caption && <div className="tut-cap" aria-live="off"><span>{caption}</span></div>}
            {showKeys && <div className="tut-keys" role="dialog" aria-label={tx.keys}>
              <b>{tx.keys}</b>
              <dl>{KEYS.map(([k, d]) => <div key={k}><dt>{k}</dt><dd>{d}</dd></div>)}</dl>
              <button type="button" className="btn btn-sm" onClick={() => setShowKeys(false)}>OK</button>
            </div>}
            <div className="tut-ctrl">
              <div className="tut-bar" role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(t)} aria-valuetext={`${mmss(t)} of ${mmss(duration)}`} tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.stopPropagation(); if (e.key === 'ArrowLeft') seek(t - 5); if (e.key === 'ArrowRight') seek(t + 5); }}>
                {chapters.map((c, i) => {
                  const fill = Math.min(1, Math.max(0, (t - c.start) / c.length));
                  return <span key={c.id} className="tut-seg" style={{ flexGrow: c.length }} title={`${c.num}. ${name(c)}`}
                    onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(c.start + ((e.clientX - r.left) / r.width) * c.length); }}>
                    <i style={{ width: `${fill * 100}%` }} />{i === idx && <b style={{ left: `${fill * 100}%` }} />}
                  </span>;
                })}
              </div>
              <div className="tut-row">
                <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}><Ico n={playing ? 'pause' : 'play'} fill /></button>
                <button type="button" onClick={() => goCh(Math.max(0, idx - 1))} aria-label="Previous topic" title="Previous topic (P)"><Ico n="prev" /></button>
                <button type="button" onClick={() => goCh(idx + 1)} disabled={idx >= chapters.length - 1} aria-label="Next topic" title="Next topic (N)"><Ico n="next" /></button>
                <button type="button" onClick={() => seek(t - 10)} aria-label="Back 10 seconds" title="Back 10 s (J)"><Ico n="back" /></button>
                <button type="button" onClick={() => seek(t + 10)} aria-label="Forward 10 seconds" title="Forward 10 s (L)"><Ico n="fwd" /></button>
                <button type="button" onClick={() => { const el = vid.current; el.muted = !el.muted; setMuted(el.muted); }} aria-label={muted ? 'Unmute' : 'Mute'} title="Mute (M)"><Ico n={muted ? 'mute' : 'vol'} /></button>
                <span className="tut-time">{mmss(t)} / {mmss(duration)}{cur && <> · <b>{name(cur)}</b></>}</span>
                <span className="tut-sp" />
                <button type="button" className={cc ? 'on' : ''} onClick={() => setCc((v) => !v)} aria-pressed={cc} aria-label="Subtitles" title="Subtitles (C)"><Ico n="cc" /></button>
                <button type="button" className="tut-txt" onClick={() => setCapLang((v) => (v === 'en' ? 'ml' : 'en'))} aria-label={`Subtitle language: ${capLang === 'en' ? 'English' : 'Malayalam'}`} title="Subtitle language">{capLang === 'en' ? 'EN' : 'മ'}</button>
                <button type="button" className="tut-txt" onClick={() => { const r = SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length]; vid.current.playbackRate = r; setRate(r); }} aria-label={`Speed ${rate}×`} title="Speed">{rate}×</button>
                <button type="button" onClick={() => setShowKeys((v) => !v)} aria-label={tx.keys} title={`${tx.keys} (?)`}><Ico n="keys" /></button>
                <button type="button" onClick={() => (document.pictureInPictureElement ? document.exitPictureInPicture() : vid.current?.requestPictureInPicture?.())?.catch(() => {})} aria-label="Picture in picture" title="Picture in picture"><Ico n="pip" /></button>
                <button type="button" className={theatre ? 'on' : ''} onClick={() => setTheatre((v) => !v)} aria-pressed={theatre} aria-label="Theatre mode" title="Theatre mode (T)"><Ico n="theatre" /></button>
                <button type="button" onClick={fullscreen} aria-label="Fullscreen" title="Fullscreen (F)"><Ico n="full" /></button>
              </div>
            </div>
          </div>
        )}
        {capLang === 'ml' && cc && !missing && <p className="small muted">{tx.voice}</p>}
      </div>

      <aside className="tut-side" aria-label={tx.topics}>
        <div className="tut-side-h">
          <b>{tx.watched(watched.filter((id) => chapters.some((c) => c.id === id)).length, chapters.length || TUTORIALS.length)}</b>
          <div className="tut-prog"><i style={{ width: `${(watched.length / (chapters.length || TUTORIALS.length)) * 100}%` }} /></div>
          <label className="tut-auto">
            <span>{tx.auto}</span>
            <button type="button" role="switch" aria-checked={auto} className={`tut-sw${auto ? ' on' : ''}`} onClick={() => { setAuto(!auto); save(LS.auto, !auto); }}><i /></button>
            <em>{auto ? tx.on : tx.off}</em>
          </label>
          <div className="tut-search"><Ico n="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx.search} aria-label={tx.search} /></div>
          <div className="tut-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'topics'} className={tab === 'topics' ? 'on' : ''} onClick={() => setTab('topics')}>{tx.topics}</button>
            <button type="button" role="tab" aria-selected={tab === 'transcript'} className={tab === 'transcript' ? 'on' : ''} onClick={() => setTab('transcript')}>{tx.transcript}</button>
          </div>
        </div>
        <div className="tut-list" ref={listBox} role="tabpanel">
          {tab === 'topics' && (topics.length ? topics.map(({ c, i }) => (
            <button type="button" key={c.id} className={`tut-topic${i === idx ? ' on' : ''}`} onClick={() => goCh(i)} aria-current={i === idx || undefined}>
              <span className="tut-th">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={tutorialSrc(`thumb-${c.id}.jpg`)} alt="" loading="lazy" />
                {i === idx && <i style={{ width: `${Math.min(1, Math.max(0, (t - c.start) / c.length)) * 100}%` }} />}
              </span>
              <span className="tut-tb">
                <b>{c.num}. {name(c)}</b>
                <span className="small">{i === idx ? tx.now : mmss(c.length)}</span>
                <span className="tut-tags">
                  {watched.includes(c.id) && <span className="tut-done"><Ico n="check" /></span>}
                  {role !== 'owner' && c.for.includes(role) && <span className="tut-me">{tx.forYou}</span>}
                </span>
              </span>
            </button>
          )) : <p className="muted small tut-none">{data ? tx.none : ''}</p>)}
          {tab === 'transcript' && (rows.length ? rows.map((r) => (
            <button type="button" key={`${r.ch}-${r.start}`} className={`tut-line${r === activeRow ? ' on' : ''}`} onClick={() => seek(r.start, true)}>
              <span className="tut-lt">{mmss(r.start)}</span>
              <span>{lang === 'ml' && r.ml ? r.ml : r.en}</span>
            </button>
          )) : <p className="muted small tut-none">{data ? tx.none : ''}</p>)}
        </div>
      </aside>
    </div>
  </div>;
}
