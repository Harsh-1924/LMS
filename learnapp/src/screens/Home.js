import React, { useState, useEffect, useCallback, useMemo, useRef, useId } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import CourseWorkspace from '../components/CourseWorkspace';
import { TONE, Donut, Ring, BarChart, HBars, Sparkline, Heatmap } from '../component/DashCharts';

const NAV_ITEMS = [
   { id: 'home', label: 'Home', icon: 'home' },
   { id: 'courses', label: 'My Courses', icon: 'book' },
   { id: 'community', label: 'Community', icon: 'users' },
   { id: 'notes', label: 'Saved Notes', icon: 'note' },
   { id: 'todos', label: 'To-Do List', icon: 'check' },
   { id: 'profile', label: 'Profile', icon: 'user' },
   { id: 'settings', label: 'Settings', icon: 'sliders' },
];

const SUBTITLES = {
   home: "Here is how your learning is going.",
   courses: 'Pick up where you left off.',
   community: 'Questions and discussions from your courses.',
   notes: 'Your lesson notes and code snippets.',
   todos: 'Plan what to study next.',
   profile: 'Your account at a glance.',
   settings: 'Make the dashboard yours.',
};

const ICONS = {
   home: 'M3 11.5 12 4l9 7.5M5.5 10v9.5h4.5V14h4v5.5h4.5V10',
   book: 'M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4zM5 17a3 3 0 0 1 3-3h10',
   users: 'M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM20 19v-1.2a3 3 0 0 0-2.2-2.9M15.5 4.8a3.2 3.2 0 0 1 0 6.2',
   note: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6',
   check: 'M5 4h14v16H5zM9 12l2.2 2.2L15.5 9.8',
   user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0',
   sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
   logout: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
   bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
   search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
   sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
   moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
   left: 'M15 6l-6 6 6 6',
   right: 'M9 6l6 6-6 6',
   flame: 'M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.7.8-2.8 1.6-3.7C10.3 9 11.5 7 12 3z',
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap');

.dash { --d-bg:#F8F9FA; --d-panel:#FFFFFF; --d-card:#FFFFFF; --d-line:#E4E4E7; --d-line-hover:#D4D4D8; --d-text:#18181B; --d-muted:#71717A; --d-track:#E4E4E7; --d-hover:#F4F4F5; --d-brand:#2563EB; --d-brand-soft:rgba(37,99,235,.08); --d-green:#10B981; --d-blue:#2563EB; --d-amber:#F59E0B; --d-side:#FFFFFF;
  background:var(--d-bg); color:var(--d-text); font-family:'DM Sans',system-ui,sans-serif; line-height:1.5; }
.dash[data-theme='dark'] { --d-bg:#0B0B0D; --d-panel:#111113; --d-card:#141416; --d-line:#27272A; --d-line-hover:#3F3F46; --d-text:#FAFAFA; --d-muted:#A1A1AA; --d-track:#27272A; --d-hover:#1C1C1F; --d-brand:#3B82F6; --d-brand-soft:rgba(59,130,246,.14); --d-green:#34D399; --d-blue:#3B82F6; --d-amber:#FBBF24; --d-side:#0E0E10; }
.dash :focus-visible { outline:2px solid var(--d-brand); outline-offset:2px; }

.dash h1, .dash h2, .dash h3, .d-display { font-family:'Plus Jakarta Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.dash h1, .dash h2, .dash h3 { font-weight:700; }
.d-mono { font-family:'JetBrains Mono',ui-monospace,monospace; font-variant-numeric:tabular-nums; }

.d-card { background:var(--d-card); border:1px solid var(--d-line); border-radius:12px; }
.d-card-hover { transition:border-color .15s, background-color .15s; }
.d-card-hover:hover { border-color:var(--d-line-hover); }
.d-hero { background:var(--d-card); border:1px solid var(--d-brand); border-radius:12px; }
.d-pop { box-shadow:0 8px 24px rgba(0,0,0,.08); }
.dash[data-theme='dark'] .d-pop { box-shadow:0 8px 24px rgba(0,0,0,.4); }
.d-muted { color:var(--d-muted); }
.d-input { background:var(--d-panel); border:1px solid var(--d-line); color:var(--d-text); border-radius:10px; transition:border-color .15s, background-color .15s; }
.d-input:hover { border-color:var(--d-line-hover); }
.d-input:focus { border-color:var(--d-brand); outline:none; box-shadow:0 0 0 3px var(--d-brand-soft); }
.d-input::placeholder { color:var(--d-muted); }
.d-btn { background:var(--d-panel); border:1px solid var(--d-line); border-radius:10px; color:var(--d-text); transition:background-color .15s, border-color .15s, transform .15s cubic-bezier(.22,1,.36,1); }
.d-btn:hover { background:var(--d-hover); border-color:var(--d-line-hover); }
.d-btn:is(button, a):active { transform:scale(.98); }
.d-primary { background:var(--d-brand); color:#fff; border-radius:10px; font-weight:600; transition:background-color .15s, filter .15s, transform .15s cubic-bezier(.22,1,.36,1); }
button.d-primary:hover, a.d-primary:hover { filter:brightness(1.08); }
button.d-primary:active, a.d-primary:active { transform:scale(.98); }
.d-hover { transition:background-color .15s; }
.d-hover:hover { background:var(--d-hover); }
.d-tint { background:var(--d-brand-soft); border:1px solid color-mix(in srgb, var(--d-brand) 28%, transparent); border-radius:12px; }

.d-side { background:var(--d-side); color:var(--d-muted); }
.d-side-item { color:var(--d-muted); transition:background-color .15s, color .15s; }
.d-side-item:hover { background:var(--d-hover); color:var(--d-text); }
.d-side-item.on { color:var(--d-brand); }

.d-skel { border-radius:12px; background:var(--d-card); border:1px solid var(--d-line); animation:d-pulse 1.6s cubic-bezier(.22,1,.36,1) infinite; }
@keyframes d-pulse { 0%,100% { opacity:1; } 50% { opacity:.5; } }
@keyframes d-rise { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
.d-rise { animation:d-rise .35s cubic-bezier(.22,1,.36,1) both; }
@media (prefers-reduced-motion: reduce) { .dash *, .dash *::before { animation:none !important; transition:none !important; } }
@media print {
  body * { visibility:hidden; }
  .cert-print, .cert-print * { visibility:visible; }
  .cert-print { position:fixed; inset:0; margin:auto; height:max-content; }
  .no-print { display:none !important; }
}
`;

/* ---------- motion ---------- */

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.04 } } };
const rise = {
   hidden: { opacity: 0, y: 8 },
   visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } },
};

// A staggered wrapper. Children that use the "rise" variants animate in one after another.
function Stage({ as = 'div', className = '', children }) {
   const Tag = motion[as];
   return (
      <Tag className={className} variants={container} initial="hidden" animate="visible">
         {children}
      </Tag>
   );
}

function Fade({ children }) {
   return (
      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, ease: EASE_OUT }}>
         {children}
      </motion.span>
   );
}

/* ---------- helpers ---------- */

const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Always returns exactly n days ending today. Days the server did not send count as 0 minutes.
function fillDays(days, n) {
   const byDate = {};
   (days || []).forEach((d) => { byDate[d.date] = Number(d.minutes) || 0; });
   const today = new Date();
   const out = [];
   for (let i = n - 1; i >= 0; i -= 1) {
      const date = dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i));
      out.push({ date, minutes: byDate[date] || 0 });
   }
   return out;
}

const fmtMinutes = (m) => {
   const v = Math.round(m);
   if (v < 60) return `${v}m`;
   const h = Math.floor(v / 60);
   const r = v % 60;
   return r ? `${h}h ${r}m` : `${h}h`;
};

// Today with no study yet does not break the streak until midnight
function currentStreak(days) {
   let i = days.length - 1;
   if (i >= 0 && days[i].minutes === 0) i -= 1;
   let s = 0;
   while (i >= 0 && days[i].minutes > 0) { s += 1; i -= 1; }
   return s;
}

function longestStreak(days) {
   let best = 0;
   let run = 0;
   days.forEach((d) => {
      run = d.minutes > 0 ? run + 1 : 0;
      best = Math.max(best, run);
   });
   return best;
}

const timeAgo = (value) => {
   const s = (Date.now() - new Date(value).getTime()) / 1000;
   if (!Number.isFinite(s)) return '';
   if (s < 60) return 'just now';
   if (s < 3600) return `${Math.floor(s / 60)}m ago`;
   if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
   if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
   return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const initialsOf = (name = '') =>
   name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

// One failing endpoint should never break the whole dashboard
const get = (path) => apiFetch(path).then((r) => (r.ok ? r.json() : null)).catch(() => null);

const statusOf = (c) => {
   if (c.progress >= 100) return { key: 'done', label: 'Completed', cls: TONE.green };
   if (c.progress > 0) return { key: 'progress', label: 'In progress', cls: TONE.brand };
   return { key: 'new', label: 'Not started', cls: 'text-[color:var(--d-muted)]' };
};

function useOutside(ref, onOutside, active) {
   useEffect(() => {
      if (!active) return undefined;
      const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onOutside(); };
      document.addEventListener('mousedown', handler);
      return () => document.removeEventListener('mousedown', handler);
   }, [ref, onOutside, active]);
}

/* ---------- small building blocks ---------- */

function Icon({ name, size = 18 }) {
   return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
         <path d={ICONS[name]} />
      </svg>
   );
}

function Panel({ title, subtitle, action, className = '', children }) {
   return (
      <motion.section variants={rise} className={`d-card p-6 ${className}`}>
         {(title || action) && (
            <header className="mb-5 flex items-start justify-between gap-3">
               <div className="min-w-0">
                  <h2 className="text-base font-semibold">{title}</h2>
                  {subtitle && <p className="d-muted mt-0.5 text-xs">{subtitle}</p>}
               </div>
               {action}
            </header>
         )}
         {children}
      </motion.section>
   );
}

function StatTile({ label, value, hint, hintTone, aside }) {
   return (
      <motion.div variants={rise} className="d-card flex items-center justify-between gap-3 p-6">
         <div className="min-w-0">
            <p className="d-muted text-xs font-medium">{label}</p>
            <p className="d-mono mt-1.5 truncate text-2xl font-semibold tracking-tight">{value}</p>
            {hint && <p className={`mt-1.5 text-xs ${hintTone ? TONE[hintTone] : 'd-muted'}`}>{hint}</p>}
         </div>
         {aside}
      </motion.div>
   );
}

function Empty({ text, children }) {
   return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-[color:var(--d-line)] p-6 text-sm">
         <p className="d-muted">{text}</p>
         {children}
      </div>
   );
}

function Segmented({ options, value, onChange, label }) {
   const id = useId();
   return (
      <div role="group" aria-label={label} className="d-btn flex flex-wrap p-0.5 text-xs">
         {options.map((o) => {
            const on = value === o.value;
            return (
               <motion.button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange(o.value)}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING}
                  className={`relative rounded-lg px-3 py-1.5 font-medium transition-colors duration-150 ${on ? 'text-white' : 'd-muted hover:text-[color:var(--d-text)]'}`}
               >
                  {on && (
                     <motion.span
                        layoutId={`seg-${id}`}
                        transition={SPRING}
                        className="absolute inset-0 rounded-lg bg-[color:var(--d-brand)]"
                     />
                  )}
                  <span className="relative z-10">{o.label}</span>
               </motion.button>
            );
         })}
      </div>
   );
}

function Switch({ checked, onChange, label }) {
   return (
      <button
         type="button"
         role="switch"
         aria-checked={checked}
         aria-label={label}
         onClick={() => onChange(!checked)}
         className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-150 ${checked ? 'bg-[color:var(--d-brand)]' : 'bg-[color:var(--d-track)]'}`}
      >
         <motion.span
            className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white"
            animate={{ x: checked ? 20 : 0 }}
            transition={SPRING}
         />
      </button>
   );
}

function CourseCard({ c, onCertificate, onSelect }) {
   const st = statusOf(c);
   const done = st.key === 'done';
   return (
      <motion.article variants={rise} className="d-card d-card-hover flex flex-col gap-5 p-6">
         <div className="flex items-start gap-4">
            <Ring value={c.progress} size={72} thickness={8} tone={c.progress >= 100 ? 'green' : 'brand'} />
            <div className="min-w-0 flex-1">
               <p className="d-mono text-xs font-medium text-[color:var(--d-brand)]">Course {c.code}</p>
               <h3 className="mt-0.5 truncate text-base font-bold">{c.name}</h3>
               <p className="d-muted mt-0.5 text-xs"><span className="d-mono">{c.completedCount} / {c.totalLessons}</span> lessons</p>
            </div>
            <motion.span
               initial={done ? { scale: 0.85 } : false}
               animate={done ? { scale: [0.85, 1.05, 1] } : { scale: 1 }}
               transition={{ duration: 0.35, ease: EASE_OUT }}
               className={`shrink-0 rounded-full border border-[color:var(--d-line)] px-2.5 py-1 text-[11px] font-semibold ${st.cls}`}
            >
               {st.label}
            </motion.span>
         </div>
         {c.description && <p className="d-muted line-clamp-2 text-sm leading-relaxed">{c.description}</p>}
         <div className="mt-auto flex items-center justify-between gap-2">
            <button
               type="button"
               onClick={() => onSelect(c.code)}
               className={`${c.progress >= 100 ? 'd-btn' : 'd-primary'} h-9 px-4 text-sm font-semibold`}
            >
               {c.progress >= 100 ? 'Review course →' : c.progress > 0 ? 'Continue learning →' : 'Start course →'}
            </button>
            {c.progress >= 100 && (
               <button type="button" onClick={() => onCertificate(c.code)} className="d-btn h-9 px-3 text-xs font-semibold">
                  View certificate
               </button>
            )}
         </div>
      </motion.article>
   );
}
/* ---------- page ---------- */

export default function Home() {
   const { user, logout } = useAuth();
   const navigate = useNavigate();

   const [activeTab, setActiveTab] = useState('home');
   const [selectedCourseCode, setSelectedCourseCode] = useState(null);
   const [sidebarOpen, setSidebarOpen] = useState(true);
   const [overview, setOverview] = useState({ enrolledCount: 0, completedCount: 0, inProgressCount: 0, overallProgress: 0 });
   const [courses, setCourses] = useState([]);
   const [loading, setLoading] = useState(true);
   const [loadError, setLoadError] = useState(false);
   const [attempt, setAttempt] = useState(0);

   const [courseFilter, setCourseFilter] = useState('all');
   const [communityFilter, setCommunityFilter] = useState('all');
   const [posts, setPosts] = useState([]);

   const [notes, setNotes] = useState([]);
   const [noteForm, setNoteForm] = useState({ courseCode: '', lessonIndex: 0, notes: '', codeSnippet: '', language: 'java' });
   const [noteSaved, setNoteSaved] = useState(false);

   const [todos, setTodos] = useState([]);
   const [todoTitle, setTodoTitle] = useState('');
   const [todoFilter, setTodoFilter] = useState('all');

   const [prefs, setPrefs] = useState(() => ({ theme: localStorage.getItem('dashTheme') || 'dark', emailNotifications: true }));
   const [coachTips, setCoachTips] = useState([]);
   const [certificate, setCertificate] = useState(null);

   // null means the backend has not sent this data (yet), so the cards show an honest empty state
   const [activity, setActivity] = useState(null);
   const [notifs, setNotifs] = useState(null);
   const [range, setRange] = useState(7);

   const [query, setQuery] = useState('');
   const [searchOpen, setSearchOpen] = useState(false);
   const [bellOpen, setBellOpen] = useState(false);
   const searchRef = useRef(null);
   const inputRef = useRef(null);
   const bellRef = useRef(null);

   const closeSearch = useCallback(() => setSearchOpen(false), []);
   const closeBell = useCallback(() => setBellOpen(false), []);
   useOutside(searchRef, closeSearch, searchOpen);
   useOutside(bellRef, closeBell, bellOpen);

   /* ----- load everything from the backend ----- */
   useEffect(() => {
      let active = true;
      setLoading(true);
      setLoadError(false);
      const tz = encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata');
      Promise.all([
         get('/lms/dashboard/overview'),
         get('/lms/dashboard/courses'),
         get('/lms/notes'),
         get('/lms/todos'),
         get('/lms/users/preferences'),
         get('/lms/dashboard/ai-coach'),
         get(`/lms/dashboard/activity?days=84&tz=${tz}`),
         get('/lms/notifications'),
      ])
         .then(([ov, cs, nt, td, pf, ai, act, nf]) => {
            if (!active) return;
            if (!ov && !cs) { setLoadError(true); return; }
            if (ov?.overview) setOverview(ov.overview);
            if (cs?.courses) {
               setCourses(cs.courses);
               if (cs.courses.length > 0) setNoteForm((f) => ({ ...f, courseCode: String(cs.courses[0].code) }));
            }
            if (nt?.notes) setNotes(nt.notes);
            if (td?.todos) setTodos(td.todos);
            if (pf?.preferences) {
               const next = { theme: 'dark', emailNotifications: true, ...pf.preferences };
               setPrefs(next);
               localStorage.setItem('dashTheme', next.theme);
            }
            if (ai?.tips) setCoachTips(ai.tips);
            setActivity(act && Array.isArray(act.days) ? act : null);
            setNotifs(nf && Array.isArray(nf.notifications) ? nf.notifications : null);
         })
         .finally(() => { if (active) setLoading(false); });
      return () => { active = false; };
   }, [attempt]);

   const loadCommunity = useCallback(async () => {
      const qs = communityFilter !== 'all' ? `?courseCode=${communityFilter}` : '';
      const data = await get(`/lms/dashboard/community${qs}`);
      setPosts(data?.posts || []);
   }, [communityFilter]);

   useEffect(() => {
      if (activeTab === 'community') loadCommunity();
   }, [activeTab, loadCommunity]);

   // Notifications: check again every minute while the tab is open
   const notifsOn = notifs !== null;
   useEffect(() => {
      if (!notifsOn) return undefined;
      const id = setInterval(async () => {
         if (document.visibilityState !== 'visible') return;
         const d = await get('/lms/notifications');
         if (d && Array.isArray(d.notifications)) setNotifs(d.notifications);
      }, 60000);
      return () => clearInterval(id);
   }, [notifsOn]);

   // Ctrl or Cmd + K focuses the search box
   useEffect(() => {
      const handler = (e) => {
         if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            inputRef.current?.focus();
         }
      };
      window.addEventListener('keydown', handler);
      return () => window.removeEventListener('keydown', handler);
   }, []);

   useEffect(() => {
      if (!certificate) return undefined;
      const handler = (e) => { if (e.key === 'Escape') setCertificate(null); };
      window.addEventListener('keydown', handler);
      return () => window.removeEventListener('keydown', handler);
   }, [certificate]);

   /* ----- actions ----- */
   const updatePrefs = async (next) => {
      setPrefs(next);
      localStorage.setItem('dashTheme', next.theme);
      await apiFetch('/lms/users/preferences', { method: 'PATCH', body: JSON.stringify(next) });
   };

   const handleSaveNote = async (e) => {
      e.preventDefault();
      if (!noteForm.courseCode) return;
      const res = await apiFetch('/lms/notes', { method: 'POST', body: JSON.stringify(noteForm) });
      if (res.ok) {
         const data = await res.json();
         if (data.note) setNotes((prev) => [data.note, ...prev.filter((n) => n._id !== data.note._id)]);
         setNoteForm((f) => ({ ...f, notes: '', codeSnippet: '' }));
         setNoteSaved(true);
         setTimeout(() => setNoteSaved(false), 2000);
      }
   };

   const handleAddTodo = async (e) => {
      e.preventDefault();
      if (!todoTitle.trim()) return;
      const res = await apiFetch('/lms/todos', { method: 'POST', body: JSON.stringify({ title: todoTitle }) });
      if (res.ok) {
         const data = await res.json();
         if (data.todo) setTodos((prev) => [data.todo, ...prev]);
         setTodoTitle('');
      }
   };

   const toggleTodo = async (todo) => {
      const res = await apiFetch(`/lms/todos/${todo._id}`, { method: 'PATCH', body: JSON.stringify({ completed: !todo.completed }) });
      if (res.ok) setTodos((prev) => prev.map((t) => (t._id === todo._id ? { ...t, completed: !t.completed } : t)));
   };

   const deleteTodo = async (id) => {
      const res = await apiFetch(`/lms/todos/${id}`, { method: 'DELETE' });
      if (res.ok) setTodos((prev) => prev.filter((t) => t._id !== id));
   };

   const openCertificate = async (courseCode) => {
      const res = await apiFetch(`/lms/certificates/${courseCode}`);
      if (res.ok) {
         const data = await res.json();
         if (data.certificate) setCertificate(data.certificate);
      }
   };

   const markAllRead = async () => {
      setNotifs((list) => (list || []).map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
      await apiFetch('/lms/notifications/read', { method: 'POST', body: JSON.stringify({ all: true }) });
   };

   const handleLogout = () => {
      logout();
      navigate('/login');
   };

   /* ----- numbers shown on screen (all derived from backend data) ----- */
   const theme = prefs.theme === 'light' ? 'light' : 'dark';
   const firstName = (user?.name || 'Learner').split(' ')[0];
   const hour = new Date().getHours();
   const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

   const enrolled = overview.enrolledCount || courses.length;
   const completed = overview.completedCount;
   const inProgress = overview.inProgressCount;
   const notStarted = Math.max(enrolled - completed - inProgress, 0);
   const statusSegments = [
      { label: 'Completed', value: completed, tone: 'green' },
      { label: 'In progress', value: inProgress, tone: 'brand' },
      { label: 'Not started', value: notStarted, tone: 'muted' },
   ];

   const days84 = useMemo(() => fillDays(activity?.days, 84), [activity]);
   const weekMinutes = days84.slice(-7).reduce((s, d) => s + d.minutes, 0);
   const prevWeekMinutes = days84.slice(-14, -7).reduce((s, d) => s + d.minutes, 0);
   const delta = prevWeekMinutes > 0 ? Math.round(((weekMinutes - prevWeekMinutes) / prevWeekMinutes) * 100) : null;
   const streak = typeof activity?.streak === 'number' ? activity.streak : currentStreak(days84);
   const bestStreak = typeof activity?.bestStreak === 'number' ? activity.bestStreak : longestStreak(days84);
   const activeDays = days84.filter((d) => d.minutes > 0).length;

   const barData = useMemo(
      () =>
         days84.slice(-range).map((d) => {
            const dt = new Date(`${d.date}T00:00:00`);
            return {
               label: range === 7 ? dt.toLocaleDateString('en-IN', { weekday: 'short' }) : String(dt.getDate()),
               tip: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
               value: d.minutes,
            };
         }),
      [days84, range]
   );
   const rangeTotal = barData.reduce((s, d) => s + d.value, 0);

   const byProgress = useMemo(() => [...courses].sort((a, b) => b.progress - a.progress), [courses]);
   const nextCourse = courses.find((c) => c.progress > 0 && c.progress < 100) || courses.find((c) => c.progress === 0);

   const doneTodos = todos.filter((t) => t.completed).length;
   const pendingTodos = todos.filter((t) => !t.completed);
   const todoPct = todos.length ? Math.round((doneTodos / todos.length) * 100) : 0;
   const shownTodos = todos.filter((t) => (todoFilter === 'open' ? !t.completed : todoFilter === 'done' ? t.completed : true));

   const notesByCourse = useMemo(() => {
      const counts = {};
      notes.forEach((n) => { counts[n.courseCode] = (counts[n.courseCode] || 0) + 1; });
      const max = Math.max(1, ...Object.values(counts));
      return Object.entries(counts).map(([code, count]) => ({
         key: code,
         label: courses.find((c) => String(c.code) === String(code))?.name || `Course ${code}`,
         value: (count / max) * 100,
         right: `${count} ${count === 1 ? 'note' : 'notes'}`,
         tone: 'blue',
      }));
   }, [notes, courses]);

   const filteredCourses = courses.filter((c) => courseFilter === 'all' || statusOf(c).key === courseFilter);
   const countOf = (key) => courses.filter((c) => statusOf(c).key === key).length;

   const unread = (notifs || []).filter((n) => !n.readAt).length;

   const results = useMemo(() => {
      const q = query.trim().toLowerCase();
      if (!q) return [];
      const out = [];
      courses
         .filter((c) => `${c.name} ${c.code}`.toLowerCase().includes(q))
         .slice(0, 4)
         .forEach((c) => out.push({ key: `c${c.code}`, type: 'Course', label: c.name, run: () => navigate(`/course/${c.code}`) }));
      notes
         .filter((n) => `${n.notes || ''} ${n.codeSnippet || ''}`.toLowerCase().includes(q))
         .slice(0, 3)
         .forEach((n) => out.push({ key: `n${n._id}`, type: 'Note', label: (n.notes || n.codeSnippet || '').slice(0, 60), run: () => setActiveTab('notes') }));
      todos
         .filter((t) => t.title.toLowerCase().includes(q))
         .slice(0, 3)
         .forEach((t) => out.push({ key: `t${t._id}`, type: 'Task', label: t.title, run: () => setActiveTab('todos') }));
      return out;
   }, [query, courses, notes, todos, navigate]);

   /* ----- render ----- */
   return (
      <MotionConfig reducedMotion="user">
         <div className="dash flex min-h-screen" data-theme={theme}>
            <style>{css}</style>

            {/* Sidebar (desktop) */}
            <aside className={`d-side no-print sticky top-0 hidden h-screen shrink-0 flex-col justify-between border-r border-[color:var(--d-line)] md:flex ${sidebarOpen ? 'w-60' : 'w-[76px]'}`}>
               <div>
                  <div className="flex h-16 items-center justify-between gap-2 border-b border-[color:var(--d-line)] px-4">
                     <span className="d-display flex items-center gap-2.5 font-bold tracking-tight text-[color:var(--d-text)]">
                        <span className="d-primary flex h-8 w-8 items-center justify-center text-xs">SS</span>
                        {sidebarOpen && <Fade>Sneak Smart</Fade>}
                     </span>
                     {sidebarOpen && (
                        <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Collapse sidebar" className="d-side-item rounded-md p-1.5">
                           <Icon name="left" size={16} />
                        </button>
                     )}
                  </div>
                  {!sidebarOpen && (
                     <button type="button" onClick={() => setSidebarOpen(true)} aria-label="Expand sidebar" className="d-side-item mx-auto mt-3 flex rounded-md p-1.5">
                        <Icon name="right" size={16} />
                     </button>
                  )}
                  <nav className="space-y-1 p-3" aria-label="Dashboard">
                     {NAV_ITEMS.map((item) => {
                        const on = activeTab === item.id;
                        return (
                           <motion.button
                              key={item.id}
                              type="button"
                              title={item.label}
                              aria-current={on ? 'page' : undefined}
                              onClick={() => setActiveTab(item.id)}
                              whileTap={{ scale: 0.98 }}
                              transition={SPRING}
                              className={`d-side-item relative flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium ${on ? 'on' : ''} ${sidebarOpen ? '' : 'justify-center'}`}
                           >
                              {on && (
                                 <motion.span
                                    layoutId="side-pill"
                                    transition={SPRING}
                                    className="absolute inset-0 rounded-lg bg-[color:var(--d-brand-soft)]"
                                 />
                              )}
                              <span className="relative z-10 flex items-center gap-3">
                                 <Icon name={item.icon} />
                                 {sidebarOpen && <Fade>{item.label}</Fade>}
                              </span>
                           </motion.button>
                        );
                     })}
                     {user?.role === 'admin' && (
                        <Link to="/admin/orders" className={`d-side-item flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[color:var(--d-brand)] ${sidebarOpen ? '' : 'justify-center'}`}>
                           <Icon name="sliders" />
                           {sidebarOpen && <Fade>Admin Orders</Fade>}
                        </Link>
                     )}
                  </nav>
               </div>
               <div className="border-t border-[color:var(--d-line)] p-3">
                  <button type="button" onClick={handleLogout} className={`d-side-item flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${sidebarOpen ? '' : 'justify-center'}`}>
                     <Icon name="logout" />
                     {sidebarOpen && <Fade>Log out</Fade>}
                  </button>
               </div>
            </aside>

            {/* Bottom bar (phones) */}
            <nav className="d-side no-print fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-[color:var(--d-line)] p-2 md:hidden" aria-label="Dashboard">
               {NAV_ITEMS.map((item) => {
                  const on = activeTab === item.id;
                  return (
                     <motion.button
                        key={item.id}
                        type="button"
                        aria-label={item.label}
                        aria-current={on ? 'page' : undefined}
                        onClick={() => setActiveTab(item.id)}
                        whileTap={{ scale: 0.98 }}
                        transition={SPRING}
                        className={`d-side-item relative rounded-lg p-2.5 ${on ? 'on' : ''}`}
                     >
                        {on && (
                           <motion.span
                              layoutId="bar-pill"
                              transition={SPRING}
                              className="absolute inset-0 rounded-lg bg-[color:var(--d-brand-soft)]"
                           />
                        )}
                        <span className="relative z-10 flex"><Icon name={item.icon} /></span>
                     </motion.button>
                  );
               })}
            </nav>

            <main className="no-print min-w-0 flex-1 px-4 pb-24 pt-6 md:px-8 md:pb-12 md:pt-8">
               <div className="mx-auto w-full max-w-7xl">
                  {/* Top bar */}
                  <header className="mb-8 flex flex-wrap items-center gap-3">
                     <div className="min-w-0 flex-1 basis-60">
                        <h1 className="truncate text-2xl font-bold md:text-3xl">{greeting}, {firstName}</h1>
                        <p className="d-muted mt-1 text-sm">{SUBTITLES[activeTab]}</p>
                     </div>

                     <div ref={searchRef} className="relative w-full sm:w-72">
                        <label htmlFor="dash-search" className="sr-only">Search courses, notes and tasks</label>
                        <span className="d-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"><Icon name="search" size={16} /></span>
                        <input
                           id="dash-search"
                           ref={inputRef}
                           type="search"
                           value={query}
                           autoComplete="off"
                           placeholder="Search courses, notes, tasks"
                           onChange={(e) => { setQuery(e.target.value); setSearchOpen(true); }}
                           onFocus={() => setSearchOpen(true)}
                           onKeyDown={(e) => { if (e.key === 'Escape') { setSearchOpen(false); e.currentTarget.blur(); } }}
                           className="d-input h-10 w-full pl-9 pr-14 text-sm"
                        />
                        <kbd className="d-mono d-muted pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[color:var(--d-line)] px-1.5 text-[10px] sm:block">Ctrl K</kbd>
                        <AnimatePresence>
                           {searchOpen && query.trim() && (
                              <motion.div
                                 key="search-results"
                                 initial={{ opacity: 0, y: -4 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 exit={{ opacity: 0, y: -4 }}
                                 transition={{ duration: 0.18, ease: EASE_OUT }}
                                 className="d-card d-pop absolute left-0 right-0 top-12 z-30 p-1.5"
                              >
                                 {results.length === 0 ? (
                                    <p className="d-muted px-3 py-2 text-sm">No matches</p>
                                 ) : (
                                    results.map((r) => (
                                       <button
                                          key={r.key}
                                          type="button"
                                          onClick={() => { r.run(); setSearchOpen(false); setQuery(''); }}
                                          className="d-hover flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm"
                                       >
                                          <span className="truncate">{r.label}</span>
                                          <span className="d-muted shrink-0 text-xs">{r.type}</span>
                                       </button>
                                    ))
                                 )}
                              </motion.div>
                           )}
                        </AnimatePresence>
                     </div>

                     {notifs !== null && (
                        <div ref={bellRef} className="relative">
                           <button
                              type="button"
                              onClick={() => setBellOpen((v) => !v)}
                              aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
                              aria-expanded={bellOpen}
                              className="d-btn relative flex h-10 w-10 items-center justify-center"
                           >
                              <Icon name="bell" />
                              {unread > 0 && (
                                 <motion.span
                                    key={unread}
                                    initial={{ scale: 0.85 }}
                                    animate={{ scale: 1 }}
                                    transition={SPRING}
                                    className="d-primary d-mono absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px]"
                                 >
                                    {unread > 9 ? '9+' : unread}
                                 </motion.span>
                              )}
                           </button>
                           <AnimatePresence>
                              {bellOpen && (
                                 <motion.div
                                    key="bell-menu"
                                    initial={{ opacity: 0, y: -4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{ duration: 0.18, ease: EASE_OUT }}
                                    className="d-card d-pop absolute right-0 top-12 z-30 w-80 max-w-[85vw]"
                                 >
                                    <div className="flex items-center justify-between border-b border-[color:var(--d-line)] px-4 py-3">
                                       <h2 className="text-sm font-semibold">Notifications</h2>
                                       {unread > 0 && (
                                          <button type="button" onClick={markAllRead} className="text-xs font-semibold text-[color:var(--d-brand)] hover:underline">Mark all read</button>
                                       )}
                                    </div>
                                    <ul className="max-h-80 overflow-y-auto" aria-live="polite">
                                       {notifs.length === 0 && <li className="d-muted px-4 py-6 text-center text-sm">You are all caught up.</li>}
                                       {notifs.map((n) => {
                                          const body = (
                                             <>
                                                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.readAt ? 'bg-transparent' : 'bg-[color:var(--d-brand)]'}`} />
                                                <span className="min-w-0">
                                                   <span className="block text-sm font-medium">{n.title}</span>
                                                   {n.body && <span className="d-muted line-clamp-2 block text-xs">{n.body}</span>}
                                                   <span className="d-muted mt-0.5 block text-[11px]">{timeAgo(n.createdAt)}</span>
                                                </span>
                                             </>
                                          );
                                          return (
                                             <li key={n._id} className="border-b border-[color:var(--d-line)] last:border-0">
                                                {n.link ? (
                                                   <Link to={n.link} onClick={() => setBellOpen(false)} className="d-hover flex gap-3 px-4 py-3">{body}</Link>
                                                ) : (
                                                   <div className="flex gap-3 px-4 py-3">{body}</div>
                                                )}
                                             </li>
                                          );
                                       })}
                                    </ul>
                                 </motion.div>
                              )}
                           </AnimatePresence>
                        </div>
                     )}

                     <button
                        type="button"
                        onClick={() => updatePrefs({ ...prefs, theme: theme === 'dark' ? 'light' : 'dark' })}
                        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                        className="d-btn flex h-10 w-10 items-center justify-center"
                     >
                        <motion.span
                           key={theme}
                           initial={{ opacity: 0, rotate: -30 }}
                           animate={{ opacity: 1, rotate: 0 }}
                           transition={{ duration: 0.25, ease: EASE_OUT }}
                           className="flex"
                        >
                           <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
                        </motion.span>
                     </button>

                     <Link to="/courses" className="d-btn hidden h-10 items-center px-4 text-sm font-medium lg:inline-flex">Browse courses</Link>
                  </header>

                  {loading ? (
                     <div className="grid gap-6 lg:grid-cols-3" aria-busy="true">
                        <div className="d-skel h-40 lg:col-span-3" />
                        <div className="d-skel h-28" /><div className="d-skel h-28" /><div className="d-skel h-28" />
                        <div className="d-skel h-72 lg:col-span-2" /><div className="d-skel h-72" />
                        <div className="d-skel h-60 lg:col-span-2" /><div className="d-skel h-60" />
                     </div>
                  ) : loadError ? (
                     <div className="d-card mx-auto max-w-md p-8 text-center" role="alert">
                        <h2 className="text-lg font-semibold">We could not load your dashboard</h2>
                        <p className="d-muted mt-2 text-sm">Check your connection and try again.</p>
                        <button type="button" onClick={() => setAttempt((n) => n + 1)} className="d-primary mt-6 h-10 px-6 text-sm">Try again</button>
                     </div>
                  ) : (
                     <>
                        {/* ---------- Home ---------- */}
                        {activeTab === 'home' && (
                           <Stage className="grid gap-6 lg:grid-cols-3">
                              {/* Hero: the main action */}
                              <motion.section variants={rise} className="d-hero flex flex-col gap-6 p-6 md:flex-row md:items-center md:p-8 lg:col-span-3">
                                 {nextCourse ? (
                                    <>
                                       <Ring value={nextCourse.progress} size={96} thickness={10} />
                                       <div className="min-w-0 flex-1">
                                          <p className="d-muted text-xs font-semibold uppercase tracking-wider">Continue learning</p>
                                          <h2 className="mt-1.5 truncate text-2xl font-bold">{nextCourse.name}</h2>
                                          <p className="d-muted mt-1 text-sm">
                                             <span className="d-mono">{nextCourse.completedCount} / {nextCourse.totalLessons}</span> lessons
                                          </p>
                                       </div>
                                       <Link to={`/course/${nextCourse.code}`} className="d-primary inline-flex h-12 items-center justify-center px-7 text-sm">
                                          {nextCourse.progress > 0 ? 'Resume course' : 'Start course'}
                                       </Link>
                                    </>
                                 ) : (
                                    <div className="w-full">
                                       <p className="d-muted mb-3 text-xs font-semibold uppercase tracking-wider">Continue learning</p>
                                       <Empty text={courses.length > 0 ? 'You have completed every course. Browse for your next one.' : 'Nothing to continue yet.'}>
                                          <Link to="/courses" className="d-primary inline-flex h-9 items-center px-4 text-sm">Explore courses</Link>
                                       </Empty>
                                    </div>
                                 )}
                              </motion.section>

                              <motion.div variants={container} className="grid grid-cols-2 gap-6 lg:col-span-3 lg:grid-cols-4">
                                 <StatTile label="Enrolled courses" value={enrolled} hint={`${inProgress} in progress`} />
                                 <StatTile
                                    label="Overall progress"
                                    value={`${overview.overallProgress}%`}
                                    hint={`${completed} completed`}
                                    aside={<Ring value={overview.overallProgress} size={56} thickness={7} tone="green" showLabel={false} />}
                                 />
                                 <StatTile
                                    label="Learning this week"
                                    value={activity ? fmtMinutes(weekMinutes) : '—'}
                                    hint={activity ? (delta === null ? 'Keep it going' : `${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}% vs last week`) : 'Not tracked yet'}
                                    hintTone={activity && delta !== null ? (delta >= 0 ? 'green' : 'amber') : undefined}
                                    aside={activity ? <div className="w-20"><Sparkline values={days84.slice(-7).map((d) => d.minutes)} /></div> : null}
                                 />
                                 <StatTile
                                    label="Current streak"
                                    value={activity ? `${streak} ${streak === 1 ? 'day' : 'days'}` : '—'}
                                    hint={activity ? `Best: ${bestStreak} ${bestStreak === 1 ? 'day' : 'days'}` : 'Not tracked yet'}
                                    aside={activity ? <span className={TONE.amber}><Icon name="flame" size={30} /></span> : null}
                                 />
                              </motion.div>

                              <Panel
                                 className="lg:col-span-2"
                                 title="Learning time"
                                 subtitle={activity ? `${fmtMinutes(rangeTotal)} in the last ${range} days` : undefined}
                                 action={activity && <Segmented label="Time range" value={range} onChange={setRange} options={[{ value: 7, label: '7 days' }, { value: 30, label: '30 days' }]} />}
                              >
                                 {activity ? (
                                    <BarChart data={barData} unit="min" />
                                 ) : (
                                    <Empty text="Study time is not tracked yet. As soon as your backend sends daily study minutes, this chart fills in by itself." />
                                 )}
                              </Panel>

                              <Panel title="Course status" subtitle="Across all your courses">
                                 <div className="flex flex-col items-center gap-6">
                                    <Donut segments={statusSegments} centerValue={enrolled} centerLabel={enrolled === 1 ? 'course' : 'courses'} />
                                    <ul className="w-full space-y-2.5 text-sm">
                                       {statusSegments.map((s) => (
                                          <li key={s.label} className="flex items-center justify-between">
                                             <span className="flex items-center gap-2">
                                                <span className={`h-2.5 w-2.5 rounded-full bg-current ${TONE[s.tone]}`} />
                                                {s.label}
                                             </span>
                                             <span className="d-mono font-semibold">{s.value}</span>
                                          </li>
                                       ))}
                                    </ul>
                                 </div>
                              </Panel>

                              <Panel
                                 className="lg:col-span-2"
                                 title="Progress by course"
                                 subtitle="Lessons finished in each course"
                                 action={courses.length > 0 && <button type="button" onClick={() => setActiveTab('courses')} className="text-xs font-semibold text-[color:var(--d-brand)] hover:underline">View all</button>}
                              >
                                 {courses.length === 0 ? (
                                    <Empty text="You are not enrolled in any course yet.">
                                       <Link to="/courses" className="d-primary inline-flex h-9 items-center px-4 text-sm">Explore courses</Link>
                                    </Empty>
                                 ) : (
                                    <HBars
                                       items={byProgress.slice(0, 6).map((c) => ({
                                          key: c.code,
                                          label: c.name,
                                          value: c.progress,
                                          right: `${c.completedCount}/${c.totalLessons} lessons · ${c.progress}%`,
                                          tone: c.progress >= 100 ? 'green' : 'brand',
                                       }))}
                                    />
                                 )}
                              </Panel>

                              <Panel
                                 title="Study to-dos"
                                 subtitle={todos.length ? `${doneTodos} of ${todos.length} done` : undefined}
                                 action={<button type="button" onClick={() => setActiveTab('todos')} className="text-xs font-semibold text-[color:var(--d-brand)] hover:underline">Open</button>}
                              >
                                 {todos.length === 0 ? (
                                    <Empty text="No tasks yet. Add one to plan your next study session.">
                                       <button type="button" onClick={() => setActiveTab('todos')} className="d-primary h-9 px-4 text-sm">Add a task</button>
                                    </Empty>
                                 ) : (
                                    <div className="flex items-center gap-5">
                                       <Ring value={todoPct} size={88} thickness={10} tone="blue" />
                                       <ul className="min-w-0 flex-1 space-y-2.5 text-sm">
                                          {pendingTodos.slice(0, 3).map((t) => (
                                             <li key={t._id} className="flex items-center gap-2">
                                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--d-brand)]" />
                                                <span className="truncate">{t.title}</span>
                                             </li>
                                          ))}
                                          {pendingTodos.length === 0 && <li className="d-muted">All done. Nice work.</li>}
                                       </ul>
                                    </div>
                                 )}
                              </Panel>

                              <Panel className="lg:col-span-3" title="Study activity" subtitle={activity ? `${activeDays} active days in the last 12 weeks` : undefined}>
                                 {activity ? <Heatmap days={days84} /> : <Empty text="Your daily study activity will show up here once it is tracked." />}
                              </Panel>

                              {coachTips.length > 0 && (
                                 <motion.section variants={rise} className="d-tint p-6 lg:col-span-3">
                                    <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[color:var(--d-brand)]">AI Performance Coach</h2>
                                    <ul className="space-y-2 text-sm leading-relaxed">
                                       {coachTips.map((tip, idx) => <li key={idx}>• {tip}</li>)}
                                    </ul>
                                 </motion.section>
                              )}
                           </Stage>
                        )}

                        {/* ---------- My Courses ---------- */}
                        {activeTab === 'courses' && (
                           selectedCourseCode !== null ? (
                              <CourseWorkspace
                                 courseCode={selectedCourseCode}
                                 onBack={() => setSelectedCourseCode(null)}
                              />
                           ) : (
                              <section>
                                 <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                    <Segmented
                                       label="Filter courses"
                                       value={courseFilter}
                                       onChange={setCourseFilter}
                                       options={[
                                          { value: 'all', label: `All (${courses.length})` },
                                          { value: 'progress', label: `In progress (${countOf('progress')})` },
                                          { value: 'done', label: `Completed (${countOf('done')})` },
                                          { value: 'new', label: `Not started (${countOf('new')})` },
                                       ]}
                                    />
                                    <Link to="/courses" className="d-btn inline-flex h-9 items-center px-4 text-sm font-medium">Browse all courses</Link>
                                 </div>
                                 {courses.length === 0 ? (
                                    <Empty text="You are not enrolled in any courses yet.">
                                       <Link to="/courses" className="d-primary inline-flex h-9 items-center px-4 text-sm">Explore courses</Link>
                                    </Empty>
                                 ) : filteredCourses.length === 0 ? (
                                    <Empty text="No courses in this group." />
                                 ) : (
                                    <Stage key={courseFilter} className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                                       {filteredCourses.map((c) => (
                                          <CourseCard
                                             key={c.code}
                                             c={c}
                                             onCertificate={openCertificate}
                                             onSelect={setSelectedCourseCode}
                                          />
                                       ))}
                                    </Stage>
                                 )}
                              </section>
                           )
                        )}
                        {/* ---------- Community ---------- */}
                        {activeTab === 'community' && (
                           <section>
                              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                 <h2 className="text-lg font-semibold">Course community</h2>
                                 <label className="sr-only" htmlFor="community-filter">Filter by course</label>
                                 <select id="community-filter" value={communityFilter} onChange={(e) => setCommunityFilter(e.target.value)} className="d-input h-10 px-3 text-sm">
                                    <option value="all">All my courses</option>
                                    {courses.map((c) => <option key={c.code} value={String(c.code)}>{c.name} ({c.code})</option>)}
                                 </select>
                              </div>
                              {posts.length === 0 ? (
                                 <Empty text="No community posts for this course yet." />
                              ) : (
                                 <Stage className="grid gap-6 lg:grid-cols-2">
                                    {posts.map((p) => {
                                       const commentCount = p.commentsCount ?? p.comments?.length;
                                       return (
                                          <motion.article key={p._id} variants={rise} className="d-card d-card-hover p-6">
                                             <div className="mb-4 flex items-center gap-3">
                                                <span className="d-primary flex h-9 w-9 items-center justify-center text-xs">{initialsOf(p.authorName || 'Learner')}</span>
                                                <div className="min-w-0 text-xs">
                                                   <p className="truncate font-semibold">{p.authorName || 'Learner'}</p>
                                                   <p className="d-muted truncate">
                                                      {p.courseCode ? `Course ${p.courseCode}` : 'General'}
                                                      {p.createdAt ? ` · ${timeAgo(p.createdAt)}` : ''}
                                                   </p>
                                                </div>
                                             </div>
                                             <h3 className="font-semibold">{p.title || 'Discussion'}</h3>
                                             <p className="d-muted mt-1.5 line-clamp-3 text-sm leading-relaxed">{p.content || p.body}</p>
                                             {commentCount !== undefined && (
                                                <p className="d-muted mt-4 text-xs"><span className="d-mono">{commentCount}</span> {commentCount === 1 ? 'comment' : 'comments'}</p>
                                             )}
                                          </motion.article>
                                       );
                                    })}
                                 </Stage>
                              )}
                           </section>
                        )}

                        {/* ---------- Saved Notes ---------- */}
                        {activeTab === 'notes' && (
                           <Stage as="section" className="grid gap-6 lg:grid-cols-2">
                              <motion.form variants={rise} onSubmit={handleSaveNote} className="d-card space-y-4 self-start p-6">
                                 <h2 className="text-lg font-semibold">Quick note and code</h2>
                                 {courses.length === 0 ? (
                                    <Empty text="Enrol in a course to start saving notes." />
                                 ) : (
                                    <>
                                       <div className="grid grid-cols-2 gap-3">
                                          <select aria-label="Course" value={noteForm.courseCode} onChange={(e) => setNoteForm({ ...noteForm, courseCode: e.target.value })} className="d-input h-10 px-3 text-sm">
                                             {courses.map((c) => <option key={c.code} value={String(c.code)}>{c.name} ({c.code})</option>)}
                                          </select>
                                          <select aria-label="Language" value={noteForm.language} onChange={(e) => setNoteForm({ ...noteForm, language: e.target.value })} className="d-input h-10 px-3 text-sm">
                                             <option value="java">Java</option>
                                             <option value="cpp">C++</option>
                                          </select>
                                       </div>
                                       <textarea rows={4} aria-label="Lesson notes" placeholder="Write your lesson notes..." value={noteForm.notes} onChange={(e) => setNoteForm({ ...noteForm, notes: e.target.value })} className="d-input w-full p-3 text-sm leading-relaxed" />
                                       <textarea rows={4} aria-label="Code snippet" placeholder="Paste or write a code snippet..." value={noteForm.codeSnippet} onChange={(e) => setNoteForm({ ...noteForm, codeSnippet: e.target.value })} className="d-input d-mono w-full p-3 text-sm" />
                                       <div className="flex items-center gap-3">
                                          <button type="submit" className="d-primary h-10 px-5 text-sm">Save note</button>
                                          <span className="d-muted text-sm" role="status">{noteSaved ? 'Saved' : ''}</span>
                                       </div>
                                    </>
                                 )}
                              </motion.form>

                              <Stage className="space-y-6">
                                 {notesByCourse.length > 0 && (
                                    <Panel title="Notes by course" subtitle={`${notes.length} saved in total`}>
                                       <HBars items={notesByCourse} tone="blue" />
                                    </Panel>
                                 )}
                                 <motion.h2 variants={rise} className="text-lg font-semibold">Saved notes (<span className="d-mono">{notes.length}</span>)</motion.h2>
                                 {notes.length === 0 ? (
                                    <Empty text="No saved notes yet." />
                                 ) : (
                                    notes.map((n) => (
                                       <motion.article key={n._id} variants={rise} className="d-card d-card-hover p-6">
                                          <p className="mb-2 text-xs font-medium text-[color:var(--d-brand)]">Course {n.courseCode} · Lesson {n.lessonIndex + 1} ({n.language})</p>
                                          {n.notes && <p className="mb-3 text-sm leading-relaxed">{n.notes}</p>}
                                          {n.codeSnippet && <pre className="d-input d-mono overflow-x-auto p-3 text-xs">{n.codeSnippet}</pre>}
                                       </motion.article>
                                    ))
                                 )}
                              </Stage>
                           </Stage>
                        )}

                        {/* ---------- To-Do ---------- */}
                        {activeTab === 'todos' && (
                           <Stage as="section" className="grid max-w-3xl gap-6">
                              <motion.div variants={rise} className="d-card flex items-center gap-5 p-6">
                                 <Ring value={todoPct} size={84} thickness={10} tone="blue" />
                                 <div>
                                    <h2 className="text-lg font-semibold">Study to-do list</h2>
                                    <p className="d-muted mt-0.5 text-sm">{todos.length ? <><span className="d-mono">{doneTodos} of {todos.length}</span> tasks done</> : 'Add your first task below.'}</p>
                                 </div>
                              </motion.div>
                              <motion.form variants={rise} onSubmit={handleAddTodo} className="flex gap-2">
                                 <label htmlFor="todo-title" className="sr-only">New task</label>
                                 <input id="todo-title" type="text" value={todoTitle} onChange={(e) => setTodoTitle(e.target.value)} placeholder="Add a study task..." className="d-input h-11 flex-1 px-3 text-sm" />
                                 <button type="submit" className="d-primary h-11 px-5 text-sm">Add</button>
                              </motion.form>
                              {todos.length > 0 && (
                                 <motion.div variants={rise} className="flex">
                                    <Segmented label="Filter tasks" value={todoFilter} onChange={setTodoFilter} options={[{ value: 'all', label: 'All' }, { value: 'open', label: 'Open' }, { value: 'done', label: 'Done' }]} />
                                 </motion.div>
                              )}
                              <ul className="space-y-3">
                                 {shownTodos.map((t) => (
                                    <motion.li key={t._id} variants={rise} className="d-card d-card-hover flex items-center justify-between gap-3 px-5 py-4">
                                       <label className="flex min-w-0 cursor-pointer items-center gap-3 text-sm">
                                          <input type="checkbox" checked={t.completed} onChange={() => toggleTodo(t)} className="peer sr-only" />
                                          <span
                                             className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-[color:var(--d-brand)] peer-focus-visible:ring-offset-2 ${t.completed ? 'border-[color:var(--d-green)] bg-[color:var(--d-green)]' : 'border-[color:var(--d-line-hover)] bg-[color:var(--d-panel)]'}`}
                                          >
                                             <AnimatePresence initial={false}>
                                                {t.completed && (
                                                   <motion.svg
                                                      key="check"
                                                      width="12"
                                                      height="12"
                                                      viewBox="0 0 24 24"
                                                      fill="none"
                                                      stroke="#fff"
                                                      strokeWidth="3.5"
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                      aria-hidden="true"
                                                      initial={{ scale: 0.85, opacity: 0 }}
                                                      animate={{ scale: [0.85, 1.05, 1], opacity: 1 }}
                                                      exit={{ scale: 0.85, opacity: 0 }}
                                                      transition={{ duration: 0.3, ease: EASE_OUT }}
                                                   >
                                                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                                                   </motion.svg>
                                                )}
                                             </AnimatePresence>
                                          </span>
                                          <span className={`truncate transition-colors duration-150 ${t.completed ? 'd-muted line-through' : ''}`}>{t.title}</span>
                                       </label>
                                       <button type="button" onClick={() => deleteTodo(t._id)} className="d-muted text-xs transition-colors duration-150 hover:text-[color:var(--d-text)]">Delete</button>
                                    </motion.li>
                                 ))}
                                 {todos.length > 0 && shownTodos.length === 0 && <li className="d-muted text-sm">Nothing in this group.</li>}
                              </ul>
                           </Stage>
                        )}

                        {/* ---------- Profile ---------- */}
                        {activeTab === 'profile' && (
                           <Stage as="section" className="grid max-w-3xl gap-6">
                              <motion.div variants={rise} className="d-card flex items-center gap-6 p-8">
                                 <span className="d-primary flex h-20 w-20 shrink-0 items-center justify-center text-2xl">{initialsOf(user?.name || 'L')}</span>
                                 <div className="min-w-0">
                                    <h2 className="truncate text-xl font-bold">{user?.name}</h2>
                                    <p className="d-muted truncate text-sm">{user?.email}</p>
                                    {user?.role && <span className="d-btn mt-3 inline-block px-2.5 py-0.5 text-xs font-semibold capitalize">{user.role}</span>}
                                 </div>
                              </motion.div>
                              <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                                 <StatTile label="Courses" value={enrolled} />
                                 <StatTile label="Completed" value={completed} />
                                 <StatTile label="Notes" value={notes.length} />
                                 <StatTile label="Tasks done" value={doneTodos} />
                              </div>
                           </Stage>
                        )}

                        {/* ---------- Settings ---------- */}
                        {activeTab === 'settings' && (
                           <motion.section
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.35, ease: EASE_OUT }}
                              className="d-card max-w-lg space-y-6 p-8 text-sm"
                           >
                              <h2 className="text-lg font-semibold">Settings and preferences</h2>
                              <div className="flex items-center justify-between gap-4">
                                 <div>
                                    <p className="font-medium">Theme</p>
                                    <p className="d-muted mt-0.5 text-xs">Saved to your account, so it follows you across devices.</p>
                                 </div>
                                 <Segmented label="Theme" value={theme} onChange={(v) => updatePrefs({ ...prefs, theme: v })} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} />
                              </div>
                              <div className="border-t border-[color:var(--d-line)]" />
                              <div className="flex items-center justify-between gap-4">
                                 <div>
                                    <p className="font-medium">Email notifications</p>
                                    <p className="d-muted mt-0.5 text-xs">Updates about your courses and doubts.</p>
                                 </div>
                                 <Switch label="Email notifications" checked={!!prefs.emailNotifications} onChange={(v) => updatePrefs({ ...prefs, emailNotifications: v })} />
                              </div>
                           </motion.section>
                        )}
                     </>
                  )}
               </div>
            </main>

            {/* Certificate */}
            <AnimatePresence>
               {certificate && (
                  <motion.div
                     key="certificate"
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     exit={{ opacity: 0 }}
                     transition={{ duration: 0.2, ease: EASE_OUT }}
                     className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6"
                     role="dialog"
                     aria-modal="true"
                     aria-label="Certificate of completion"
                  >
                     <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                        className="cert-print d-card w-full max-w-lg border-2 !border-[color:var(--d-brand)] p-8 text-center md:p-10"
                     >
                        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[color:var(--d-brand)]">Certificate of completion</p>
                        <h2 className="mb-2 text-2xl font-bold">{certificate.learnerName}</h2>
                        <p className="d-muted mb-4 text-sm leading-relaxed">
                           has successfully completed <strong className="text-[color:var(--d-text)]">{certificate.courseName}</strong> (Course {certificate.courseCode}).
                        </p>
                        <p className="d-mono d-muted mb-6 text-xs">ID: {certificate.certificateId} · Issued {new Date(certificate.issuedAt).toLocaleDateString('en-IN')}</p>
                        <div className="no-print flex justify-center gap-3">
                           <button type="button" onClick={() => window.print()} className="d-primary h-10 px-5 text-sm">Print / Save PDF</button>
                           <button type="button" onClick={() => setCertificate(null)} className="d-btn h-10 px-5 text-sm">Close</button>
                        </div>
                     </motion.div>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </MotionConfig>
   );
}