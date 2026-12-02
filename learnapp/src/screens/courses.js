import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// Change these two if your routes differ
const SUBJECTS_URL = 'http://localhost:5000/lms/subjects';
const courseRoute = (course) => `/course/${course.code}`;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700&family=Figtree:wght@400;500;600&display=swap');

.cl { --ink:#14201a; --muted:#5d6b63; --line:#d9e1dc; --paper:#f6f8f6; --brand:#158c43; --danger:#b3261e;
  min-height:100vh; background:var(--paper); font-family:'Figtree',system-ui,sans-serif; color:var(--ink); }
.cl *, .cl *::before, .cl *::after { box-sizing:border-box; }

.cl-bar { background:#111113; padding:16px 32px; display:flex; align-items:center; justify-content:space-between; gap:16px; }
.cl-logo { font-family:'Bricolage Grotesque',sans-serif; font-weight:700; font-size:1.4rem; letter-spacing:-.01em; color:#fff; display:inline-flex; gap:.4em; line-height:1; text-decoration:none; }
.cl-logo b { color:#ff5a14; font-weight:700; }
.cl-back { display:inline-flex; align-items:center; gap:8px; border:0; background:transparent; padding:8px 10px; font:inherit; font-weight:600; color:#c9d3cd; border-radius:8px; cursor:pointer; }
.cl-back:hover { color:#fff; background:rgba(255,255,255,.08); }
.cl-back:focus-visible { outline:2px solid #fff; outline-offset:2px; }

.cl-wrap { max-width:1120px; margin:0 auto; padding:40px 24px 64px; }
.cl-head { display:flex; align-items:flex-end; justify-content:space-between; gap:24px; flex-wrap:wrap; margin-bottom:28px; }
.cl-title { font-family:'Bricolage Grotesque',sans-serif; font-size:clamp(1.8rem,3vw,2.4rem); font-weight:700; letter-spacing:-.015em; margin:0 0 .3rem; }
.cl-sub { margin:0; color:var(--muted); }

.cl-search { position:relative; width:100%; max-width:340px; }
.cl-search svg { position:absolute; left:14px; top:50%; transform:translateY(-50%); color:var(--muted); pointer-events:none; }
.cl-search input { width:100%; height:48px; padding:0 14px 0 42px; font:inherit; color:var(--ink); background:#fff; border:1.5px solid var(--line); border-radius:10px; transition:border-color .15s, box-shadow .15s; }
.cl-search input:hover { border-color:#b7c4bc; }
.cl-search input:focus { outline:none; border-color:var(--brand); box-shadow:0 0 0 4px rgba(21,140,67,.15); }

.cl-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:20px; }

.cl-card { --accent:var(--brand); position:relative; display:flex; flex-direction:column; background:#fff; border:1.5px solid var(--line); border-radius:14px; padding:22px 22px 20px 26px; text-align:left; font:inherit; color:inherit; cursor:pointer; overflow:hidden; transition:border-color .15s, box-shadow .2s, transform .15s; }
.cl-card::before { content:''; position:absolute; left:0; top:0; bottom:0; width:5px; background:var(--accent); }
.cl-card:hover { border-color:var(--accent); box-shadow:0 8px 24px rgba(20,32,26,.1); transform:translateY(-2px); }
.cl-card:focus-visible { outline:3px solid rgba(21,140,67,.4); outline-offset:2px; }
.cl-code { align-self:flex-start; font-weight:600; font-size:.85rem; padding:4px 10px; border-radius:999px; background:color-mix(in srgb, var(--accent) 12%, #fff); color:color-mix(in srgb, var(--accent) 80%, #000); margin-bottom:14px; }
.cl-name { font-family:'Bricolage Grotesque',sans-serif; font-size:1.3rem; font-weight:700; letter-spacing:-.01em; margin:0 0 .5rem; line-height:1.25; }
.cl-desc { margin:0 0 1.25rem; color:var(--muted); line-height:1.5; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
.cl-foot { margin-top:auto; display:flex; justify-content:space-between; align-items:center; font-size:.92rem; }
.cl-meta { color:var(--muted); }
.cl-open { font-weight:600; color:var(--accent); display:inline-flex; align-items:center; gap:6px; }
.cl-open svg { transition:transform .15s; }
.cl-card:hover .cl-open svg { transform:translateX(3px); }

.cl-card.is-locked { opacity:.55; filter:grayscale(.7); cursor:not-allowed; background:#fafbfa; }
.cl-card.is-locked:hover { border-color:var(--line); box-shadow:none; transform:none; }
.cl-card.is-locked .cl-open { color:var(--muted); }
.cl-card.is-locked .arrow { display:none; }
.cl-skel { height:210px; border-radius:14px; background:linear-gradient(90deg,#e9eeea 25%,#f3f6f4 50%,#e9eeea 75%); background-size:200% 100%; animation:cl-shimmer 1.4s infinite; }
@keyframes cl-shimmer { to { background-position:-200% 0; } }

.cl-state { text-align:center; padding:64px 16px; color:var(--muted); }
.cl-state h2 { font-family:'Bricolage Grotesque',sans-serif; color:var(--ink); font-size:1.4rem; margin:0 0 .4rem; }
.cl-btn { margin-top:1rem; height:44px; padding:0 20px; border:0; border-radius:10px; font:inherit; font-weight:600; color:#fff; cursor:pointer; background:linear-gradient(45deg,#158c43,#0a5a2b); }
.cl-btn:focus-visible { outline:3px solid rgba(21,140,67,.4); outline-offset:2px; }

@media (max-width:640px) { .cl-bar { padding:14px 16px; } .cl-wrap { padding-top:28px; } }
@media (prefers-reduced-motion: reduce) { .cl *, .cl *::before { animation:none !important; transition:none !important; } }
`;

const ACCENTS = ['#158c43', '#e8590c', '#1c6e8c', '#7a4fb5', '#b8860b'];

export default function Courses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [query, setQuery] = useState('');

    const navigate = useNavigate();

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch(SUBJECTS_URL, { method: 'POST' });
            if (!response.ok) throw new Error('Request failed');
            const data = await response.json();
            // Backend sends [subjects]; also accept a plain array
            const list = Array.isArray(data[0]) ? data[0] : data;
            setCourses(Array.isArray(list) ? list : []);
        } catch (err) {
            setError("We couldn't load the courses. Check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return courses;
        return courses.filter((c) =>
            String(c.name).toLowerCase().includes(q) || String(c.code).toLowerCase().includes(q)
        );
    }, [courses, query]);

    const goBack = () => {
        if (window.history.length > 1) navigate(-1);
        else navigate('/');
    };

    return (
        <div className="cl">
            <style>{css}</style>

            <header className="cl-bar">
                <Link to="/home" className="cl-logo" aria-label="Sneak Smart home"><b>SS</b> Sneak Smart</Link>
                <button type="button" className="cl-back" onClick={goBack}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                    Back
                </button>
            </header>

            <main className="cl-wrap">
                <div className="cl-head">
                    <div>
                        <h1 className="cl-title">Courses</h1>
                        <p className="cl-sub">
                            {loading ? 'Loading courses…' : `${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`}
                        </p>
                    </div>

                    <div className="cl-search">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                        <input
                            type="search"
                            placeholder="Search by name or code"
                            aria-label="Search courses"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                </div>

                {loading && (
                    <div className="cl-grid" aria-busy="true">
                        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="cl-skel" />)}
                    </div>
                )}

                {!loading && error && (
                    <div className="cl-state" role="alert">
                        <h2>Something went wrong</h2>
                        <p>{error}</p>
                        <button type="button" className="cl-btn" onClick={load}>Try again</button>
                    </div>
                )}

                {!loading && !error && courses.length === 0 && (
                    <div className="cl-state">
                        <h2>No courses yet</h2>
                        <p>Courses will show up here once they're added.</p>
                    </div>
                )}

                {!loading && !error && courses.length > 0 && visible.length === 0 && (
                    <div className="cl-state">
                        <h2>No matches for “{query}”</h2>
                        <p>Try a different name or course code.</p>
                        <button type="button" className="cl-btn" onClick={() => setQuery('')}>Clear search</button>
                    </div>
                )}

                {!loading && !error && visible.length > 0 && (
                    <div className="cl-grid">
                        {visible.map((course) => {
                            const classCount = Array.isArray(course.classes) ? course.classes.length : 0;
                            const accent = ACCENTS[Math.abs(Number(course.code) || 0) % ACCENTS.length];
                            const available = course.isAvailable === true;
                            return (
                                <button
                                    key={course._id || course.code}
                                    type="button"
                                    className={`cl-card${available ? '' : ' is-locked'}`}
                                    style={{ '--accent': accent }}
                                    disabled={!available}
                                    aria-disabled={!available}
                                    onClick={() => available && navigate(courseRoute(course))}
                                >
                                    <span className="cl-code">Code {course.code}</span>
                                    <h2 className="cl-name">{course.name}</h2>
                                    <p className="cl-desc">{course.description}</p>
                                    <span className="cl-foot">
                                        <span className="cl-meta">{classCount} {classCount === 1 ? 'class' : 'classes'}</span>
                                        <span className="cl-open">
                                            {!available && <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>}
                                            {available ? 'View course' : 'Coming soon'}
                                            <svg className="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}