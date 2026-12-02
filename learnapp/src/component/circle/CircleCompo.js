import React, { useEffect, useRef, useState } from 'react';

// ---- BRAND COLOURS: change these to match your palette --------------------
const BRAND = '#f04800'; // orange used in the old component
const INK = '#0a0a0a';
const WHITE = '#ffffff';
const TINT = '#ffd9c9'; // light tint of the brand colour
const SOFT = '#ff8a5c'; // mid tint of the brand colour
const IDLE_BG = '#f4f4f4'; // collapsed card background

// bg = open card, num = big number, accent = title + text, wave = wavy line
const items = [
   {
      title: 'Learn at your pace',
      text: 'Open a subject, read each topic and mark it done when you are ready.',
      bg: BRAND, num: INK, accent: WHITE, wave: 'rgba(0,0,0,0.12)',
   },
   {
      title: 'Teach your way',
      text: 'Instructors add and edit topics any time, so the material stays current.',
      bg: INK, num: BRAND, accent: WHITE, wave: 'rgba(255,255,255,0.10)',
   },
   {
      title: 'Track your progress',
      text: 'Completed topics turn green, so you always see what is left.',
      bg: SOFT, num: INK, accent: INK, wave: 'rgba(0,0,0,0.10)',
   },
   {
      title: 'Join the community',
      text: 'Ask questions and get answers from classmates and educators.',
      bg: TINT, num: BRAND, accent: INK, wave: 'rgba(240,72,0,0.18)',
   },
];

const n = items.length;
const GAP = 12; // px gap between cards
const EASE = 'cubic-bezier(.65,0,.35,1)'; // smooth in-out
const DURATION = 800; // ms

export default function CircleCompo() {
   const [active, setActive] = useState(0);
   const [strip, setStrip] = useState(72); // width of a collapsed card (px)
   const [trackW, setTrackW] = useState(0); // width of the card row (px)
   const trackRef = useRef(null);

   // Responsive strip width
   useEffect(() => {
      const measure = () => setStrip(window.innerWidth < 768 ? 44 : 72);
      measure();
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
   }, []);

   // Width of the card row
   useEffect(() => {
      const el = trackRef.current;
      if (!el) return;
      const ro = new ResizeObserver(() => setTrackW(el.clientWidth));
      ro.observe(el);
      setTrackW(el.clientWidth);
      return () => ro.disconnect();
   }, []);

   // Final width of the open card. Content inside uses this fixed width, so the text
   // is revealed as the card grows instead of re-wrapping (that is what keeps it smooth).
   const contentW = Math.max(0, trackW - (n - 1) * (strip + GAP));

   return (
      <section className="bg-white px-4 py-16 text-[#0a0a0a] md:px-8 md:py-24">
         <h2 className="pb-8 text-center text-2xl font-medium md:text-3xl">
            How it <span className="font-serif italic">works</span>
         </h2>

         <div
            ref={trackRef}
            className="flex h-[420px] w-full select-none md:h-[500px]"
            style={{ gap: GAP }}
            role="tablist"
            aria-label="Highlights"
         >
            {items.map((it, i) => {
               const isActive = i === active;
               return (
                  <button
                     key={it.title}
                     type="button"
                     role="tab"
                     aria-selected={isActive}
                     aria-label={it.title}
                     onClick={() => setActive(i)}
                     className="relative overflow-hidden rounded-2xl text-left will-change-[flex-grow] motion-reduce:!transition-none"
                     style={{
                        // basis is always the strip width; only flex-grow animates (0 -> 1),
                        // so the open card takes all leftover space and the motion stays smooth
                        flex: `${isActive ? 1 : 0} 0 ${strip}px`,
                        minWidth: strip,
                        backgroundColor: isActive ? it.bg : IDLE_BG,
                        cursor: isActive ? 'default' : 'pointer',
                        transition: `flex-grow ${DURATION}ms ${EASE}, background-color ${DURATION}ms ${EASE}`,
                     }}
                  >
                     {/* Content layer: fixed width = open width */}
                     <div className="absolute left-0 top-0 h-full" style={{ width: contentW }}>
                        {/* Wavy line */}
                        <svg
                           viewBox="0 0 1000 400"
                           preserveAspectRatio="none"
                           className="pointer-events-none absolute inset-0 h-full w-full"
                           aria-hidden="true"
                        >
                           <path
                              d="M -40 300 C 40 120 200 80 270 220 C 330 340 430 330 500 190 C 560 70 590 -10 640 -10 C 700 -10 730 120 790 230 C 850 340 950 340 1040 200"
                              fill="none"
                              strokeWidth="90"
                              style={{
                                 stroke: isActive ? it.wave : '#d4d4d8',
                                 transition: `stroke ${DURATION}ms ${EASE}`,
                              }}
                           />
                        </svg>

                        {/* Number: centred in the collapsed strip */}
                        <span
                           className="absolute left-0 top-4 block text-center text-5xl font-bold leading-none md:top-6 md:text-7xl"
                           style={{
                              width: strip,
                              color: isActive ? it.num : INK,
                              transition: `color ${DURATION}ms ${EASE}`,
                           }}
                        >
                           {i + 1}
                        </span>

                        {/* Title + text: fade in after the card has started opening */}
                        <div
                           className="absolute top-0 h-full"
                           style={{
                              left: strip,
                              right: 24,
                              color: it.accent,
                              opacity: isActive ? 1 : 0,
                              transform: `translateX(${isActive ? 0 : 24}px)`,
                              transition: `opacity 500ms ${EASE} ${isActive ? 300 : 0}ms, transform 600ms ${EASE} ${isActive ? 300 : 0}ms`,
                           }}
                        >
                           <span className="mt-4 block font-serif text-3xl italic leading-tight md:mt-6 md:text-6xl">
                              {it.title}
                           </span>
                           <span className="absolute bottom-6 left-0 block max-w-xl text-sm leading-relaxed md:bottom-10 md:text-lg">
                              {it.text}
                           </span>
                        </div>
                     </div>
                  </button>
               );
            })}
         </div>
      </section>
   );
}