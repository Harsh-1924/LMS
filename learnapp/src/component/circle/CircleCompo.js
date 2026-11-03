import React, { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';

// ---- PALETTE: Warm Paper & Academic Cobalt --------------------------------
const COBALT = '#2563EB';
const COBALT_SOFT = '#EFF6FF'; // light tint of cobalt
const CHARCOAL = '#18181B';
const EMERALD = '#10B981';
const WHITE = '#FFFFFF';

// bg = open card, num = big number, accent = title + text, wave = wavy line
const items = [
   {
      title: 'Learn at your pace',
      text: 'Open a subject, read each topic and mark it done when you are ready.',
      bg: COBALT, num: WHITE, accent: WHITE, wave: 'rgba(255,255,255,0.14)',
   },
   {
      title: 'Teach your way',
      text: 'Instructors add and edit topics any time, so the material stays current.',
      bg: CHARCOAL, num: '#60A5FA', accent: WHITE, wave: 'rgba(255,255,255,0.08)',
   },
   {
      title: 'Track your progress',
      text: 'Completed topics turn green, so you always see what is left.',
      bg: EMERALD, num: CHARCOAL, accent: CHARCOAL, wave: 'rgba(0,0,0,0.10)',
   },
   {
      title: 'Join the community',
      text: 'Ask questions and get answers from classmates and educators.',
      bg: COBALT_SOFT, num: COBALT, accent: CHARCOAL, wave: 'rgba(37,99,235,0.10)',
   },
];

const n = items.length;
const GAP = 12; // px gap between cards
const EASE = [0.22, 1, 0.36, 1];
// The open card changes size through framer-motion's layout animation,
// which moves cards with transforms instead of animating width or flex-grow.
const LAYOUT = { type: 'spring', stiffness: 500, damping: 42 };

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap');

.cc { font-family:'DM Sans',system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
.cc-head { font-family:'Plus Jakarta Sans','DM Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.cc-mono { font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,monospace; font-variant-numeric:tabular-nums; }
`;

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
      <MotionConfig reducedMotion="user">
         <section className="cc bg-[#F8F9FA] px-4 py-16 text-zinc-900 md:px-8 md:py-24">
            <style>{css}</style>

            <motion.h2
               className="cc-head pb-10 text-center text-2xl font-bold md:text-4xl"
               initial={{ opacity: 0, y: 8 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true, margin: '-40px' }}
               transition={{ duration: 0.4, ease: EASE }}
            >
               How it works
            </motion.h2>

            <div
               ref={trackRef}
               className="mx-auto flex h-[420px] w-full max-w-8xl select-none md:h-[500px]"
               style={{ gap: GAP }}
               role="tablist"
               aria-label="Highlights"
            >
               {items.map((it, i) => {
                  const isActive = i === active;
                  return (
                     <motion.button
                        key={it.title}
                        layout
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={it.title}
                        onClick={() => setActive(i)}
                        initial={{ opacity: 0, y: 8 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-40px' }}
                        transition={{
                           layout: LAYOUT,
                           default: { duration: 0.35, ease: EASE, delay: i * 0.04 },
                        }}
                        className={`relative overflow-hidden border text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] ${isActive ? '' : 'border-zinc-200 bg-white hover:bg-zinc-100'
                           }`}
                        style={{
                           // basis is always the strip width; the open card takes all leftover space.
                           // The size change itself is animated by `layout`, using transforms.
                           flex: `${isActive ? 1 : 0} 0 ${strip}px`,
                           minWidth: strip,
                           borderRadius: 16, // set here so framer-motion keeps corners round while animating
                           cursor: isActive ? 'default' : 'pointer',
                           ...(isActive ? { backgroundColor: it.bg, borderColor: it.bg } : {}),
                        }}
                     >
                        {/* Content layer: fixed width = open width */}
                        <motion.div layout className="absolute left-0 top-0 h-full" style={{ width: contentW }}>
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
                                 className="transition-[stroke] duration-300"
                                 style={{ stroke: isActive ? it.wave : '#E4E4E7' }}
                              />
                           </svg>

                           {/* Number: centred in the collapsed strip */}
                           <span
                              className="cc-mono absolute left-0 top-4 block text-center text-4xl font-semibold leading-none transition-colors duration-300 md:top-6 md:text-6xl"
                              style={{
                                 width: strip,
                                 color: isActive ? it.num : CHARCOAL,
                              }}
                           >
                              {i + 1}
                           </span>

                           {/* Title + text: fade in after the card has started opening */}
                           <motion.div
                              className="absolute top-0 h-full"
                              style={{ left: strip, right: 24, color: it.accent }}
                              initial={false}
                              animate={{ opacity: isActive ? 1 : 0, x: isActive ? 0 : 24 }}
                              transition={{ duration: 0.35, ease: EASE, delay: isActive ? 0.2 : 0 }}
                           >
                              <span className="cc-head mt-4 block text-3xl font-bold leading-[1.1] md:mt-6 md:text-5xl">
                                 {it.title}
                              </span>
                              <span className="absolute bottom-6 left-0 block max-w-xl text-sm leading-relaxed md:bottom-10 md:text-lg">
                                 {it.text}
                              </span>
                           </motion.div>
                        </motion.div>
                     </motion.button>
                  );
               })}
            </div>
         </section>
      </MotionConfig>
   );
}