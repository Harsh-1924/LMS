import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

// ---- EDIT THESE ------------------------------------------------------------
const LABEL = 'SS'; // text logo. Try 'SNEAK SMART' if you prefer the full name
const LOGO_SRC = null; // or import your logo image and put it here, e.g. import logo from '../assets/logo.png'
const BG = '#000000';
const FG = '#f04800';
const JG = '#ffff'
const DURATION = 3200; // ms for the whole intro (plays once)
const FONT_SIZE = 'clamp(3.5rem, 11vw, 7rem)'; // logo size
// ring shape
const PAD = 40; // gap between the logo and the ring (px)
const WAVES = 10; // number of wobbles
// ---------------------------------------------------------------------------

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Full wobbly circle that starts on the right side and runs once around, counter-clockwise.
function buildPath(S, R, amp) {
  const c = S / 2;
  const steps = 300;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    // wobble eases to zero at start/end so the ring closes cleanly
    const wob = amp * Math.sin(WAVES * t) * Math.pow(Math.sin(t / 2), 0.3);
    const r = R + wob;
    d += `${i === 0 ? 'M' : 'L'}${(c + r * Math.cos(t)).toFixed(2)} ${(c - r * Math.sin(t)).toFixed(2)} `;
  }
  return d + 'Z';
}

// onDone: called when the intro has finished and faded out (use it to show your page)
export default function Loading({ onDone }) {
  const rootRef = useRef(null);
  const boxRef = useRef(null);
  const dotRef = useRef(null);
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const headRef = useRef(null);
  const [geo, setGeo] = useState(null);
  const [done, setDone] = useState(false);

  // Measure the logo so the ring fully surrounds it
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    // radius reaches past the corners of the logo, so the ring wraps ALL of it
    const R = Math.hypot(w, h) / 2 + PAD;
    const amp = R * 0.06;
    const S = 2 * (R + amp + 14);
    setGeo({ w, h, R, amp, S });
  }, []);

  // One-shot animation: draw ring -> hold -> fade out -> done
  useEffect(() => {
    const path = pathRef.current;
    if (!path || !geo) return;

    const finish = () => {
      setDone(true);
      if (onDone) onDone();
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = setTimeout(finish, 600);
      return () => clearTimeout(id);
    }

    const L = path.getTotalLength();
    const start = performance.now();
    let raf;
    let cancelled = false;

    const frame = (now) => {
      // Stop quietly if the loader was removed/remounted while the loop was running
      const root = rootRef.current;
      const box = boxRef.current;
      const svg = svgRef.current;
      const head = headRef.current;
      const dotEl = dotRef.current;
      if (cancelled || !root || !box || !svg || !head || !dotEl || !path.isConnected) return;

      const t = clamp01((now - start) / DURATION);

      // timeline (fractions of DURATION)
      // 0.00-0.15  logo + full stop
      // 0.15-0.70  ring draws all the way around
      // 0.70-0.80  closed ring holds
      // 0.80-1.00  everything fades out, page is revealed
      const p = easeInOut(clamp01((t - 0.15) / 0.55));
      const ringIn = t < 0.15 ? 0 : 1;
      const out = clamp01((t - 0.8) / 0.2);

      path.style.strokeDasharray = `${p * L} ${L + 10}`;
      svg.style.opacity = ringIn;

      const pt = path.getPointAtLength(p * L);
      head.setAttribute('cx', pt.x);
      head.setAttribute('cy', pt.y);

      // full stop hides while the ring is drawing, returns when it is complete
      const dot = t < 0.1 ? 1 : t < 0.15 ? 1 - (t - 0.1) / 0.05 : t < 0.7 ? 0 : clamp01((t - 0.7) / 0.1);
      dotEl.style.opacity = dot;

      // reveal: overlay fades out while the logo scales up and blurs slightly
      const e = easeInOut(out);
      root.style.opacity = 1 - e;
      root.style.pointerEvents = out > 0 ? 'none' : 'auto';
      box.style.transform = `scale(${1 + e * 0.12})`;
      box.style.filter = `blur(${e * 6}px)`;

      if (t >= 1) {
        finish();
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo]);

  if (done) return null;

  const glow = '0 0 10px rgba(255,255,255,.9), 0 0 30px rgba(255,255,255,.45)';
  const textStyle = {
    color: FG,
    fontSize: FONT_SIZE,
    fontWeight: 600, // semibold
    lineHeight: 1,
    // textShadow: glow,
  };
  const textStylo = {
    color: "#ffff",
    fontSize: FONT_SIZE,
    fontWeight: 600, // semibold
    lineHeight: 1,
    textShadow: glow,
  };

  return (
    <div
      ref={rootRef}
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center overflow-hidden"
      style={{ background: BG, zIndex: 9999 }}
      role="status"
    >
      <span className="visually-hidden">Loading...</span>

      <div ref={boxRef} className="position-relative d-flex align-items-baseline" aria-hidden="true">
        {LOGO_SRC ? (
          <img src={LOGO_SRC} alt="" style={{ height: '1em', fontSize: FONT_SIZE, filter: `drop-shadow(0 0 10px ${FG})` }} />
        ) : (
          <span style={{ ...textStyle, letterSpacing: '0.2em' }}>{LABEL}</span>
        )}
        <span ref={dotRef} style={textStylo}>
          .
        </span>

        {/* Wavy ring: centred on the logo, big enough to wrap all of it */}
        {geo && (
          <svg
            ref={svgRef}
            width={geo.S}
            height={geo.S}
            className="position-absolute"
            style={{
              left: geo.w / 2 - geo.S / 2,
              top: geo.h / 2 - geo.S / 2,
              overflow: 'visible',
              opacity: 0,
              pointerEvents: 'none',
            }}
          >
            <path
              ref={pathRef}
              d={buildPath(geo.S, geo.R, geo.amp)}
              fill="none"
              stroke={JG}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0 0 4px rgba(255,255,255,.8))' }}
            />
            <circle
              ref={headRef}
              r="4"
              fill={JG}
              style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,1))' }}
            />
          </svg>
        )}
      </div>
    </div>
  );
}