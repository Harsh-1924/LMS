import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import NavBar from '../screens/NavBar';
import Footer from '../component/Footer';

// Change these if your routes differ
const INSTRUCTOR_URL = `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/lms/instructor`; // POST /lms/instructor/:id
const CONTACT_ROUTE = '/contact';

/* Motion: only transform and opacity are animated. MotionConfig below respects prefers-reduced-motion. */
const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };

const rise = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
};
// A section fades in and staggers the items inside it
const group = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE, staggerChildren: 0.04, delayChildren: 0.05 } },
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700&display=swap');

.ins { --bg:#F8F9FA; --surface:#FFFFFF; --line:#E4E4E7; --hover:#F4F4F5; --ink:#18181B; --muted:#71717A; --accent:#2563EB; --accent-dark:#1D4ED8; --ok:#10B981; --warn:#F59E0B; --ease:cubic-bezier(.22,1,.36,1);
  min-height:100vh; background:var(--bg); }
.ins *, .ins *::before, .ins *::after { box-sizing:border-box; }

/* Fonts apply to the page content only, so the site NavBar and Footer keep their own */
.ins-page { font-family:'DM Sans',system-ui,sans-serif; color:var(--ink); line-height:1.6; }
.ins-page h1, .ins-page h2, .ins-page h3 { font-family:'Plus Jakarta Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.ins-page .mono { font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace; font-variant-numeric:tabular-nums; }
.ins-page a:focus-visible, .ins-page button:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
.ins-wrap { max-width:95%; margin:0 auto; padding:32px 24px 88px; }

.ins-tap { display:inline-flex; }
.ins-tap.block { display:flex; width:100%; }

/* Back */
.ins-back { display:inline-flex; align-items:center; gap:8px; border:0; background:transparent; padding:8px 12px 8px 8px; margin:0 0 16px -8px; font:inherit; font-size:.9375rem; font-weight:500; color:var(--muted); cursor:pointer; border-radius:8px; transition:color .15s var(--ease), background-color .15s var(--ease); }
.ins-back:hover { color:var(--ink); background:var(--hover); }

/* Profile header */
.ins-head { background:var(--surface); border:1px solid var(--line); border-radius:16px; padding:32px; }
.ins-top { display:grid; grid-template-columns:112px 1fr; gap:28px; align-items:center; }
.ins-photo { width:112px; height:112px; border-radius:50%; object-fit:cover; background:var(--hover); border:1px solid var(--line); display:block; }
.ins-initials { width:112px; height:112px; border-radius:50%; background:var(--hover); border:1px solid var(--line); display:flex; align-items:center; justify-content:center; font-family:'Plus Jakarta Sans',system-ui,sans-serif; font-size:2.25rem; font-weight:700; color:var(--accent); }
.ins-eyebrow { display:inline-block; font-size:.75rem; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--accent); }
.ins-name { font-size:clamp(1.9rem,3.6vw,2.6rem); font-weight:700; line-height:1.1; margin:6px 0 8px; }
.ins-role { color:var(--muted); font-size:1.0625rem; margin:0 0 18px; max-width:60ch; }
.ins-links { display:flex; flex-wrap:wrap; gap:10px; }
.ins-link { display:inline-flex; align-items:center; gap:8px; height:38px; padding:0 14px; border-radius:10px; border:1px solid var(--line); background:var(--surface); color:var(--ink); font-size:.875rem; font-weight:500; text-decoration:none; transition:background-color .15s var(--ease), border-color .15s var(--ease); }
.ins-link:hover { background:var(--hover); border-color:#D4D4D8; }

.ins-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); margin-top:28px; padding-top:24px; border-top:1px solid var(--line); }
.ins-stat { padding-right:24px; }
.ins-stat + .ins-stat { padding-left:24px; border-left:1px solid var(--line); }
.ins-stat-v { font-size:1.5rem; font-weight:500; line-height:1.2; }
.ins-stat p { margin:4px 0 0; color:var(--muted); font-size:.8125rem; }

/* Body */
.ins-body { display:grid; grid-template-columns:minmax(0,1fr) 320px; gap:24px; margin-top:24px; align-items:start; }
.ins-panel { background:var(--surface); border:1px solid var(--line); border-radius:16px; padding:0 32px; }
.ins-sec { padding:32px 0; border-bottom:1px solid var(--line); }
.ins-sec:last-child { border-bottom:0; }
.ins-h2 { font-size:1.25rem; font-weight:600; margin:0 0 20px; }
.ins-bio { margin:0; line-height:1.75; max-width:48rem; white-space:pre-line; }

.ins-chips { display:flex; flex-wrap:wrap; gap:8px; }
.ins-chip { padding:6px 14px; border-radius:999px; background:var(--hover); border:1px solid var(--line); font-size:.9rem; }

.ins-video { position:relative; aspect-ratio:16/9; background:#18181B; border-radius:12px; overflow:hidden; border:1px solid var(--line); }
.ins-video iframe, .ins-video video { position:absolute; inset:0; width:100%; height:100%; border:0; background:#000; }

/* Timeline */
.ins-tl { list-style:none; margin:0 0 0 5px; padding:0; border-left:1px solid var(--line); }
.ins-tl li { position:relative; padding:0 0 28px 28px; }
.ins-tl li:last-child { padding-bottom:0; }
.ins-tl li::before { content:''; position:absolute; left:-5px; top:7px; width:9px; height:9px; border-radius:50%; background:var(--surface); border:2px solid var(--accent); }
.ins-tl b { display:block; font-weight:600; font-size:1.0625rem; }
.ins-tl span { display:block; color:var(--muted); font-size:.9rem; margin:2px 0 6px; }
.ins-tl p { margin:0; line-height:1.65; max-width:48rem; }

/* Testimonials */
.ins-quotes { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
.ins-quote { background:var(--bg); border:1px solid var(--line); border-radius:12px; padding:20px; margin:0; }
.ins-quote p { margin:0 0 14px; line-height:1.65; }
.ins-quote footer { font-weight:600; font-size:.9rem; }
.ins-quote footer small { display:block; color:var(--muted); font-weight:400; }

/* Courses */
.ins-courses { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
.ins-courses > * { display:flex; }
.ins-course { display:block; flex:1; border:1px solid var(--line); border-radius:12px; padding:20px; text-decoration:none; color:inherit; background:var(--surface); transition:border-color .15s var(--ease), background-color .15s var(--ease); }
.ins-course:hover { background:var(--hover); border-color:#D4D4D8; }
.ins-course em { font-style:normal; font-size:.75rem; font-weight:500; color:var(--accent); }
.ins-course h3 { font-size:1.125rem; font-weight:600; margin:6px 0 6px; }
.ins-course p { margin:0; color:var(--muted); font-size:.9rem; line-height:1.55; }

/* Doubt card */
.ins-side { position:sticky; top:88px; }
.ins-card { background:var(--surface); border:1px solid var(--line); border-radius:16px; padding:24px; }
.ins-card h3 { font-size:1.125rem; font-weight:600; margin:0 0 6px; }
.ins-card p { margin:0 0 18px; color:var(--muted); line-height:1.55; font-size:.9375rem; }
.ins-badge { display:inline-flex; align-items:center; gap:8px; margin-bottom:14px; font-size:.8125rem; font-weight:500; color:#047857; }
.ins-badge::before { content:''; width:8px; height:8px; border-radius:50%; background:var(--ok); }
.ins-cta { display:inline-flex; align-items:center; justify-content:center; gap:8px; width:100%; height:48px; border:0; border-radius:10px; background:var(--accent); color:#fff; font:inherit; font-weight:600; font-size:.9375rem; text-decoration:none; cursor:pointer; transition:background-color .15s var(--ease); }
.ins-cta:hover { background:var(--accent-dark); color:#fff; }
.ins-lock { position:relative; }
.ins-cta.locked { border:1px solid var(--line); background:var(--hover); color:var(--muted); cursor:not-allowed; }
.ins-cta.locked:hover { background:var(--hover); color:var(--muted); }
.ins-tip { position:absolute; left:50%; bottom:calc(100% + 10px); transform:translate(-50%,6px); width:max-content; max-width:260px; padding:9px 14px; border-radius:10px; background:#18181B; color:#fff; font-size:.8125rem; line-height:1.4; text-align:center; opacity:0; visibility:hidden; pointer-events:none; transition:opacity .2s var(--ease), transform .2s var(--ease), visibility .2s; z-index:5; }
.ins-tip::after { content:''; position:absolute; top:100%; left:50%; margin-left:-6px; border:6px solid transparent; border-top-color:#18181B; }
.ins-lock:hover .ins-tip, .ins-lock:focus-within .ins-tip, .ins-lock.show .ins-tip { opacity:1; visibility:visible; transform:translate(-50%,0); }
.ins-card .ins-note { margin:14px 0 0; font-size:.8125rem; text-align:center; }
.ins-note a { color:var(--accent); font-weight:600; text-decoration:none; }
.ins-note a:hover { text-decoration:underline; }

/* States */
.ins-state { max-width:520px; margin:0 auto; text-align:center; padding:96px 24px; color:var(--muted); }
.ins-state h1 { color:var(--ink); font-size:1.75rem; font-weight:700; margin:0 0 .5rem; }
.ins-btn { display:inline-block; margin-top:1.25rem; height:46px; line-height:46px; padding:0 22px; border:0; border-radius:10px; font:inherit; font-weight:600; color:#fff; cursor:pointer; text-decoration:none; background:var(--accent); transition:background-color .15s var(--ease); }
.ins-btn:hover { background:var(--accent-dark); color:#fff; }
.ins-skel { height:20px; border-radius:6px; margin-bottom:14px; background:#E4E4E7; animation:ins-pulse 1.6s var(--ease) infinite; }
.ins-skel.w40 { width:40%; height:36px; margin-top:40px; }
.ins-skel.w90 { width:90%; }
.ins-skel.w75 { width:75%; }
@keyframes ins-pulse { 50% { opacity:.45; } }

@media (max-width:900px) {
  .ins-body { grid-template-columns:1fr; }
  .ins-side { position:static; }
}
@media (max-width:720px) {
  .ins-head { padding:24px; }
  .ins-panel { padding:0 20px; }
  .ins-top { grid-template-columns:1fr; gap:20px; }
  .ins-photo, .ins-initials { width:88px; height:88px; font-size:1.75rem; }
  .ins-stats { grid-template-columns:1fr 1fr; row-gap:20px; }
  .ins-stat + .ins-stat { border-left:0; padding-left:0; }
  .ins-stat:nth-child(even) { padding-left:24px; border-left:1px solid var(--line); }
  .ins-quotes, .ins-courses { grid-template-columns:1fr; }
}
@media (prefers-reduced-motion: reduce) { .ins * { animation:none !important; transition:none !important; } }
`;

const Arrow = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
);
const Ext = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>
);
const Lock = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);

const initialsOf = (name = '') =>
    name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

// YouTube / Vimeo become an embed, anything else plays as a direct video file
function getEmbed(url) {
    try {
        const u = new URL(url);
        const host = u.hostname.replace(/^www\./, '');
        if (host === 'youtu.be') return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?rel=0` };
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

// Small press feedback wrapper for links and buttons
function Tap({ children, block = false }) {
    return (
        <motion.span className={`ins-tap${block ? ' block' : ''}`} whileTap={{ scale: 0.98 }} transition={SPRING}>
            {children}
        </motion.span>
    );
}

// A content section: fades in when scrolled to, and staggers the items inside it
function Section({ title, children }) {
    return (
        <motion.section className="ins-sec" variants={group} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-48px' }}>
            <motion.h2 className="ins-h2" variants={rise}>{title}</motion.h2>
            {children}
        </motion.section>
    );
}

export default function Instructor() {
    const { instructorid } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [hasAccess, setHasAccess] = useState(false);
    const [tipOpen, setTipOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('authToken');
            const url = instructorid ? `${INSTRUCTOR_URL}/${instructorid}` : INSTRUCTOR_URL;
            const response = await fetch(url, { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {} });
            if (response.status === 404) { setData(null); setHasAccess(false); return; }
            if (!response.ok) throw new Error('Request failed');
            const json = await response.json();
            setData(json.instructor || null);
            setHasAccess(!!json.hasAccess);
        } catch (err) {
            setError("We couldn't load this instructor. Check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }, [instructorid]);

    useEffect(() => { load(); }, [load]);

    const wrap = (children) => (
        <MotionConfig reducedMotion="user">
            <div className="ins"><style>{css}</style>{children}</div>
        </MotionConfig>
    );

    if (loading) {
        return wrap(
            <div className="ins-page">
                <div className="ins-wrap" aria-busy="true">
                    <div className="ins-skel w40" />
                    <div className="ins-skel w90" />
                    <div className="ins-skel w75" />
                </div>
            </div>
        );
    }

    if (error || !data) {
        return wrap(
            <div className="ins-page">
                <div className="ins-state" role="alert">
                    <h1>{error ? 'Something went wrong' : "We couldn't find this instructor"}</h1>
                    <p>{error || 'They may have been removed or the link is wrong.'}</p>
                    {error
                        ? <button type="button" className="ins-btn" onClick={load}>Try again</button>
                        : <Link to="/courses" className="ins-btn">Back to courses</Link>}
                </div>
            </div>
        );
    }

    const ins = {
        ...data,
        skills: data.skills || [],
        experience: data.experienceList || [],
        testimonials: data.testimonials || [],
        courses: data.courses || [],
        links: data.links || {},
    };
    const intro = ins.introVideo ? getEmbed(ins.introVideo) : null;
    const linkItems = [
        ['LinkedIn', ins.links.linkedin],
        ['GitHub', ins.links.github],
        ['Website', ins.links.website],
    ].filter(([, href]) => href);

    const stats = [
        [ins.experience_years, 'Years of experience'],
        [ins.students ? Number(ins.students).toLocaleString('en-IN') : '', 'Students taught'],
        [ins.courses.length || '', 'Courses'],
        [ins.rating ? `${ins.rating} / 5` : '', 'Average rating'],
    ].filter(([value]) => value !== '' && value != null);

    return wrap(
        <>
            <NavBar />
            <div className="ins-page">
                <div className="ins-wrap">
                    <motion.button
                        type="button"
                        className="ins-back"
                        onClick={() => navigate(-1)}
                        whileTap={{ scale: 0.98 }}
                        transition={SPRING}
                    >
                        <Arrow /> Back
                    </motion.button>

                    <motion.header
                        className="ins-head"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                    >
                        <div className="ins-top">
                            {ins.photo
                                ? <img className="ins-photo" src={ins.photo} alt={ins.name} />
                                : <div className="ins-initials" aria-hidden="true">{initialsOf(ins.name)}</div>}
                            <div>
                                <span className="ins-eyebrow">Instructor</span>
                                <h1 className="ins-name">{ins.name}</h1>
                                <p className="ins-role">{ins.title}</p>
                                {linkItems.length > 0 && (
                                    <div className="ins-links">
                                        {linkItems.map(([label, href]) => (
                                            <Tap key={label}>
                                                <a className="ins-link" href={href} target="_blank" rel="noopener noreferrer">
                                                    {label} <Ext />
                                                </a>
                                            </Tap>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {stats.length > 0 && (
                            <div className="ins-stats">
                                {stats.map(([value, label]) => (
                                    <div className="ins-stat" key={label}>
                                        <div className="ins-stat-v mono">{value}</div>
                                        <p>{label}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.header>

                    <main className="ins-body">
                        <div className="ins-panel">
                            {ins.bio && (
                                <Section title={`About ${ins.name.split(' ')[0]}`}>
                                    <motion.p className="ins-bio" variants={rise}>{ins.bio}</motion.p>
                                </Section>
                            )}

                            {intro && (
                                <Section title="Meet your instructor">
                                    <motion.div className="ins-video" variants={rise}>
                                        {intro.type === 'iframe' ? (
                                            <iframe
                                                src={intro.src}
                                                title={`Introduction by ${ins.name}`}
                                                loading="lazy"
                                                allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
                                                allowFullScreen
                                                referrerPolicy="strict-origin-when-cross-origin"
                                            />
                                        ) : (
                                            <video src={intro.src} controls controlsList="nodownload" playsInline preload="metadata" />
                                        )}
                                    </motion.div>
                                </Section>
                            )}

                            {ins.skills.length > 0 && (
                                <Section title="Expertise">
                                    <div className="ins-chips">
                                        {ins.skills.map((s) => <motion.span key={s} className="ins-chip" variants={rise}>{s}</motion.span>)}
                                    </div>
                                </Section>
                            )}

                            {ins.experience.length > 0 && (
                                <Section title="Experience">
                                    <ul className="ins-tl">
                                        {ins.experience.map((e, i) => (
                                            <motion.li key={`${e.role}-${i}`} variants={rise}>
                                                <b>{e.role}</b>
                                                <span>{[e.company, e.period].filter(Boolean).join(' · ')}</span>
                                                {e.note && <p>{e.note}</p>}
                                            </motion.li>
                                        ))}
                                    </ul>
                                </Section>
                            )}

                            {ins.testimonials.length > 0 && (
                                <Section title="What students say">
                                    <div className="ins-quotes">
                                        {ins.testimonials.map((t, i) => (
                                            <motion.blockquote className="ins-quote" key={`${t.name}-${i}`} variants={rise}>
                                                <p>{t.text}</p>
                                                <footer>{t.name}{t.course && <small>{t.course}</small>}</footer>
                                            </motion.blockquote>
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {ins.courses.length > 0 && (
                                <Section title={`Courses by ${ins.name.split(' ')[0]}`}>
                                    <div className="ins-courses">
                                        {ins.courses.map((c) => (
                                            <motion.div key={c.code} variants={rise} whileTap={{ scale: 0.98 }}>
                                                <Link to={`/courses/${c.code}`} className="ins-course">
                                                    <em className="mono">Code {c.code}</em>
                                                    <h3>{c.name}</h3>
                                                    {c.description && <p>{c.description}</p>}
                                                </Link>
                                            </motion.div>
                                        ))}
                                    </div>
                                </Section>
                            )}
                        </div>

                        <aside className="ins-side">
                            <motion.div
                                className="ins-card"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35, ease: EASE, delay: 0.1 }}
                            >
                                <h3>Have a doubt?</h3>
                                <p>Send your question and {ins.name.split(' ')[0]} will get back to you.</p>
                                {hasAccess ? (
                                    <>
                                        <span className="ins-badge">Included with your course</span>
                                        <Tap block>
                                            <Link to={CONTACT_ROUTE} state={{ instructor: ins.name }} className="ins-cta">Ask the instructor</Link>
                                        </Tap>
                                    </>
                                ) : (
                                    <>
                                        <motion.div className={`ins-lock${tipOpen ? ' show' : ''}`} whileTap={{ scale: 0.98 }} transition={SPRING}>
                                            <button
                                                type="button"
                                                className="ins-cta locked"
                                                aria-disabled="true"
                                                aria-describedby="ins-lock-tip"
                                                onClick={() => setTipOpen((v) => !v)}
                                                onBlur={() => setTipOpen(false)}
                                                onKeyDown={(e) => { if (e.key === 'Escape') setTipOpen(false); }}
                                            >
                                                <Lock /> Ask the instructor
                                            </button>
                                            <span id="ins-lock-tip" role="tooltip" className="ins-tip">Buy the course to get access to this</span>
                                        </motion.div>
                                        <p className="ins-note">
                                            Unlocks when you buy a course.{' '}
                                            <Link to={ins.courses.length === 1 ? `/course/${ins.courses[0].code}` : '/courses'}>
                                                {ins.courses.length === 1 ? 'See the course' : 'See courses'}
                                            </Link>
                                        </p>
                                    </>
                                )}
                            </motion.div>
                        </aside>
                    </main>
                </div>
            </div>
            <Footer />
        </>
    );
}