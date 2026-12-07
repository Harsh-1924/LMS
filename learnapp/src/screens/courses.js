import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../component/Footer';
import Dropdown, { dropdownCss } from '../component/dropdown';
import NavBar from './NavBar';

// Change these two if your routes differ
const SUBJECTS_URL = `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/lms/subjects`;
const courseRoute = (course) => `/course/${course.code}`;

const SEARCH_DELAY = 350; // ms to wait after the last keystroke before filtering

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

.cl-wrap { max-width:100%; margin:0 auto; padding:40px 24px 64px; }
.cl-head { display:flex; align-items:flex-end; justify-content:space-between; gap:24px; flex-wrap:wrap; margin-bottom:28px; }
.cl-title { font-family:'Bricolage Grotesque',sans-serif; font-size:clamp(1.8rem,3vw,2.4rem); font-weight:700; letter-spacing:-.015em; margin:0 0 .3rem; }
.cl-sub { margin:0; color:var(--muted); }

.cl-tools { display:flex; align-items:center; gap:10px; flex-wrap:wrap; width:100%; max-width:440px; justify-content:flex-end; }
.cl-search { position:relative; flex:1; min-width:200px; }
.cl-search svg { position:absolute; left:14px; top:50%; transform:translateY(-50%); color:var(--muted); pointer-events:none; }
.cl-search input { width:100%; height:48px; padding:0 14px 0 42px; font:inherit; color:var(--ink); background:#fff; border:1.5px solid var(--line); border-radius:10px; transition:border-color .15s, box-shadow .15s; }
.cl-search input:hover { border-color:#b7c4bc; }
.cl-search input:focus { outline:none; border-color:var(--brand); box-shadow:0 0 0 4px rgba(21,140,67,.15); }

.cl-filter-toggle { display:none; align-items:center; gap:8px; height:48px; padding:0 16px; font:inherit; font-weight:600; color:var(--ink); background:#fff; border:1.5px solid var(--line); border-radius:10px; cursor:pointer; }
.cl-filter-toggle:hover { border-color:#b7c4bc; }
.cl-filter-toggle:focus-visible { outline:3px solid rgba(21,140,67,.4); outline-offset:2px; }
.cl-badge { min-width:20px; height:20px; padding:0 6px; border-radius:999px; background:var(--brand); color:#fff; font-size:.75rem; display:inline-grid; place-items:center; }

.cl-layout { display:block; }
.cl-layout.has-side { display:grid; grid-template-columns:260px minmax(0,1fr); gap:28px; align-items:start; }
.cl-layout.has-side .cl-grid { grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); }

.cl-side { position:sticky; top:20px; background:#fff; border:1.5px solid var(--line); border-radius:14px; padding:20px; }
.cl-side-head { display:flex; align-items:center; justify-content:space-between; }
.cl-side-title { font-family:'Bricolage Grotesque',sans-serif; font-size:1.1rem; font-weight:700; margin:0; }
.cl-link { border:0; background:transparent; padding:4px 0; font:inherit; font-size:.9rem; font-weight:600; color:var(--brand); cursor:pointer; }
.cl-link:disabled { color:var(--muted); opacity:.6; cursor:default; }
.cl-link:focus-visible { outline:2px solid var(--brand); outline-offset:2px; border-radius:4px; }
.cl-group { margin-top:16px; padding-top:16px; border-top:1px solid var(--line); }
.cl-group-title { font-size:.9rem; font-weight:600; margin:0 0 8px; }
.cl-opt { display:flex; align-items:center; gap:10px; padding:7px 0; cursor:pointer; font-size:.95rem; }
.cl-opt input { width:17px; height:17px; margin:0; flex:none; accent-color:var(--brand); cursor:pointer; }
.cl-opt .n { margin-left:auto; color:var(--muted); font-size:.85rem; }
.cl-scroll { max-height:240px; overflow:auto; margin-right:-6px; padding-right:6px; }
.cl-select { width:100%; height:42px; padding:0 10px; font:inherit; color:var(--ink); background:#fff; border:1.5px solid var(--line); border-radius:10px; cursor:pointer; }
.cl-select:focus { outline:none; border-color:var(--brand); box-shadow:0 0 0 4px rgba(21,140,67,.15); }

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

@media (max-width:900px) {
  .cl-layout.has-side { grid-template-columns:1fr; gap:16px; }
  .cl-side { position:static; display:none; }
  .cl-side.is-open { display:block; }
  .cl-filter-toggle { display:inline-flex; }
  .cl-tools { max-width:none; justify-content:stretch; }
}
@media (max-width:640px) { .cl-bar { padding:14px 16px; } .cl-wrap { padding-top:28px; } }
@media (prefers-reduced-motion: reduce) { .cl *, .cl *::before { animation:none !important; transition:none !important; } }
`;

const ACCENTS = ['#158c43', '#e8590c', '#1c6e8c', '#7a4fb5', '#b8860b'];

const SORTS = [
    { value: 'default', label: 'Default' },
    { value: 'name', label: 'Name A to Z' },
    { value: 'name-desc', label: 'Name Z to A' },
    { value: 'code', label: 'Course code' },
    { value: 'classes', label: 'Most classes' },
];

// Waits `delay` ms after the value stops changing, then returns it
function useDebounce(value, delay) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);
    return debounced;
}

// "classes" can hold plain values or objects, turn each into a readable label
const classLabel = (c) => {
    if (c == null) return '';
    if (typeof c === 'object') return String(c.name ?? c.title ?? c.label ?? c.class ?? '').trim();
    return String(c).trim();
};
const classLabels = (course) =>
    Array.isArray(course.classes) ? course.classes.map(classLabel).filter(Boolean) : [];

export default function Courses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Search: `query` follows the input instantly, `searchTerm` is the debounced one used for filtering
    const [query, setQuery] = useState('');
    const searchTerm = useDebounce(query, SEARCH_DELAY);

    // Sidebar filters
    const [availability, setAvailability] = useState('all'); // all | available | soon
    const [selectedClasses, setSelectedClasses] = useState([]);
    const [sort, setSort] = useState('default');
    const [filtersOpen, setFiltersOpen] = useState(false); // mobile only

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

    // Options for the sidebar, built from the data itself
    const classOptions = useMemo(() => {
        const counts = new Map();
        courses.forEach((c) => {
            new Set(classLabels(c)).forEach((l) => counts.set(l, (counts.get(l) || 0) + 1));
        });
        return [...counts.entries()]
            .map(([label, count]) => ({ label, count }))
            .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
    }, [courses]);

    const availableCount = useMemo(() => courses.filter((c) => c.isAvailable === true).length, [courses]);
    const soonCount = courses.length - availableCount;

    const visible = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();

        const list = courses.filter((c) => {
            if (q && !(String(c.name).toLowerCase().includes(q) || String(c.code).toLowerCase().includes(q))) return false;
            if (availability === 'available' && c.isAvailable !== true) return false;
            if (availability === 'soon' && c.isAvailable === true) return false;
            if (selectedClasses.length && !classLabels(c).some((l) => selectedClasses.includes(l))) return false;
            return true;
        });

        const byName = (a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true });
        if (sort === 'name') list.sort(byName);
        else if (sort === 'name-desc') list.sort((a, b) => byName(b, a));
        else if (sort === 'code') list.sort((a, b) => (Number(a.code) || 0) - (Number(b.code) || 0));
        else if (sort === 'classes') list.sort((a, b) => classLabels(b).length - classLabels(a).length);

        return list;
    }, [courses, searchTerm, availability, selectedClasses, sort]);

    const toggleClass = (label) =>
        setSelectedClasses((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));

    const activeFilters = (availability !== 'all' ? 1 : 0) + selectedClasses.length;
    const isFiltering = activeFilters > 0 || searchTerm.trim() !== '';

    const clearFilters = () => {
        setAvailability('all');
        setSelectedClasses([]);
        setSort('default');
    };
    const clearAll = () => {
        clearFilters();
        setQuery('');
    };

    const goBack = () => {
        if (window.history.length > 1) navigate(-1);
        else navigate('/');
    };

    const showSide = !loading && !error && courses.length > 0;

    return (
        <>
            <div className="cl">
                <style>{css}</style>

                <NavBar />

                <main className="cl-wrap">
                    <div className="cl-head">
                        <div>
                            <h1 className="cl-title">Courses</h1>
                            <p className="cl-sub" aria-live="polite">
                                {loading
                                    ? 'Loading courses…'
                                    : isFiltering
                                        ? `${visible.length} of ${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`
                                        : `${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`}
                            </p>
                        </div>

                        <div className="cl-tools">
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

                            {showSide && (
                                <button
                                    type="button"
                                    className="cl-filter-toggle"
                                    aria-expanded={filtersOpen}
                                    aria-controls="cl-filters"
                                    onClick={() => setFiltersOpen((o) => !o)}
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
                                    Filters
                                    {activeFilters > 0 && <span className="cl-badge">{activeFilters}</span>}
                                </button>
                            )}
                        </div>
                    </div>

                    <div className={`cl-layout${showSide ? ' has-side' : ''}`}>
                        {showSide && (
                            <aside id="cl-filters" className={`cl-side${filtersOpen ? ' is-open' : ''}`} aria-label="Filter courses">
                                <div className="cl-side-head">
                                    <h2 className="cl-side-title">Filters</h2>
                                    <button type="button" className="cl-link" onClick={clearFilters} disabled={activeFilters === 0 && sort === 'default'}>
                                        Clear all
                                    </button>
                                </div>
                                <style>{dropdownCss}</style>

                                <div className="cl-group" role="group" aria-labelledby="cl-sort-title">
                                    <h3 className="cl-group-title" id="cl-sort-title">Sort by</h3>
                                    <Dropdown
                                        options={SORTS}              // [{ value, label }]
                                        value={sort}
                                        onChange={setSort}           // or (v) => setSort(v)
                                        ariaLabel="Sort courses"
                                    />
                                </div>

                                <div className="cl-group" role="radiogroup" aria-labelledby="cl-avail-title">
                                    <h3 className="cl-group-title" id="cl-avail-title">Availability</h3>
                                    {[
                                        { value: 'all', label: 'All courses', n: courses.length },
                                        { value: 'available', label: 'Available now', n: availableCount },
                                        { value: 'soon', label: 'Coming soon', n: soonCount },
                                    ].map((o) => (
                                        <label key={o.value} className="cl-opt">
                                            <input
                                                type="radio"
                                                name="availability"
                                                value={o.value}
                                                checked={availability === o.value}
                                                onChange={() => setAvailability(o.value)}
                                            />
                                            {o.label}
                                            <span className="n">{o.n}</span>
                                        </label>
                                    ))}
                                </div>

                                {classOptions.length > 0 && (
                                    <div className="cl-group" role="group" aria-labelledby="cl-class-title">
                                        <h3 className="cl-group-title" id="cl-class-title">Classes</h3>
                                        <div className="cl-scroll">
                                            {classOptions.map((o) => (
                                                <label key={o.label} className="cl-opt">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedClasses.includes(o.label)}
                                                        onChange={() => toggleClass(o.label)}
                                                    />
                                                    {o.label}
                                                    <span className="n">{o.count}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </aside>
                        )}

                        <div>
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
                                    <h2>{searchTerm.trim() ? `No matches for “${searchTerm.trim()}”` : 'No courses match these filters'}</h2>
                                    <p>Try a different name or course code, or change the filters.</p>
                                    <button type="button" className="cl-btn" onClick={clearAll}>Clear search and filters</button>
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
                        </div>
                    </div>
                </main>
            </div>
            <Footer />
        </>
    );
}