import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { apiFetch } from '../utils/api';
import NavBar from '../screens/NavBar';
import Footer from '../component/Footer';

const profileRoute = (ins) => `/instructor/${ins._id}`;
const MAX_CARD_SKILLS = 4;
const MAX_FILTER_SKILLS = 8;

/* Motion: only transform and opacity are animated. MotionConfig below respects prefers-reduced-motion. */
const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };

// Fonts apply to this page only, so the site NavBar and Footer keep their own
const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700&display=swap');
.lms-page { font-family:'DM Sans',system-ui,sans-serif; line-height:1.6; }
.lms-page h1, .lms-page h2, .lms-page h3 { font-family:'Plus Jakarta Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.lms-mono { font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace; font-variant-numeric:tabular-nums; }
`;

const initialsOf = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

function getYoutubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function Avatar({ ins }) {
  if (ins.photo) {
    return <img src={ins.photo} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-full border border-[#E4E4E7] object-cover" />;
  }
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#F4F4F5] text-sm font-bold text-[#2563EB]"
    >
      {initialsOf(ins.name)}
    </span>
  );
}

// Top of the card. A video thumbnail that plays on click, so the page does not load many players at once.
function Cover({ ins }) {
  const [playing, setPlaying] = useState(false);
  const id = getYoutubeId(ins.introVideo);

  if (id && playing) {
    return (
      <div className="aspect-video bg-[#18181B]">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={`${ins.name} intro video`}
          className="h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  if (id) {
    return (
      <motion.button
        type="button"
        onClick={() => setPlaying(true)}
        aria-label={`Play intro video by ${ins.name}`}
        whileTap={{ scale: 0.98 }}
        transition={SPRING}
        className="group/play relative block aspect-video w-full overflow-hidden bg-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
      >
        <img
          src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover opacity-90 transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/play:scale-[1.03] group-hover/play:opacity-100 motion-reduce:transition-none"
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2563EB] text-white transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/play:scale-105 motion-reduce:transition-none">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          </span>
        </span>
        <span className="lms-mono absolute bottom-3 left-3 rounded-md bg-[#18181B]/80 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-white">
          Intro video
        </span>
      </motion.button>
    );
  }

  // No video: photo if there is one, otherwise a quiet panel with initials
  return (
    <div className="flex aspect-video items-center justify-center overflow-hidden bg-[#F4F4F5]">
      {ins.photo ? (
        <img src={ins.photo} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true" className="text-6xl font-bold tracking-tight text-[#2563EB]/25">
          {initialsOf(ins.name)}
        </span>
      )}
    </div>
  );
}

function InstructorCard({ ins, index }) {
  const skills = Array.isArray(ins.skills) ? ins.skills : [];
  const extra = skills.length - MAX_CARD_SKILLS;
  const stats = [
    [ins.experience_years, 'Years'],
    [ins.students ? Number(ins.students).toLocaleString('en-IN') : '', 'Students'],
    [ins.rating ? `${ins.rating} ★` : '', 'Rating'],
  ].filter(([value]) => value !== '' && value != null);

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.35, ease: EASE, delay: Math.min(index, 8) * 0.04 }}
      className="flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white transition-colors duration-150 hover:border-[#D4D4D8]"
    >
      <Cover ins={ins} />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          <Avatar ins={ins} />
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold leading-tight">
              <Link
                to={profileRoute(ins)}
                className="transition-colors duration-150 hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                {ins.name}
              </Link>
            </h2>
            {ins.title && <p className="truncate text-sm font-medium text-[#2563EB]">{ins.title}</p>}
          </div>
        </div>

        {ins.description && (
          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#18181B]/80">{ins.description}</p>
        )}

        {skills.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Skills">
            {skills.slice(0, MAX_CARD_SKILLS).map((skill) => (
              <li key={skill} className="rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-1 text-xs text-[#18181B]">{skill}</li>
            ))}
            {extra > 0 && <li className="rounded-full px-2.5 py-1 text-xs text-[#71717A]">+{extra} more</li>}
          </ul>
        )}

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-[#E4E4E7] pt-5">
          {stats.length > 0 ? (
            <dl className="flex gap-5">
              {stats.map(([value, label]) => (
                <div key={label}>
                  <dt className="text-[11px] uppercase tracking-wider text-[#71717A]">{label}</dt>
                  <dd className="lms-mono text-sm font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <span />
          )}
          <motion.span whileTap={{ scale: 0.98 }} transition={SPRING} className="inline-flex">
            <Link
              to={profileRoute(ins)}
              className="group inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              View profile
              <span aria-hidden="true" className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transition-none">→</span>
            </Link>
          </motion.span>
        </div>
      </div>
    </motion.article>
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white" aria-hidden="true">
      <div className="aspect-video animate-pulse bg-[#E4E4E7]" />
      <div className="space-y-3 p-6">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 animate-pulse rounded-full bg-[#E4E4E7]" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/2 animate-pulse rounded bg-[#E4E4E7]" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#E4E4E7]" />
          </div>
        </div>
        <div className="h-3 w-full animate-pulse rounded bg-[#E4E4E7]" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-[#E4E4E7]" />
      </div>
    </div>
  );
}

export default function InstructorsList() {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [skill, setSkill] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiFetch('/lms/instructors', { method: 'POST' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((data) => {
        if (active) setInstructors(Array.isArray(data.instructors) ? data.instructors : []);
      })
      .catch(() => {
        if (active) setError('We could not load the instructors.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  // Most common skills become filter chips
  const topSkills = useMemo(() => {
    const counts = {};
    instructors.forEach((i) => (Array.isArray(i.skills) ? i.skills : []).forEach((s) => { counts[s] = (counts[s] || 0) + 1; }));
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, MAX_FILTER_SKILLS);
  }, [instructors]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return instructors.filter((i) => {
      const skills = Array.isArray(i.skills) ? i.skills : [];
      if (skill && !skills.includes(skill)) return false;
      if (!q) return true;
      return [i.name, i.title, ...skills].filter(Boolean).join(' ').toLowerCase().includes(q);
    });
  }, [instructors, query, skill]);

  const clearFilters = () => { setQuery(''); setSkill(''); };
  const filtering = query.trim() !== '' || skill !== '';

  return (
    <MotionConfig reducedMotion="user">
      <NavBar />
      <div className="lms-page min-h-screen bg-[#F8F9FA] text-[#18181B]">
        <style>{css}</style>

        <header className="px-5 pb-10 pt-12 md:px-8 md:pb-12 md:pt-16">
          <div className="mx-auto max-w-8xl">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#2563EB]">Instructors</p>
              <h1 className="mt-3 text-3xl font-bold md:text-5xl">Meet our instructors</h1>
              <p className="mt-4 max-w-2xl leading-relaxed text-[#71717A]">
                Learn from practitioners. Watch a short intro and explore each instructor's expertise.
              </p>
            </motion.div>

            {!loading && !error && instructors.length > 0 && (
              <motion.div
                className="mt-8"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE, delay: 0.08 }}
              >
                <label htmlFor="instructor-search" className="sr-only">Search instructors</label>
                <div className="relative max-w-md">
                  <svg
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#71717A]"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                  </svg>
                  <input
                    id="instructor-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by name or skill"
                    className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-white pl-11 pr-4 text-sm text-[#18181B] transition-colors duration-150 placeholder:text-[#71717A] hover:border-[#D4D4D8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>

                {topSkills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by skill">
                    {topSkills.map((s) => (
                      <motion.button
                        key={s}
                        type="button"
                        aria-pressed={skill === s}
                        onClick={() => setSkill(skill === s ? '' : s)}
                        whileTap={{ scale: 0.98 }}
                        transition={SPRING}
                        className={`relative rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] ${skill === s
                          ? 'border-transparent text-white'
                          : 'border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#F4F4F5]'
                          }`}
                      >
                        {skill === s && (
                          <motion.span
                            layoutId="skill-pill"
                            transition={SPRING}
                            className="absolute inset-0 rounded-full bg-[#2563EB]"
                          />
                        )}
                        <span className="relative">{s}</span>
                      </motion.button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-8xl px-5 pb-20 md:px-8 md:pb-24" aria-busy={loading}>
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : error ? (
            <div className="py-16 text-center" role="alert">
              <p className="text-[#71717A]">{error}</p>
              <motion.button
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
                whileTap={{ scale: 0.98 }}
                transition={SPRING}
                className="mt-4 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
              >
                Try again
              </motion.button>
            </div>
          ) : instructors.length === 0 ? (
            <p className="py-16 text-center text-[#71717A]">No instructors yet. Check back soon.</p>
          ) : (
            <>
              <p className="mb-6 text-sm text-[#71717A]" aria-live="polite">
                <span className="lms-mono">{shown.length}</span> {shown.length === 1 ? 'instructor' : 'instructors'}
                {filtering && ' found'}
              </p>

              {shown.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-[#71717A]">No instructors match your search.</p>
                  <motion.button
                    type="button"
                    onClick={clearFilters}
                    whileTap={{ scale: 0.98 }}
                    transition={SPRING}
                    className="mt-4 rounded-xl border border-[#E4E4E7] bg-white px-6 py-3 text-sm font-semibold transition-colors duration-150 hover:bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                  >
                    Clear filters
                  </motion.button>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence mode="popLayout">
                    {shown.map((ins, i) => <InstructorCard key={ins._id} ins={ins} index={i} />)}
                  </AnimatePresence>
                </div>
              )}
            </>
          )}
        </main>
      </div>
      <Footer />
    </MotionConfig>
  );
}