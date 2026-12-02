import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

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

const css = `
@keyframes hero-vline { from { transform: scaleY(0); } to { transform: scaleY(1); } }
@keyframes hero-hline { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes hero-wipe  { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes hero-rise  { from { transform: translateY(110%); } to { transform: translateY(0); } }
@keyframes hero-fade  { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes roll-out   { from { transform: translateY(0); } to { transform: translateY(-110%); } }
@keyframes roll-in    { from { transform: translateY(110%); } to { transform: translateY(0); } }
.hv { transform-origin: top;  animation: hero-vline .9s cubic-bezier(.65,0,.35,1) both; }
.hh { transform-origin: left; animation: hero-hline .9s cubic-bezier(.65,0,.35,1) both; }
.hw { animation: hero-wipe .8s cubic-bezier(.65,0,.35,1) .2s both; }
.hr { animation: hero-rise .7s cubic-bezier(.22,1,.36,1) both; }
.hf { animation: hero-fade .7s ease-out both; }
.ro { animation: roll-out .6s cubic-bezier(.65,0,.35,1) both; }
.ri { animation: roll-in .6s cubic-bezier(.65,0,.35,1) both; }
@media (prefers-reduced-motion: reduce) {
  .hv, .hh, .hw, .hr, .hf, .ro, .ri { animation: none !important; }
}
`;

// Text that rolls up on hover (the copy sits twice, one above the other)
function RollText({ children }) {
    return (
        <span className="relative block h-[1.25em] overflow-hidden leading-[1.25]">
            <span className="block transition-transform duration-300 group-hover:-translate-y-full">{children}</span>
            <span
                aria-hidden="true"
                className="absolute left-0 top-full block transition-transform duration-300 group-hover:-translate-y-full"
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
            <span
                className={`hr inline-block ${className}`}
                style={{ animationDelay: `${0.35 + (offset + i) * 0.04}s`, animationDuration: '.6s' }}
            >
                {ch}
            </span>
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

    return (
        <section
            className="relative flex flex-col overflow-hidden"
            style={{ minHeight: `calc(100svh - ${navH}px)` }}
        >
            <style>{css}</style>

            <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-[#f04800]/30 blur-[120px]" />
            <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#f04800]/25 blur-[120px]" />

            <div className="relative grid flex-1 grid-cols-1 md:mx-6 md:grid-cols-12">
                {/* grid lines that draw in */}
                <span aria-hidden="true" className="hv pointer-events-none absolute left-0 top-0 hidden h-full w-px bg-white/10 md:block" />
                <span aria-hidden="true" className="hv pointer-events-none absolute right-0 top-0 hidden h-full w-px bg-white/10 md:block" style={{ animationDelay: '.1s' }} />
                <span aria-hidden="true" className="hv pointer-events-none absolute left-[41.6667%] top-0 hidden h-full w-px bg-white/10 md:block" style={{ animationDelay: '.2s' }} />
                <span aria-hidden="true" className="hv pointer-events-none absolute left-[75%] top-0 hidden h-full w-px bg-white/10 md:block" style={{ animationDelay: '.3s' }} />

                {/* Left: intro copy */}
                <div className="flex flex-col justify-center gap-6 border-b border-white/10 p-6 md:col-span-5 md:border-b-0 md:p-10">
                    <p className="hf max-w-sm text-sm leading-relaxed text-white/80" style={{ animationDelay: '.7s' }}>
                        We believe education should be accessible, engaging, and shaped around each learner’s needs.
                    </p>
                    <p className="hf max-w-sm text-sm leading-relaxed text-white/80" style={{ animationDelay: '.8s' }}>
                        By closing knowledge gaps, we help students and professionals reach their full potential.
                    </p>
                    <Link
                        to="/signup"
                        className="hf group flex w-fit items-center bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#f04800] hover:text-white"
                        style={{ animationDelay: '.9s' }}
                    >
                        <RollText>Start learning today</RollText>
                        <span
                            aria-hidden="true"
                            className="inline-block w-0 -translate-x-2 overflow-hidden opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:w-4 group-hover:translate-x-0 group-hover:opacity-100"
                        >
                            →
                        </span>
                    </Link>
                </div>

                {/* Center: orange tile with the rotating headline */}
                <div className="hw flex min-h-[260px] flex-col justify-between bg-[#f04800] p-6 md:col-span-4 md:p-8">
                    <span className="hf text-lg font-extrabold tracking-tight" style={{ animationDelay: '.5s' }}>
                        Sneak Smart
                    </span>
                    <h1 className="text-2xl font-semibold leading-[1.2] sm:text-3xl md:text-4xl">
                        <span className="block overflow-hidden">
                            <span className="hr block" style={{ animationDelay: '.55s' }}>Get results,</span>
                        </span>
                        <span className="relative block h-[2.4em] overflow-hidden">
                            {roll.prev !== null && (
                                <span key={`o${roll.tick}`} className="ro absolute inset-0 block">{phrases[roll.prev]}</span>
                            )}
                            <span
                                key={`i${roll.tick}`}
                                className={`${roll.tick === 0 ? 'hr' : 'ri'} absolute inset-0 block`}
                                style={roll.tick === 0 ? { animationDelay: '.7s' } : undefined}
                            >
                                {phrases[roll.cur]}
                            </span>
                        </span>
                    </h1>
                </div>

                {/* Right: tiles driven by the slider */}
                <div className="relative grid grid-rows-2 md:col-span-3">
                    <span aria-hidden="true" className="hh pointer-events-none absolute left-0 top-1/2 hidden h-px w-full bg-white/10 md:block" style={{ animationDelay: '.3s' }} />

                    <div className="relative flex min-h-[180px] flex-col justify-between overflow-hidden bg-neutral-900/60 p-5">
                        {s.image && <img src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" onError={(e) => (e.currentTarget.style.display = 'none')} />}
                        <span key={`n${slide}`} className="hf relative text-xs text-white/50">
                            0{slide + 1} / 0{n}
                        </span>
                        <div key={`t${slide}`} className="hf relative">
                            <p className="text-3xl font-bold md:text-4xl">{s.title}</p>
                            <p className="mt-1 text-sm text-white/70">
                                <span className="font-semibold text-[#f04800]">{s.classes}</span> classes
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 border-t border-white/10 md:border-t-0">
                        <div className="flex flex-col justify-center p-5">
                            <span className="text-3xl font-bold">20k+</span>
                            <span className="text-xs text-white/60">Expert instructors</span>
                        </div>
                        <div className="flex min-h-[120px] items-end p-5">
                            <p key={`d${slide}`} className="hf text-xs leading-relaxed text-white/70">{s.text}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Wordmark */}
            <div className="relative grid grid-cols-1 items-end border-y border-white/10 md:mx-6 md:grid-cols-12 md:border-x">
                <h2
                    aria-label="SneakSmart"
                    className="px-6 pb-2 pt-8 text-[17vw] font-black leading-[0.85] tracking-tighter md:col-span-8 md:px-10 md:text-[10rem]"
                >
                    <Letters text="Sneak" />
                    <Letters text="Smart" offset={5} className="text-[#f04800]" />
                </h2>
                <p className="hf px-6 pb-8 text-sm text-white/70 md:col-span-4 md:px-10" style={{ animationDelay: '1s' }}>
                    Our industry professionals will guide you through your journey.
                </p>
            </div>

            {/* Bottom strip: enrolled + working slider */}
            <div className="relative flex flex-wrap items-center justify-between gap-6 px-6 py-6 md:mx-6 md:px-10">
                <div className="group flex items-center gap-3">
                    <div className="flex -space-x-3 transition-all duration-300 group-hover:space-x-1">
                        {['bg-orange-300', 'bg-neutral-400', 'bg-orange-500'].map((c, i) => (
                            <span key={i} className={`h-9 w-9 rounded-full border-2 border-[#0a0a0a] ${c}`} />
                        ))}
                    </div>
                    <span className="text-xs font-semibold">+140K enrolled</span>
                </div>

                <div className="flex items-center gap-4 text-xs text-white/60">
                    <button onClick={prev} className="transition hover:text-white">Preview</button>
                    <span className="relative h-px w-40 bg-white/20">
                        <span className="absolute left-0 top-0 h-px bg-[#f04800] transition-all duration-500" style={{ width: pct(slide) }} />
                        {slides.map((sl, i) => (
                            <button
                                key={sl.title}
                                onClick={() => setSlide(i)}
                                aria-label={`Show ${sl.title}`}
                                className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2"
                                style={{ left: pct(i) }}
                            />
                        ))}
                        <span
                            className="pointer-events-none absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f04800] transition-all duration-500"
                            style={{ left: pct(slide) }}
                        />
                    </span>
                    <button onClick={next} className="transition hover:text-white">Next</button>
                </div>
            </div>
        </section>
    );
}