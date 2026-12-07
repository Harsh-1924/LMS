import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import ClassPlayer from '../component/ClassPlayer';
import Footer from '../component/Footer';
import NavBar from './NavBar';

// Change these if your routes differ
const SUBJECT_URL = `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/lms/subject`; // POST /lms/subject/:code
const CONTACT_ROUTE = '/contact';

// A class can be a plain string or an object, so read a title from either
const classTitle = (item, i) => {
    if (typeof item === 'string') return item;
    if (item && typeof item === 'object') {
        return item.title || item.name || item.topic || item.className || `Class ${i + 1}`;
    }
    return `Class ${i + 1}`;
};

/* ---------- Motion tokens ---------- */
const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };

const stagger = (gap = 0.04, delay = 0) => ({
    hidden: {},
    show: { transition: { staggerChildren: gap, delayChildren: delay } },
});
const rise = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};
// Completion-style pop: 0.85 -> 1.05 -> 1
const pop = {
    hidden: { opacity: 0, scale: 0.85 },
    show: { opacity: 1, scale: [0.85, 1.05, 1], transition: { duration: 0.4, ease: EASE } },
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap');

.cd { font-family:'DM Sans',system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
.cd *, .cd *::before, .cd *::after { box-sizing:border-box; }
.cd-head { font-family:'Plus Jakarta Sans','DM Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.cd-mono { font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,monospace; font-variant-numeric:tabular-nums; letter-spacing:0; }
`;

/* ---------- Shared class strings ---------- */
const FOCUS =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white';
const BTN_PRIMARY = `inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-blue-700 ${FOCUS}`;
const CARD = 'rounded-2xl border border-zinc-200 bg-white p-6 md:p-8';
const H2 = 'cd-head text-xl font-semibold text-zinc-900';

/* ---------- Icons ---------- */
const Check = () => (
    <motion.svg
        variants={pop}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-0.5 flex-none text-emerald-500"
    >
        <path d="M20 6L9 17l-5-5" />
    </motion.svg>
);
const Lock = ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);

/* Tactile press wrapper for links and buttons */
const Press = ({ children, className = '' }) => (
    <motion.div className={className} whileTap={{ scale: 0.98 }} transition={SPRING}>
        {children}
    </motion.div>
);

export default function CourseDetails() {
    const { courseid } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [unavailable, setUnavailable] = useState(false);
    const [orderState, setOrderState] = useState('buy'); // 'buy' | 'requested' | 'owned'

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        setUnavailable(false);
        try {
            const response = await apiFetch(`/lms/subject/${courseid}`, { method: 'POST' });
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
    }, [courseid]);

    useEffect(() => { load(); }, [load]);

    useEffect(() => {
        if (!isAuthenticated) { setOrderState('buy'); return; }
        apiFetch('/lms/orders/mine', { method: 'POST' })
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
                if (!data) return;
                const codeNum = Number(courseid);
                if (Array.isArray(data.courses) && data.courses.includes(codeNum)) {
                    setOrderState('owned');
                } else if (Array.isArray(data.orders) && data.orders.some((o) => o.courseCode === codeNum && o.status === 'pending')) {
                    setOrderState('requested');
                } else {
                    setOrderState('buy');
                }
            })
            .catch(() => { });
    }, [isAuthenticated, courseid]);

    const goBack = () => navigate('/courses');

    const wrap = (children) => (
        <div className="cd min-h-screen bg-[#F8F9FA] text-zinc-900">
            <style>{css}</style>
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </div>
    );

    // Course exists in the URL but is not open yet
    if (unavailable) {
        return wrap(
            <motion.div
                className="mx-auto max-w-md px-6 py-24 text-center"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
            >
                <div className={CARD}>
                    <h1 className="cd-head text-2xl font-bold">This course isn't available yet</h1>
                    <p className="mt-2 leading-relaxed text-zinc-500">We're still preparing it. Right now, only Java and C++ are open.</p>
                    <Press className="mt-6">
                        <Link to="/courses" className={BTN_PRIMARY}>Back to courses</Link>
                    </Press>
                </div>
            </motion.div>
        );
    }

    if (loading) {
        return wrap(
            <div className="mx-auto max-w-3xl px-6 py-16" aria-busy="true">
                <div className="mb-6 h-9 w-2/5 animate-pulse rounded-lg bg-zinc-200" />
                <div className="mb-3 h-5 w-[90%] animate-pulse rounded-md bg-zinc-200" />
                <div className="h-5 w-3/4 animate-pulse rounded-md bg-zinc-200" />
            </div>
        );
    }

    if (error || !course) {
        return wrap(
            <motion.div
                className="mx-auto max-w-md px-6 py-24 text-center"
                role="alert"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
            >
                <div className={CARD}>
                    <h1 className="cd-head text-2xl font-bold">{error ? 'Something went wrong' : "We couldn't find this course"}</h1>
                    <p className="mt-2 leading-relaxed text-zinc-500">{error || 'It may have been removed or the link is wrong.'}</p>
                    <Press className="mt-6">
                        {error
                            ? <button type="button" className={BTN_PRIMARY} onClick={load}>Try again</button>
                            : <Link to="/courses" className={BTN_PRIMARY}>Back to courses</Link>}
                    </Press>
                </div>
            </motion.div>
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
            <NavBar />

            {/* Hero */}
            <header className="border-b border-zinc-200 bg-white px-6 pb-12 pt-24 md:pt-20">
                <motion.div
                    className="mx-auto max-w-6xl"
                    variants={stagger(0.06)}
                    initial="hidden"
                    animate="show"
                >
                    <motion.div variants={rise}>
                        <motion.button
                            type="button"
                            onClick={goBack}
                            whileTap={{ scale: 0.98 }}
                            transition={SPRING}
                            className={`-ml-2 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-zinc-500 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS}`}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                            All courses
                        </motion.button>
                    </motion.div>

                    <motion.div variants={rise} className="mt-8">
                        <span className="cd-mono inline-block rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-500">
                            Code {course.code}
                        </span>
                    </motion.div>

                    <motion.h1
                        variants={rise}
                        className="cd-head mt-4 max-w-3xl text-4xl font-bold leading-[1.1] md:text-5xl"
                    >
                        {course.name}
                    </motion.h1>
                    <motion.p
                        variants={rise}
                        className="mt-4 max-w-2xl text-lg leading-relaxed text-zinc-600"
                    >
                        {course.description}
                    </motion.p>

                    <motion.div
                        variants={rise}
                        className="mt-10 grid divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-[#F8F9FA] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
                    >
                        <div className="p-5">
                            <h3 className="cd-head text-base font-semibold">{content.level}</h3>
                            <p className="mt-1 text-sm text-zinc-500">{content.levelNote}</p>
                        </div>
                        <div className="p-5">
                            <h3 className="cd-head text-base font-semibold">{content.schedule}</h3>
                            <p className="mt-1 text-sm text-zinc-500">{content.scheduleNote}</p>
                        </div>
                        <div className="p-5">
                            <h3 className="cd-head text-base font-semibold">
                                <span className="cd-mono">{classes.length}</span> {classes.length === 1 ? 'class' : 'classes'}
                            </h3>
                            <p className="mt-1 text-sm text-zinc-500">Full course content</p>
                        </div>
                    </motion.div>
                </motion.div>
            </header>

            {/* Body */}
            <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:py-14">
                <div className="max-w-3xl space-y-6">
                    <section className={CARD}>
                        <h2 className={H2}>What you'll learn</h2>
                        <motion.ul
                            className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2"
                            variants={stagger()}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true, margin: '-40px' }}
                        >
                            {content.learn.map((t) => (
                                <motion.li key={t} variants={rise} className="flex gap-3 leading-relaxed text-zinc-700">
                                    <Check />
                                    <span>{t}</span>
                                </motion.li>
                            ))}
                        </motion.ul>
                    </section>

                    <section className={CARD}>
                        <h2 className={H2}>Skills you'll gain</h2>
                        <motion.div
                            className="mt-5 flex flex-wrap gap-2"
                            variants={stagger(0.03)}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true, margin: '-40px' }}
                        >
                            {content.skills.map((s) => (
                                <motion.span
                                    key={s}
                                    variants={rise}
                                    className="rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:bg-zinc-200"
                                >
                                    {s}
                                </motion.span>
                            ))}
                        </motion.div>
                    </section>

                    <section className={CARD}>
                        <h2 className={H2}>Tools you'll learn</h2>
                        <motion.div
                            className="mt-5 flex flex-wrap gap-2"
                            variants={stagger(0.03)}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true, margin: '-40px' }}
                        >
                            {content.tools.map((t) => (
                                <motion.span
                                    key={t}
                                    variants={rise}
                                    className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-100"
                                >
                                    {t}
                                </motion.span>
                            ))}
                        </motion.div>
                    </section>

                    <section className={CARD}>
                        <h2 className={H2}>Who this course is for</h2>
                        <motion.ul
                            className="mt-5 grid gap-3"
                            variants={stagger()}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true, margin: '-40px' }}
                        >
                            {content.audience.map((a) => (
                                <motion.li key={a} variants={rise} className="flex items-start gap-3 leading-relaxed text-zinc-700">
                                    <span className="mt-[0.6em] h-1.5 w-1.5 flex-none rounded-full bg-blue-600" aria-hidden="true" />
                                    {a}
                                </motion.li>
                            ))}
                        </motion.ul>
                    </section>

                    <section className={CARD}>
                        <h2 className={H2}>What you'll be taught</h2>
                        <p className="mb-5 mt-2 leading-relaxed text-zinc-500">Every class in this course. Buy the course to unlock them all.</p>
                        {classes.length === 0 ? (
                            <p className="leading-relaxed text-zinc-500">The class list is being prepared.</p>
                        ) : (
                            <ClassPlayer classes={classes} contactTo={CONTACT_ROUTE} contactState={{ course: course.name, code: course.code }} />
                        )}
                    </section>
                </div>

                {/* Purchase: sticky on desktop, last on mobile */}
                <motion.aside
                    className="lg:sticky lg:top-24"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE, delay: 0.2 }}
                >
                    <div className="rounded-2xl border border-zinc-200 bg-white p-6 md:p-8">
                        <h2 className="cd-head text-lg font-semibold leading-snug">Get full access to {course.name}</h2>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                            Unlock all <span className="cd-mono">{classes.length}</span> classes. Tap Buy now and we'll talk you through getting started.
                        </p>

                        <div className="cd-mono mt-6 text-3xl font-semibold text-zinc-900">
                            {content.price ? `₹${Number(content.price).toLocaleString('en-IN')}` : 'Contact us'}
                        </div>

                        <div className="mt-5">
                            {orderState === 'owned' ? (
                                <Press>
                                    <Link
                                        to="/home"
                                        className={`inline-flex h-11 w-full items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-6 text-[15px] font-semibold text-emerald-700 transition-colors duration-150 hover:bg-emerald-500/20 ${FOCUS}`}
                                    >
                                        You own this course →
                                    </Link>
                                </Press>
                            ) : orderState === 'requested' ? (
                                <span
                                    className="inline-flex h-11 w-full cursor-default items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-6 text-[15px] font-semibold text-amber-700"
                                >
                                    Requested
                                </span>
                            ) : (
                                <Press>
                                    <Link to={`/buy/${courseid}`} className={BTN_PRIMARY}>
                                        <Lock size={18} /> Buy now
                                    </Link>
                                </Press>
                            )}
                        </div>
                    </div>
                </motion.aside>
            </main>

            <Footer />
        </>
    );
}