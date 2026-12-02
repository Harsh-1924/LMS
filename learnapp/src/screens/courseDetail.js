import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';

// Change these if your routes differ
const SUBJECT_URL = 'http://localhost:5000/lms/subject'; // POST /lms/subject/:code
const CONTACT_ROUTE = '/contact';

// A class can be a plain string or an object, so read a title from either
const classTitle = (item, i) => {
    if (typeof item === 'string') return item;
    if (item && typeof item === 'object') {
        return item.title || item.name || item.topic || item.className || `Class ${i + 1}`;
    }
    return `Class ${i + 1}`;
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700&family=Figtree:wght@400;500;600&display=swap');

.cd { --ink:#14201a; --muted:#5d6b63; --line:#d9e1dc; --paper:#f6f8f6; --brand:#158c43; --orange:#f04800;
  min-height:100vh; background:#fff; font-family:'Figtree',system-ui,sans-serif; color:var(--ink); }
.cd *, .cd *::before, .cd *::after { box-sizing:border-box; }

.cd-hero { background:#111113; color:#fff; padding:40px 24px 48px; }
.cd-in { max-width:1000px; margin:0 auto; }
.cd-back { display:inline-flex; align-items:center; gap:8px; border:0; background:transparent; padding:6px 10px 6px 0; font:inherit; font-weight:600; color:#c9d3cd; cursor:pointer; border-radius:8px; margin-bottom:20px; }
.cd-back:hover { color:#fff; }
.cd-back:focus-visible { outline:2px solid #fff; outline-offset:2px; }
.cd-code { display:inline-block; font-weight:600; font-size:.85rem; padding:4px 12px; border-radius:999px; background:rgba(240,72,0,.16); color:#ff8a54; margin-bottom:14px; }
.cd-title { font-family:'Bricolage Grotesque',sans-serif; font-size:clamp(2rem,4.5vw,3.2rem); font-weight:700; letter-spacing:-.02em; line-height:1.1; margin:0 0 1rem; }
.cd-lead { max-width:68ch; color:#c9d3cd; font-size:1.08rem; line-height:1.6; margin:0; }

.cd-facts { display:flex; flex-wrap:wrap; gap:0; margin-top:32px; border-top:1px solid rgba(255,255,255,.14); padding-top:24px; }
.cd-fact { padding-right:40px; margin-right:40px; border-right:1px solid rgba(255,255,255,.14); }
.cd-fact:last-child { border-right:0; margin-right:0; padding-right:0; }
.cd-fact h3 { font-family:'Bricolage Grotesque',sans-serif; font-size:1.15rem; margin:0 0 4px; }
.cd-fact p { margin:0; color:#a9b6ae; font-size:.92rem; }

.cd-body { max-width:1000px; margin:0 auto; padding:16px 24px 72px; }
.cd-sec { padding:36px 0; border-bottom:1px solid var(--line); }
.cd-sec:last-of-type { border-bottom:0; }
.cd-sec h2 { font-family:'Bricolage Grotesque',sans-serif; font-size:1.55rem; font-weight:700; letter-spacing:-.01em; margin:0 0 1.25rem; }

.cd-learn { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:1fr 1fr; gap:20px 36px; }
.cd-learn li { display:flex; gap:12px; line-height:1.55; }
.cd-learn svg { flex:none; margin-top:4px; color:var(--brand); }

.cd-chips { display:flex; flex-wrap:wrap; gap:10px; }
.cd-chip { padding:8px 16px; border-radius:999px; background:#eef2ef; font-size:.95rem; }
.cd-chip.tool { background:#fff; border:1.5px solid var(--line); }

.cd-who { list-style:none; margin:0; padding:0; display:grid; gap:12px; }
.cd-who li { display:flex; gap:12px; align-items:flex-start; line-height:1.5; }
.cd-who li::before { content:''; flex:none; width:8px; height:8px; margin-top:.55em; border-radius:50%; background:var(--orange); }

.cd-sub { color:var(--muted); margin:-.5rem 0 1.25rem; }
.cd-list { list-style:none; margin:0; padding:0; border:1.5px solid var(--line); border-radius:14px; overflow:hidden; }
.cd-class { display:flex; align-items:center; gap:14px; padding:14px 18px; background:#fff; border-bottom:1px solid var(--line); }
.cd-class:last-child { border-bottom:0; }
.cd-num { flex:none; width:30px; font-weight:600; color:var(--muted); font-variant-numeric:tabular-nums; }
.cd-ct { flex:1; min-width:0; }
.cd-lock { flex:none; color:#8a978f; display:inline-flex; align-items:center; gap:6px; font-size:.85rem; }

.cd-buy { margin-top:36px; background:#111113; color:#fff; border-radius:18px; padding:32px; display:flex; align-items:center; justify-content:space-between; gap:24px; flex-wrap:wrap; }
.cd-buy h2 { font-family:'Bricolage Grotesque',sans-serif; font-size:1.5rem; margin:0 0 .4rem; }
.cd-buy p { margin:0; color:#a9b6ae; max-width:42ch; line-height:1.5; }
.cd-price { font-family:'Bricolage Grotesque',sans-serif; font-size:2.4rem; font-weight:700; letter-spacing:-.02em; margin-bottom:12px; text-align:right; }
.cd-cta { display:inline-flex; align-items:center; justify-content:center; gap:10px; width:100%; min-width:220px; height:52px; padding:0 28px; border-radius:10px; background:var(--orange); color:#fff; font-weight:600; font-size:1.02rem; text-decoration:none; transition:filter .15s, transform .1s; }
.cd-cta:hover { filter:brightness(1.1); color:#fff; }
.cd-cta:active { transform:translateY(1px); }
.cd-cta:focus-visible { outline:3px solid #fff; outline-offset:3px; }
.cd-buyr { flex:none; }

.cd-state { max-width:520px; margin:0 auto; text-align:center; padding:96px 24px; color:var(--muted); }
.cd-state h1 { font-family:'Bricolage Grotesque',sans-serif; color:var(--ink); font-size:1.8rem; margin:0 0 .5rem; }
.cd-btn { display:inline-block; margin-top:1.25rem; height:46px; line-height:46px; padding:0 22px; border:0; border-radius:10px; font:inherit; font-weight:600; color:#fff; cursor:pointer; text-decoration:none; background:linear-gradient(45deg,#158c43,#0a5a2b); }
.cd-btn:hover { color:#fff; }

.cd-skel { height:20px; border-radius:6px; margin-bottom:14px; background:linear-gradient(90deg,#e9eeea 25%,#f3f6f4 50%,#e9eeea 75%); background-size:200% 100%; animation:cd-sh 1.4s infinite; }
@keyframes cd-sh { to { background-position:-200% 0; } }

@media (max-width:720px) {
  .cd-learn { grid-template-columns:1fr; }
  .cd-fact { border-right:0; margin-right:0; padding-right:0; width:50%; margin-bottom:16px; }
  .cd-buy { padding:24px; }
  .cd-buyr { width:100%; }
  .cd-price { text-align:left; }
}
@media (prefers-reduced-motion: reduce) { .cd * { animation:none !important; transition:none !important; } }
`;

const Check = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
);
const Lock = ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);

export default function CourseDetails() {
    const { code } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [unavailable, setUnavailable] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        setUnavailable(false);
        try {
            const response = await fetch(`${SUBJECT_URL}/${code}`, { method: 'POST' });
            if (response.status === 404) { setCourse(null); return; }
            if (response.status === 403) { setUnavailable(true); return; }
            if (!response.ok) throw new Error('Request failed');
            const data = await response.json();
            setCourse(data.subject || null);
        } catch (err) {
            setError("We couldn't load this course. Check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }, [code]);

    useEffect(() => { load(); }, [load]);

    const goBack = () => navigate('/courses');

    const wrap = (children) => (
        <div className="cd"><style>{css}</style>{children}</div>
    );

    // Course exists in the URL but is not open yet
    if (unavailable) {
        return wrap(
            <div className="cd-state">
                <h1>This course isn't available yet</h1>
                <p>We're still preparing it. Right now, only Java and C++ are open.</p>
                <Link to="/courses" className="cd-btn">Back to courses</Link>
            </div>
        );
    }

    if (loading) {
        return wrap(
            <div className="cd-body" aria-busy="true">
                <div className="cd-skel" style={{ width: '40%', height: 36, marginTop: 40 }} />
                <div className="cd-skel" style={{ width: '90%' }} />
                <div className="cd-skel" style={{ width: '75%' }} />
            </div>
        );
    }

    if (error || !course) {
        return wrap(
            <div className="cd-state" role="alert">
                <h1>{error ? 'Something went wrong' : "We couldn't find this course"}</h1>
                <p>{error || 'It may have been removed or the link is wrong.'}</p>
                {error
                    ? <button type="button" className="cd-btn" onClick={load}>Try again</button>
                    : <Link to="/courses" className="cd-btn">Back to courses</Link>}
            </div>
        );
    }

    const classes = Array.isArray(course.classes) ? course.classes : [];
    const content = {
        ...course,
        learn: course.learn || [],
        skills: course.skills || [],
        tools: course.tools || [],
        audience: course.audience || [],
    };

    return wrap(
        <>
            <header className="cd-hero">
                <div className="cd-in">
                    <button type="button" className="cd-back" onClick={goBack}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                        All courses
                    </button>
                    <div><span className="cd-code">Code {course.code}</span></div>
                    <h1 className="cd-title">{course.name}</h1>
                    <p className="cd-lead">{course.description}</p>

                    <div className="cd-facts">
                        <div className="cd-fact"><h3>{content.level}</h3><p>{content.levelNote}</p></div>
                        <div className="cd-fact"><h3>{content.schedule}</h3><p>{content.scheduleNote}</p></div>
                        <div className="cd-fact"><h3>{classes.length} {classes.length === 1 ? 'class' : 'classes'}</h3><p>Full course content</p></div>
                    </div>
                </div>
            </header>

            <main className="cd-body">
                <section className="cd-sec">
                    <h2>What you'll learn</h2>
                    <ul className="cd-learn">
                        {content.learn.map((t) => <li key={t}><Check /><span>{t}</span></li>)}
                    </ul>
                </section>

                <section className="cd-sec">
                    <h2>Skills you'll gain</h2>
                    <div className="cd-chips">
                        {content.skills.map((s) => <span key={s} className="cd-chip">{s}</span>)}
                    </div>
                </section>

                <section className="cd-sec">
                    <h2>Tools you'll learn</h2>
                    <div className="cd-chips">
                        {content.tools.map((t) => <span key={t} className="cd-chip tool">{t}</span>)}
                    </div>
                </section>

                <section className="cd-sec">
                    <h2>Who this course is for</h2>
                    <ul className="cd-who">
                        {content.audience.map((a) => <li key={a}>{a}</li>)}
                    </ul>
                </section>

                <section className="cd-sec">
                    <h2>What you'll be taught</h2>
                    <p className="cd-sub">Every class in this course. Buy the course to unlock them all.</p>
                    {classes.length === 0 ? (
                        <p className="cd-sub">The class list is being prepared.</p>
                    ) : (
                        <ol className="cd-list">
                            {classes.map((item, i) => (
                                <li key={i} className="cd-class">
                                    <span className="cd-num">{i + 1}</span>
                                    <span className="cd-ct">{classTitle(item, i)}</span>
                                    <span className="cd-lock"><Lock /> Locked</span>
                                </li>
                            ))}
                        </ol>
                    )}

                    <div className="cd-buy">
                        <div>
                            <h2>Get full access to {course.name}</h2>
                            <p>Unlock all {classes.length} classes. Tap Buy now and we'll talk you through getting started.</p>
                        </div>
                        <div className="cd-buyr">
                            <div className="cd-price">{content.price ? `₹${Number(content.price).toLocaleString('en-IN')}` : 'Contact us'}</div>
                            <Link to={CONTACT_ROUTE} state={{ course: course.name, code: course.code }} className="cd-cta">
                                <Lock size={18} /> Buy now
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}