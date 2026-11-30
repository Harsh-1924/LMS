import React from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';
import character from '../assets/character.png';
import NavBar from './NavBar';
import Footer from '../component/Footer';

const COBALT = '#2563EB';
const GREEN = '#10B981';

const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };

const LEARNER_STEPS = [
    { title: 'Open a subject', text: 'Pick a class from the catalog and see every topic it covers before you start.' },
    { title: 'Read one topic at a time', text: 'Each topic is short and focused, so you always know what to read next.' },
    { title: 'Mark it done', text: 'Your progress is saved as you go. Come back any time and continue where you stopped.' },
];

const INSTRUCTOR_POINTS = [
    { title: 'Publish topic by topic', text: 'Build a class from small topics instead of one long upload.' },
    { title: 'Edit any time', text: 'Fix a typo or add a new topic after publishing. Learners see the update right away.' },
    { title: 'Keep material current', text: 'Reorder, rewrite, or retire topics as your subject changes.' },
];

const STATS = [
    { value: '20K+', label: 'Expert instructors' },
    { value: '140K+', label: 'Learners enrolled' },
];

/* Illustrative preview of a class, shown in the hero. Decorative only. */
const PREVIEW_TOPICS = [
    { title: 'What is a variable', done: true },
    { title: 'Data types', done: true },
    { title: 'Conditions and branching', done: true },
    { title: 'Loops', done: false, current: true },
    { title: 'Functions', done: false },
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap');

.ap { font-family:'DM Sans',system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
.ap-head { font-family:'Plus Jakarta Sans','DM Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.ap-mono { font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,monospace; font-variant-numeric:tabular-nums; }
`;

/* ---------- Motion ---------- */
const container = { hidden: {}, visible: { transition: { staggerChildren: 0.04 } } };
const rise = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};
// Spread onto a motion element to make it a staggered parent that plays once on scroll
const stage = {
    variants: container,
    initial: 'hidden',
    whileInView: 'visible',
    viewport: { once: true, margin: '-40px' },
};

const FOCUS =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2';

const cardHover =
    'transition-[transform,border-color] duration-150 ease-out hover:-translate-y-0.5 hover:border-[#D4D4D8]';

function Check({ className = '' }) {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
            <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

// A soft ring that grows and fades behind the current topic. Transform and opacity only.
function PulseRing() {
    const reduce = useReducedMotion();
    if (reduce) return null;
    return (
        <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border"
            style={{ borderColor: COBALT }}
            animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
            transition={{ duration: 2.4, ease: EASE, repeat: Infinity }}
        />
    );
}

export default function AboutPage() {
    return (
        <MotionConfig reducedMotion="user">
            <main className="ap bg-[#F8F9FA] text-[#18181B]">
                <style>{CSS}</style>
                <NavBar />

                {/* Side padding: 16px on mobile, 24px on desktop */}
                <div className="mx-auto max-w-8xl px-4 md:px-6">
                    {/* Hero */}
                    <motion.section
                        {...stage}
                        className="mt-24 rounded-xl border border-[#E4E4E7] bg-white px-5 pb-14 pt-14 md:mt-20 md:px-12 md:pb-20 md:pt-20"
                    >
                        <div className="grid gap-12 md:grid-cols-12 md:items-center md:gap-8">
                            <div className="md:col-span-7">
                                <motion.h1
                                    variants={rise}
                                    className="ap-head text-4xl font-bold leading-[1.08] tracking-tight md:text-6xl"
                                >
                                    Learning that moves one topic at a time<span style={{ color: COBALT }}>.</span>
                                </motion.h1>
                                <motion.p
                                    variants={rise}
                                    className="mt-6 max-w-lg text-base leading-relaxed text-[#71717A] md:text-lg"
                                >
                                    Sneak Smart is a learning platform where instructors publish classes topic by topic and
                                    students track their progress as they go.
                                </motion.p>
                            </div>

                            {/* Class preview */}
                            <motion.div variants={rise} className="md:col-span-5" aria-hidden="true">
                                <div className={`rounded-xl border border-[#E4E4E7] bg-white p-6 ${cardHover}`}>
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="min-w-0">
                                            <p className="ap-head truncate text-sm font-bold">Introduction to programming</p>
                                            <p className="mt-0.5 text-xs text-[#71717A]">
                                                <span className="ap-mono">3 of 5</span> topics done
                                            </p>
                                        </div>
                                        <span className="ap-mono shrink-0 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-1 text-xs font-semibold text-[#18181B]">
                                            60%
                                        </span>
                                    </div>

                                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E4E4E7]">
                                        <motion.div
                                            className="h-full w-[60%] rounded-full"
                                            style={{ backgroundColor: GREEN, transformOrigin: 'left' }}
                                            initial={{ scaleX: 0 }}
                                            animate={{ scaleX: 1 }}
                                            transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
                                        />
                                    </div>

                                    <ul className="mt-5 space-y-1">
                                        {PREVIEW_TOPICS.map((t) => (
                                            <li
                                                key={t.title}
                                                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${t.current ? 'bg-[#F4F4F5] font-medium' : 'hover:bg-[#F4F4F5]'
                                                    }`}
                                            >
                                                {t.done ? (
                                                    <motion.span
                                                        className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-white"
                                                        style={{ backgroundColor: GREEN }}
                                                        initial={{ scale: 0.85 }}
                                                        animate={{ scale: [0.85, 1.05, 1] }}
                                                        transition={{ duration: 0.35, ease: EASE, delay: 0.3 }}
                                                    >
                                                        <Check className="h-3 w-3" />
                                                    </motion.span>
                                                ) : t.current ? (
                                                    <span
                                                        className="relative grid h-5 w-5 shrink-0 place-items-center rounded-full border bg-white"
                                                        style={{ borderColor: COBALT }}
                                                    >
                                                        <PulseRing />
                                                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: COBALT }} />
                                                    </span>
                                                ) : (
                                                    <span className="h-5 w-5 shrink-0 rounded-full border border-[#D4D4D8] bg-white" />
                                                )}
                                                <span className={t.done ? 'text-[#71717A]' : ''}>{t.title}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </motion.div>
                        </div>
                    </motion.section>

                    {/* Story */}
                    <motion.section
                        {...stage}
                        className="grid gap-6 py-16 md:grid-cols-12 md:gap-8 md:py-28"
                    >
                        <motion.h2
                            variants={rise}
                            className="ap-head text-2xl font-bold tracking-tight md:col-span-5 md:text-4xl"
                        >
                            Why we built it
                        </motion.h2>
                        <div className="space-y-6 md:col-span-7">
                            <motion.p
                                variants={rise}
                                className="max-w-2xl text-xl font-medium leading-snug md:text-2xl"
                            >
                                Most online courses are long videos or giant documents. It is hard to see where you are,
                                and harder to find your place again after a break.
                            </motion.p>
                            <motion.p variants={rise} className="max-w-2xl leading-relaxed text-[#71717A] md:text-lg">
                                We split every class into topics. Learners always know what is next, and instructors can
                                improve a single topic without rebuilding the whole course.
                            </motion.p>
                        </div>
                    </motion.section>

                    {/* For learners: a real sequence, so numbered */}
                    <motion.section
                        {...stage}
                        className="rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-5 md:p-12"
                    >
                        <motion.div variants={rise} className="max-w-xl">
                            <h2 className="ap-head text-2xl font-bold tracking-tight md:text-4xl">How learning works</h2>
                            <p className="mt-3 text-[#71717A] md:text-lg">
                                Three steps from picking a class to finishing it.
                            </p>
                        </motion.div>
                        <ol className="mt-10 grid gap-6 md:mt-14 md:grid-cols-3">
                            {LEARNER_STEPS.map((s, i) => (
                                <motion.li
                                    key={s.title}
                                    variants={rise}
                                    className={`rounded-xl border border-[#E4E4E7] bg-white p-6 md:p-8 ${cardHover}`}
                                >
                                    <span
                                        className="ap-mono grid h-9 w-9 place-items-center rounded-full text-sm font-semibold text-white"
                                        style={{ backgroundColor: COBALT }}
                                    >
                                        {i + 1}
                                    </span>
                                    <h3 className="ap-head mt-6 text-lg font-bold tracking-tight">{s.title}</h3>
                                    <p className="mt-2 leading-relaxed text-[#71717A]">{s.text}</p>
                                </motion.li>
                            ))}
                        </ol>
                    </motion.section>

                    {/* For instructors */}
                    <motion.section
                        {...stage}
                        className="mt-6 rounded-xl border border-[#E4E4E7] bg-white p-5 md:p-12"
                    >
                        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
                            <motion.div variants={rise} className="md:col-span-5">
                                <h2 className="ap-head text-2xl font-bold tracking-tight md:text-4xl">For instructors</h2>
                                <p className="mt-4 max-w-sm leading-relaxed text-[#71717A] md:text-lg">
                                    Teach in small pieces and keep every class up to date.
                                </p>
                            </motion.div>
                            <dl className="md:col-span-7">
                                {INSTRUCTOR_POINTS.map((p) => (
                                    <motion.div
                                        key={p.title}
                                        variants={rise}
                                        className="group border-t border-[#E4E4E7] py-6 first:border-t-0 first:pt-0 md:first:pt-1"
                                    >
                                        <dt className="ap-head flex items-center gap-3 text-lg font-bold tracking-tight transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transition-none">
                                            <span
                                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                                style={{ backgroundColor: COBALT }}
                                            />
                                            {p.title}
                                        </dt>
                                        <dd className="mt-1.5 max-w-md pl-[18px] leading-relaxed text-[#71717A]">{p.text}</dd>
                                    </motion.div>
                                ))}
                            </dl>
                        </div>
                    </motion.section>

                    {/* Stats */}
                    <motion.section
                        {...stage}
                        className="grid gap-10 py-16 md:grid-cols-12 md:items-end md:gap-8 md:py-28"
                    >
                        <motion.div variants={rise} className="md:col-span-6">
                            <h2 className="ap-head text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">
                                Learning that's
                                <br />
                                easy to follow
                            </h2>
                            <p className="mt-4 max-w-md text-[#71717A] md:text-lg">
                                One topic at a time, with your progress saved as you go.
                            </p>
                        </motion.div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:col-span-6">
                            {STATS.map((s) => (
                                <motion.div
                                    key={s.label}
                                    variants={rise}
                                    className={`rounded-xl border border-[#E4E4E7] bg-white p-6 md:p-8 ${cardHover}`}
                                >
                                    <span
                                        className="ap-mono block text-5xl font-semibold leading-none tracking-tight md:text-6xl"
                                        style={{ color: COBALT }}
                                    >
                                        {s.value}
                                    </span>
                                    <p className="mt-4 text-sm text-[#71717A] md:text-base">{s.label}</p>
                                </motion.div>
                            ))}
                        </div>
                    </motion.section>

                    {/* CTA: character leans on the top edge of the block */}
                    <section className="pb-16 pt-44 md:pb-24 md:pt-60">
                        <div className="relative rounded-xl bg-[#2563EB] p-6 text-white md:p-14">
                            <div className="pointer-events-none absolute bottom-full left-6 w-[200px] overflow-hidden md:left-14 md:w-[280px]">
                                <motion.img
                                    src={character}
                                    alt=""
                                    width="800"
                                    height="657"
                                    className="block w-full select-none"
                                    initial={{ y: '100%' }}
                                    whileInView={{ y: '0%' }}
                                    viewport={{ once: true, amount: 0.6 }}
                                    transition={{ duration: 0.7, ease: EASE }}
                                    draggable="false"
                                />
                            </div>
                            <motion.div
                                {...stage}
                                className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between"
                            >
                                <motion.h2
                                    variants={rise}
                                    className="ap-head max-w-lg text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl"
                                >
                                    Ready to start your first topic?
                                </motion.h2>
                                <motion.div variants={rise} className="flex flex-wrap gap-3">
                                    <motion.span className="inline-block" whileTap={{ scale: 0.98 }} transition={SPRING}>
                                        <Link
                                            to="/courses"
                                            className="inline-flex h-11 items-center rounded-lg bg-white px-6 text-sm font-semibold text-[#2563EB] transition-colors duration-150 hover:bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2563EB]"
                                        >
                                            Browse courses
                                        </Link>
                                    </motion.span>
                                    <motion.span className="inline-block" whileTap={{ scale: 0.98 }} transition={SPRING}>
                                        <Link
                                            to="/"
                                            className="inline-flex h-11 items-center rounded-lg border border-white/50 px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2563EB]"
                                        >
                                            Back to home
                                        </Link>
                                    </motion.span>
                                </motion.div>
                            </motion.div>
                        </div>
                    </section>
                </div>

                <Footer />
            </main>
        </MotionConfig>
    );
}