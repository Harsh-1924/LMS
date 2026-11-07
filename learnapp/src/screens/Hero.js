import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import ParticleLogo from '../component/ParticleLogo';

// Headline's second line rotates through these
const phrases = ['master skills', 'build projects', 'land your first job'];

// Placeholder slide data. Replace with your real subjects and class counts.
// Add `image: '/images/java.jpg'` to a slide if you want a photo behind its tile.
const slides = [
    { title: 'Java', classes: 24, text: 'From object-oriented basics to collections, one topic at a time.' },
    { title: 'C++', classes: 18, text: 'Pointers, memory and the STL explained step by step.' },
    { title: 'Data Structures', classes: 15, text: 'Arrays to graphs, with each topic marked done as you go.' },
];
const n = slides.length;

/* ---------- Motion tokens ---------- */
const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };
const CURVE = 'ease-[cubic-bezier(0.22,1,0.36,1)]';
const TRACK_PX = 160; // width of the slider track (w-40)

const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};
const rise = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

.hero { font-family:'DM Sans',system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
.hero-head { font-family:'Plus Jakarta Sans','DM Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.hero-mono { font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,monospace; font-variant-numeric:tabular-nums; letter-spacing:0; }
`;

const FOCUS =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white';

// Text that rolls up on hover (the copy sits twice, one above the other)
function RollText({ children }) {
    return (
        <span className="relative block h-[1.25em] overflow-hidden leading-[1.25]">
            <span className={`block transition-transform duration-300 ${CURVE} group-hover:-translate-y-full motion-reduce:transition-none`}>{children}</span>
            <span
                aria-hidden="true"
                className={`absolute left-0 top-full block transition-transform duration-300 ${CURVE} group-hover:-translate-y-full motion-reduce:transition-none`}
            >
                {children}
            </span>
        </span>
    );
}

// Letters rise one after another from behind a mask
function Letters({ text, offset = 0, className = '' }) {
    return text.split('').map((ch, i) => (
        <span
            key={i}
            aria-hidden="true"
            className="-mb-[0.04em] -mt-[0.12em] inline-block overflow-hidden pb-[0.04em] pt-[0.12em] align-bottom"
        >
            <motion.span
                className={`inline-block ${className}`}
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.35 + (offset + i) * 0.04 }}
            >
                {ch}
            </motion.span>
        </span>
    ));
}

export default function Hero() {
    const reduced = useRef(
        typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ).current;

    const [navH, setNavH] = useState(70); // so the hero fills the screen under the sticky navbar
    const [slide, setSlide] = useState(0);
    const [roll, setRoll] = useState({ cur: 0, prev: null, tick: 0 });

    useEffect(() => {
        const measure = () => {
            const nav = document.querySelector('nav');
            if (nav) setNavH(nav.offsetHeight);
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);

    // Headline phrase rotates every 2.8s
    useEffect(() => {
        if (reduced) return;
        const t = setInterval(
            () => setRoll((r) => ({ cur: (r.cur + 1) % phrases.length, prev: r.cur, tick: r.tick + 1 })),
            2800
        );
        return () => clearInterval(t);
    }, [reduced]);

    // Slider auto-advances every 5s; any manual change restarts the timer
    useEffect(() => {
        if (reduced) return;
        const t = setTimeout(() => setSlide((s) => (s + 1) % n), 5000);
        return () => clearTimeout(t);
    }, [slide, reduced]);

    const next = () => setSlide((s) => (s + 1) % n);
    const prev = () => setSlide((s) => (s - 1 + n) % n);
    const s = slides[slide];
    const pct = (i) => `${(i / (n - 1)) * 100}%`;
    const frac = (i) => i / (n - 1);

    const ctrl = `rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS}`;

    return (
        <MotionConfig reducedMotion="user">
            <section
                className="hero flex flex-col bg-[#F8F9FA] px-4 pb-4 pt-3 text-zinc-900 md:px-6 md:pb-6"
                style={{ minHeight: `calc(100svh - ${navH}px)` }}
            >
                <style>{css}</style>

                <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                    <motion.div
                        className="grid flex-1 grid-cols-1 md:grid-cols-12"
                        variants={stagger}
                        initial="hidden"
                        animate="show"
                    >
                        {/* Left: intro copy */}
                        <div className="flex flex-col justify-center gap-5 border-b border-zinc-200 p-6 md:col-span-5 md:border-b-0 md:border-r md:p-10">
                            <motion.p variants={rise} className="max-w-sm leading-relaxed text-zinc-600">
                                We believe education should be accessible, engaging, and shaped around each learner’s needs.
                            </motion.p>
                            <motion.p variants={rise} className="max-w-sm leading-relaxed text-zinc-600">
                                By closing knowledge gaps, we help students and professionals reach their full potential.
                            </motion.p>
                            <motion.div variants={rise} className="w-fit">
                                <motion.span className="inline-block" whileTap={{ scale: 0.98 }} transition={SPRING}>
                                    <Link
                                        to="/signup"
                                        className={`group inline-flex items-center rounded-lg bg-blue-600 py-3 pl-6 pr-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700 ${FOCUS}`}
                                    >
                                        <RollText>Start learning today</RollText>
                                        <span
                                            aria-hidden="true"
                                            className={`ml-2 inline-block -translate-x-2 opacity-0 transition duration-300 ${CURVE} group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none`}
                                        >
                                            →
                                        </span>
                                    </Link>
                                </motion.span>
                            </motion.div>
                        </div>

                        {/* Center: blue tile with the rotating headline */}
                        <motion.div
                            variants={rise}
                            className="flex min-h-[260px] flex-col justify-between bg-blue-600 p-6 text-white md:col-span-4 md:p-8"
                        >
                            <span className="hero-head text-lg font-extrabold">Sneak Smart</span>
                            <h1 className="hero-head text-2xl font-semibold leading-[1.2] sm:text-3xl md:text-4xl">
                                <span className="block">Get results,</span>
                                <span className="relative block h-[2.4em] overflow-hidden">
                                    <AnimatePresence initial>
                                        <motion.span
                                            key={roll.cur}
                                            className="absolute inset-0 block"
                                            initial={{ y: '110%' }}
                                            animate={{ y: 0 }}
                                            exit={{ y: '-110%' }}
                                            transition={{ duration: 0.5, ease: EASE, delay: roll.tick === 0 ? 0.35 : 0 }}
                                        >
                                            {phrases[roll.cur]}
                                        </motion.span>
                                    </AnimatePresence>
                                </span>
                            </h1>
                        </motion.div>

                        {/* Right: tiles driven by the slider */}
                        <div className="grid grid-rows-2 border-t border-zinc-200 md:col-span-3 md:border-l md:border-t-0">
                            <motion.div
                                variants={rise}
                                className="relative flex min-h-[180px] flex-col justify-between overflow-hidden bg-zinc-50 p-5"
                            >
                                {s.image && (
                                    <img
                                        src={s.image}
                                        alt=""
                                        className="absolute inset-0 h-full w-full object-cover opacity-30"
                                        onError={(e) => (e.currentTarget.style.display = 'none')}
                                    />
                                )}
                                <motion.span
                                    key={`n${slide}`}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4, ease: EASE }}
                                    className="hero-mono relative text-xs text-zinc-500"
                                >
                                    0{slide + 1} / 0{n}
                                </motion.span>
                                <motion.div
                                    key={`t${slide}`}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4, ease: EASE, delay: 0.05 }}
                                    className="relative"
                                >
                                    <p className="hero-head text-3xl font-bold md:text-4xl">{s.title}</p>
                                    <p className="mt-1 text-sm text-zinc-500">
                                        <span className="hero-mono font-semibold text-blue-600">{s.classes}</span> classes
                                    </p>
                                </motion.div>
                            </motion.div>

                            <motion.div
                                variants={rise}
                                className="grid grid-cols-2 border-t border-zinc-200"
                            >
                                <div className="flex flex-col justify-center border-r border-zinc-200 p-5">
                                    <span className="hero-mono text-3xl font-semibold">20k+</span>
                                    <span className="mt-1 text-xs text-zinc-500">Expert instructors</span>
                                </div>
                                <div className="flex min-h-[120px] items-end p-5">
                                    <motion.p
                                        key={`d${slide}`}
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, ease: EASE, delay: 0.1 }}
                                        className="text-xs leading-relaxed text-zinc-600"
                                    >
                                        {s.text}
                                    </motion.p>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>

                    {/* Wordmark */}
                    <div className="grid grid-cols-1 items-end border-t border-zinc-200 bg-white text-zinc-900 md:grid-cols-12">
                        <h2
                            aria-label="SneakSmart"
                            className="px-6 pb-2 pt-8 text-[17vw] font-black leading-[0.85] tracking-tighter md:col-span-8 md:px-10 md:text-[9rem]"
                        >
                            <ParticleLogo />
                        </h2>
                        <motion.p
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, ease: EASE, delay: 0.9 }}
                            className="px-6 pb-8 text-sm leading-relaxed text-zinc-500 md:col-span-4 md:px-10"
                        >
                            Our industry professionals will guide you through your journey.
                        </motion.p>
                    </div>

                    {/* Bottom strip: enrolled + working slider */}
                    <div className="flex flex-wrap items-center justify-between gap-6 border-t border-zinc-200 px-6 py-5 md:px-10">
                        <div className="group flex items-center gap-3">
                            <div className="flex -space-x-3">
                                {['bg-zinc-300', 'bg-blue-300', 'bg-blue-600'].map((c, i) => (
                                    <span
                                        key={i}
                                        className={`h-9 w-9 rounded-full border-2 border-white ${c} transition-transform duration-300 ${CURVE} ${i === 1 ? 'group-hover:translate-x-1' : i === 2 ? 'group-hover:translate-x-2' : ''}`}
                                    />
                                ))}
                            </div>
                            <span className="text-sm text-zinc-600">
                                <span className="hero-mono font-semibold text-zinc-900">+140K</span> enrolled
                            </span>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-zinc-500">
                            <motion.button onClick={prev} whileTap={{ scale: 0.97 }} transition={SPRING} className={ctrl}>Preview</motion.button>
                            <span className="relative h-px bg-zinc-200" style={{ width: TRACK_PX }}>
                                <span
                                    className={`absolute inset-0 origin-left bg-blue-600 transition-transform duration-500 ${CURVE}`}
                                    style={{ transform: `scaleX(${frac(slide)})` }}
                                />
                                {slides.map((sl, i) => (
                                    <button
                                        key={sl.title}
                                        onClick={() => setSlide(i)}
                                        aria-label={`Show ${sl.title}`}
                                        className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2"
                                        style={{ left: pct(i) }}
                                    />
                                ))}
                                <motion.span
                                    className="pointer-events-none absolute left-0 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full bg-blue-600"
                                    animate={{ x: frac(slide) * TRACK_PX }}
                                    transition={SPRING}
                                />
                            </span>
                            <motion.button onClick={next} whileTap={{ scale: 0.97 }} transition={SPRING} className={ctrl}>Next</motion.button>
                        </div>
                    </div>
                </div>
            </section>
        </MotionConfig>
    );
}