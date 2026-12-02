import React, { useEffect, useRef, useState } from 'react';
import character from "../assets/character.png"; // put character.webp in src/assets (adjust the path if needed)
import lumora from '../assets/lumora.png';
import brightpath from '../assets/brightpath.png';
import kodex from '../assets/kodex.png';
import fernly from '../assets/fernly.png';
import mintwave from '../assets/mintwave.png';
import quartzo from '../assets/quartzo.png';
import tidalis from '../assets/tidalis.png';

// True once the element has scrolled into view (fires one time only)
function useInViewOnce(threshold = 0.35) {
    const ref = useRef(null);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || seen) return;
        if (typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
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

// Counts from 0 to `end` when `start` becomes true. Colour moves from grey to orange as it counts.
function CountUp({ end, decimals = 0, suffix = '', duration = 2000, start, className = '' }) {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!start) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setProgress(1);
            return;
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
            className={`tabular-nums ${className}`}
            style={{ color: `color-mix(in srgb, #f04800 ${Math.round(eased * 100)}%, #b8b8b8)` }}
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
        <section id="about" className="border-t border-black/10 bg-white py-20 text-black">
            {/* mt makes room for the character leaning on the top edge */}
            <div
                ref={ledgeRef}
                className="relative mt-44 grid border-t border-black/10 md:mx-6 md:mt-64 md:grid-cols-12 md:border-x"
            >
                {/* Character: his arms rest on the top line, right above "Sneak Smart" */}
                <div className="pointer-events-none absolute bottom-full left-6 w-[200px] overflow-hidden md:left-10 md:w-[300px]">
                    <img
                        src={character}
                        alt=""
                        width="800"
                        height="657"
                        className="block w-full select-none"
                        style={{
                            transform: ledgeSeen ? 'translateY(0)' : 'translateY(100%)',
                            transition: 'transform 900ms cubic-bezier(.2,.8,.2,1)',
                        }}
                        draggable="false"
                    />
                </div>

                <div className="p-6 md:col-span-5 md:border-r md:border-black/10 md:p-10">
                    <h2 className="text-3xl font-bold leading-tight md:text-5xl">
                        About
                        <br />
                        Sneak Smart
                    </h2>

                    <div className="mt-16 md:mt-24">
                        <p className="mb-5 text-sm text-black/60">Trusted by teams at</p>
                        <div className="flex flex-wrap items-center gap-x-14 gap-y-12">
                            {[lumora, brightpath, kodex, mintwave, tidalis, fernly].map((src) => (
                                <img key={src} src={src} alt="" className="h-10 opacity-60" />
                            ))}
                        </div>
                    </div>
                </div>

                <div className="md:col-span-7">
                    <div className="space-y-5 p-6 md:p-10">
                        <p className="max-w-lg text-lg leading-relaxed text-[#0a0a0a]">
                            Sneak Smart is a learning platform where instructors publish topic-by-topic classes and
                            students track their progress as they go.
                        </p>
                        <p className="max-w-lg text-sm leading-relaxed text-[#0a0a0a]">
                            Learners open a subject, read each topic, and mark it done. Instructors can edit and add
                            topics at any time, so the material stays current.
                        </p>
                    </div>

                    <div ref={statsRef} className="grid grid-cols-2 border-t border-black/10">
                        <div className="border-r border-black/10 p-6 md:p-10">
                            <span className="block text-5xl font-bold md:text-7xl">
                                <CountUp end={20} suffix="K+" start={statsSeen} />
                            </span>
                            <p className="mt-2 text-sm text-[#0a0a0a]">Expert instructors</p>
                        </div>
                        <div className="p-6 md:p-10">
                            <span className="block text-5xl font-bold md:text-7xl">
                                <CountUp end={140} suffix="K+" start={statsSeen} />
                            </span>
                            <p className="mt-2 text-sm text-[#0a0a0a]">Learners enrolled</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}