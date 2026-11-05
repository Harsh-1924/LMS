import React, { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import character from "../assets/character.png"; // put character.webp in src/assets (adjust the path if needed)
import lumora from '../assets/lumora.png';
import brightpath from '../assets/brightpath.png';
import kodex from '../assets/kodex.png';
import fernly from '../assets/fernly.png';
import mintwave from '../assets/mintwave.png';
import tidalis from '../assets/tidalis.png';
import { Link } from 'react-router-dom';

/* ---------- Tokens ---------- */
const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };
const COBALT = '#2563EB';
const IDLE = '#b8b8b8';

// Logos shown in the "Trusted by teams at" marquee
const logos = [lumora, brightpath, kodex, mintwave, tidalis, fernly];
const fade = 'linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)';

const FOCUS =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-white';

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap');

.ab { font-family:'DM Sans',system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
.ab-head { font-family:'Plus Jakarta Sans','DM Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.ab-mono { font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,monospace; font-variant-numeric:tabular-nums; letter-spacing:-0.02em; }

/* Logo marquee. Linear on purpose: it has to move at a constant speed. Transform only. */
@keyframes ab-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.ab-track { animation: ab-marquee var(--dur, 30s) linear infinite; }
.ab-marquee:hover .ab-track { animation-play-state: paused; }
.ab-logo { filter: grayscale(1); opacity:.55; transition: opacity .15s, filter .15s; }
.ab-logo:hover { filter: grayscale(0); opacity:1; }
@media (prefers-reduced-motion: reduce) {
  .ab-track { animation: none; }
  .ab-copy { display: none; }
  .ab-marquee { overflow-x: auto; }
}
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

// True once the element has scrolled into view (fires one time only)
function useInViewOnce(threshold = 0.35) {
    const ref = useRef(null);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || seen) return undefined;
        if (typeof IntersectionObserver === 'undefined') { setSeen(true); return undefined; }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) { setSeen(true); io.disconnect(); }
            },
            { threshold }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [seen, threshold]);

    return [ref, seen];
}

// Counts from 0 to `end` when `start` becomes true. Colour moves from grey to cobalt as it counts.
function CountUp({ end, decimals = 0, suffix = '', duration = 2000, start, className = '' }) {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!start) return undefined;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setProgress(1);
            return undefined;
        }
        let raf;
        let t0;
        const tick = (t) => {
            if (t0 === undefined) t0 = t;
            const p = Math.min((t - t0) / duration, 1);
            setProgress(p);
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [start, duration]);

    const eased = 1 - Math.pow(1 - progress, 3); // fast at first, settles at the end
    const shown = (end * eased).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

    return (
        <span
            className={`ab-mono ${className}`}
            style={{ color: `color-mix(in srgb, ${COBALT} ${Math.round(eased * 100)}%, ${IDLE})` }}
            aria-label={`${end.toLocaleString('en-US')}${suffix}`}
        >
            {shown}{suffix}
        </span>
    );
}

export default function About() {
    const [ledgeRef, ledgeSeen] = useInViewOnce(0.6);
    const [statsRef, statsSeen] = useInViewOnce(0.4);

    return (
        <MotionConfig reducedMotion="user">
            <section id="about" className="ab bg-[#F8F9FA] px-4 py-20 text-[#18181B] md:px-6 md:py-28">
                <style>{css}</style>

                {/* mt makes room for the character leaning on the top edge */}
                <div
                    ref={ledgeRef}
                    className="relative mx-auto mt-44 grid max-w-7xl rounded-xl border border-[#E4E4E7] bg-white md:mt-64 md:grid-cols-12"
                >
                    {/* Character: his arms rest on the top line, right above "Sneak Smart" */}
                    <div className="pointer-events-none absolute bottom-full left-6 w-[200px] overflow-hidden md:left-10 md:w-[300px]">
                        <motion.img
                            src={character}
                            alt=""
                            width="800"
                            height="657"
                            className="block w-full select-none"
                            initial={{ y: '100%' }}
                            animate={{ y: ledgeSeen ? '0%' : '100%' }}
                            transition={{ duration: 0.7, ease: EASE }}
                            draggable="false"
                        />
                    </div>

                    {/* Left: heading on top, logo strip pinned to the bottom */}
                    <motion.div
                        {...stage}
                        className="flex min-w-0 flex-col justify-between gap-16 p-6 md:col-span-5 md:gap-24 md:border-r md:border-[#E4E4E7] md:p-10"
                    >
                        <motion.h2
                            variants={rise}
                            className="ab-head text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl"
                        >
                            About
                            <br />
                            Sneak Smart
                        </motion.h2>

                        <motion.div variants={rise}>
                            <p className="mb-5 text-sm text-[#71717A]">Trusted by teams at</p>

                            {/* Infinite logo marquee: the list is rendered twice and the track
                                slides left by exactly one copy (-50%), then restarts. */}
                            <div
                                className="ab-marquee overflow-hidden"
                                style={{ maskImage: fade, WebkitMaskImage: fade }}
                            >
                                <div className="ab-track flex w-max items-center" style={{ '--dur': '30s' }}>
                                    {logos.map((src) => (
                                        <img
                                            key={src}
                                            src={src}
                                            alt=""
                                            className="ab-logo mr-12 h-9 shrink-0 md:h-10"
                                        />
                                    ))}
                                    {logos.map((src) => (
                                        <img
                                            key={`${src}-copy`}
                                            src={src}
                                            alt=""
                                            aria-hidden="true"
                                            className="ab-logo ab-copy mr-12 h-9 shrink-0 md:h-10"
                                        />
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* Right: story, action, stats */}
                    <div className="border-t border-[#E4E4E7] md:col-span-7 md:border-t-0">
                        <motion.div {...stage} className="space-y-5 p-6 md:p-10">
                            <motion.p
                                variants={rise}
                                className="max-w-lg text-lg font-medium leading-relaxed text-[#18181B]"
                            >
                                Sneak Smart is a learning platform where instructors publish topic-by-topic classes and
                                students track their progress as they go.
                            </motion.p>
                            <motion.p variants={rise} className="max-w-lg leading-relaxed text-[#71717A]">
                                Learners open a subject, read each topic, and mark it done. Instructors can edit and add
                                topics at any time, so the material stays current.
                            </motion.p>
                            <motion.div variants={rise} className="pt-2">
                                <motion.span className="inline-block" whileTap={{ scale: 0.98 }} transition={SPRING}>
                                    <Link
                                        to="/aboutPage"
                                        className={`group inline-flex h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] ${FOCUS}`}
                                    >
                                        Learn more
                                        <span
                                            aria-hidden="true"
                                            className="transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
                                        >
                                            →
                                        </span>
                                    </Link>
                                </motion.span>
                            </motion.div>
                        </motion.div>

                        <motion.div
                            {...stage}
                            ref={statsRef}
                            className="grid grid-cols-2 border-t border-[#E4E4E7]"
                        >
                            <motion.div variants={rise} className="border-r border-[#E4E4E7] p-6 md:p-10">
                                <span className="block text-5xl font-semibold leading-none md:text-6xl">
                                    <CountUp end={20} suffix="K+" start={statsSeen} />
                                </span>
                                <p className="mt-4 text-sm text-[#71717A]">Expert instructors</p>
                            </motion.div>
                            <motion.div variants={rise} className="p-6 md:p-10">
                                <span className="block text-5xl font-semibold leading-none md:text-6xl">
                                    <CountUp end={140} suffix="K+" start={statsSeen} />
                                </span>
                                <p className="mt-4 text-sm text-[#71717A]">Learners enrolled</p>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </section>
        </MotionConfig>
    );
}