import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

// Only used if the server did not send free/locked flags (old response shape)
const FALLBACK_FREE = 2;

const css = `
.cp { display:grid; grid-template-columns:minmax(240px,300px) minmax(0,1fr); gap:28px; align-items:start; }
.cp-list { list-style:none; margin:0; padding:0; border:1.5px solid var(--line); border-radius:14px; overflow:hidden; max-height:600px; overflow-y:auto; background:#fff; }
.cp-item { width:100%; display:flex; align-items:center; gap:12px; padding:14px 16px; background:#fff; border:0; border-bottom:1px solid var(--line); border-left:4px solid transparent; font:inherit; color:inherit; text-align:left; cursor:pointer; }
.cp-list li:last-child .cp-item { border-bottom:0; }
.cp-item:hover { background:#f6f8f6; }
.cp-item.on { background:#fff6f1; border-left-color:var(--orange); }
.cp-item:focus-visible { outline:3px solid rgba(240,72,0,.4); outline-offset:-3px; }
.cp-n { flex:none; width:26px; font-weight:600; color:var(--muted); font-variant-numeric:tabular-nums; }
.cp-t { flex:1; min-width:0; }
.cp-t b { display:block; font-weight:600; line-height:1.3; }
.cp-t small { color:var(--muted); }
.cp-free { flex:none; font-size:.75rem; font-weight:600; color:var(--orange); border:1.5px solid var(--orange); border-radius:999px; padding:2px 9px; }
.cp-lk { flex:none; color:#8a978f; display:inline-flex; }

.cp-main { position:sticky; top:16px; min-width:0; }
.cp-screen { position:relative; aspect-ratio:16/9; background:#111113; border-radius:14px; overflow:hidden; }
.cp-screen iframe, .cp-screen video { position:absolute; inset:0; width:100%; height:100%; border:0; background:#000; }
.cp-msg { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding:24px; text-align:center; color:#fff; }
.cp-msg h3 { font-family:'Bricolage Grotesque',sans-serif; font-size:1.3rem; margin:0; }
.cp-msg p { margin:0; color:#a9b6ae; max-width:36ch; line-height:1.5; }
.cp-buy { margin-top:6px; display:inline-flex; align-items:center; gap:8px; height:46px; padding:0 22px; border-radius:10px; background:var(--orange); color:#fff; font-weight:600; text-decoration:none; }
.cp-buy:hover { filter:brightness(1.1); color:#fff; }
.cp-buy:focus-visible { outline:3px solid #fff; outline-offset:3px; }

.cp-meta { padding-top:20px; }
.cp-kicker { display:flex; align-items:center; flex-wrap:wrap; gap:10px; margin:0 0 8px; color:var(--muted); font-size:.92rem; }
.cp-title { font-family:'Bricolage Grotesque',sans-serif; font-size:1.55rem; font-weight:700; letter-spacing:-.01em; line-height:1.25; margin:0 0 .6rem; }
.cp-sum { margin:0 0 1.25rem; line-height:1.65; max-width:70ch; }
.cp-muted { color:var(--muted); }
.cp-meta h4 { font-family:'Bricolage Grotesque',sans-serif; font-size:1.1rem; margin:0 0 .8rem; }
.cp-topics { list-style:none; margin:0 0 1.5rem; padding:0; display:grid; gap:10px; }
.cp-topics li { display:flex; gap:10px; line-height:1.5; }
.cp-topics svg { flex:none; margin-top:3px; color:var(--brand); }
.cp-nav { display:flex; gap:12px; flex-wrap:wrap; }
.cp-btn { height:44px; padding:0 18px; border-radius:10px; border:1.5px solid var(--line); background:#fff; font:inherit; font-weight:600; color:var(--ink); cursor:pointer; }
.cp-btn:hover:not(:disabled) { border-color:var(--ink); }
.cp-btn:disabled { opacity:.45; cursor:not-allowed; }
.cp-btn:focus-visible { outline:3px solid rgba(21,140,67,.4); outline-offset:2px; }

@media (max-width:900px) {
  .cp { grid-template-columns:1fr; }
  .cp-main { position:static; order:-1; }
  .cp-list { max-height:none; }
}
`;

const Check = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
);
const Lock = ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);

// A class can be a string, a [title, text] array, or an object
function normalize(item, i) {
    const o = typeof item === 'string' ? { title: item } : Array.isArray(item) ? { title: item[0] } : item || {};
    const free = typeof o.free === 'boolean' ? o.free : i < FALLBACK_FREE;
    return {
        index: i,
        title: o.title || o.name || o.topic || o.className || `Class ${i + 1}`,
        free,
        locked: typeof o.locked === 'boolean' ? o.locked : !free,
        duration: o.duration || '',
        summary: o.summary || '',
        topics: Array.isArray(o.topics) ? o.topics : [],
        videoUrl: o.videoUrl || '',
    };
}

// YouTube / Vimeo links become an embed. Anything else is played as a direct video file (mp4, webm).
function getEmbed(url) {
    try {
        const u = new URL(url);
        const host = u.hostname.replace(/^www\./, '');
        if (host === 'youtu.be') {
            return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?rel=0` };
        }
        if (host === 'youtube.com' || host === 'm.youtube.com') {
            const parts = u.pathname.split('/').filter(Boolean);
            const id = u.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : '');
            if (id) return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}?rel=0` };
        }
        if (host === 'vimeo.com' || host === 'player.vimeo.com') {
            const id = u.pathname.split('/').filter(Boolean).pop();
            if (/^\d+$/.test(id)) return { type: 'iframe', src: `https://player.vimeo.com/video/${id}` };
        }
    } catch (e) {
        /* not a valid URL, fall through */
    }
    return { type: 'video', src: url };
}

export default function ClassPlayer({ classes, contactTo = '/contact', contactState }) {
    const list = useMemo(() => classes.map(normalize), [classes]);
    const [sel, setSel] = useState(0);
    const mainRef = useRef(null);

    if (!list.length) return null;
    const cur = list[Math.min(sel, list.length - 1)];
    const prev = list[cur.index - 1];
    const next = list[cur.index + 1];
    const freeCount = list.filter((c) => c.free).length;
    const embed = !cur.locked && cur.videoUrl ? getEmbed(cur.videoUrl) : null;

    const choose = (i) => {
        setSel(i);
        // on phones the player sits above the list, so bring it into view
        if (window.matchMedia('(max-width: 900px)').matches) {
            mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div className="cp">
            <style>{css}</style>

            <ol className="cp-list">
                {list.map((c) => (
                    <li key={c.index}>
                        <button
                            type="button"
                            className={`cp-item${c.index === cur.index ? ' on' : ''}`}
                            onClick={() => choose(c.index)}
                            aria-current={c.index === cur.index ? 'true' : undefined}
                        >
                            <span className="cp-n">{c.index + 1}</span>
                            <span className="cp-t">
                                <b>{c.title}</b>
                                {c.duration && <small>{c.duration}</small>}
                            </span>
                            {c.free ? (
                                <span className="cp-free">Free</span>
                            ) : (
                                <span className="cp-lk" aria-label="Locked"><Lock /></span>
                            )}
                        </button>
                    </li>
                ))}
            </ol>

            {/* Right on desktop: video, description, what this class teaches */}
            <div className="cp-main" ref={mainRef}>
                <div className="cp-screen">
                    {cur.locked ? (
                        <div className="cp-msg">
                            <Lock size={34} />
                            <h3>This class is part of the full course</h3>
                            <p>Watch the first {freeCount} {freeCount === 1 ? 'class' : 'classes'} free, then unlock the rest.</p>
                            <Link to={contactTo} state={contactState} className="cp-buy">Buy now</Link>
                        </div>
                    ) : !embed ? (
                        <div className="cp-msg">
                            <h3>Video coming soon</h3>
                            <p>This class video is being prepared.</p>
                        </div>
                    ) : embed.type === 'iframe' ? (
                        <iframe
                            key={embed.src}
                            src={embed.src}
                            title={cur.title}
                            loading="lazy"
                            allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
                            allowFullScreen
                            referrerPolicy="strict-origin-when-cross-origin"
                        />
                    ) : (
                        <video key={embed.src} src={embed.src} controls controlsList="nodownload" playsInline preload="metadata" />
                    )}
                </div>

                <div className="cp-meta">
                    <p className="cp-kicker">
                        <span>Class {cur.index + 1} of {list.length}</span>
                        {cur.duration && <span>{cur.duration}</span>}
                        {cur.free && <span className="cp-free">Free</span>}
                    </p>
                    <h3 className="cp-title">{cur.title}</h3>
                    {cur.summary ? (
                        <p className="cp-sum">{cur.summary}</p>
                    ) : (
                        <p className="cp-sum cp-muted">The description for this class is coming soon.</p>
                    )}

                    {cur.topics.length > 0 && (
                        <>
                            <h4>What you'll learn in this class</h4>
                            <ul className="cp-topics">
                                {cur.topics.map((t) => <li key={t}><Check /><span>{t}</span></li>)}
                            </ul>
                        </>
                    )}

                    <div className="cp-nav">
                        <button type="button" className="cp-btn" disabled={!prev} onClick={() => choose(prev.index)}>
                            Previous
                        </button>
                        <button type="button" className="cp-btn" disabled={!next} onClick={() => choose(next.index)}>
                            {next && next.locked ? 'Next class (locked)' : 'Next class'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Left on desktop: the class list */}

        </div>
    );
}