import React, { useEffect, useRef, useState } from 'react';

// The "SneakSmart" wordmark drawn with particles.
// They fly in to form the word, push away from your cursor / finger, and every few
// seconds morph into the "SS" mark and back. Click or tap to morph right away.
//
// Colors: `primary` paints "Sneak" (and the first S of the mark),
// `accent` paints "Smart" (and the second S). Defaults follow the
// Warm Paper & Academic Cobalt palette, for a light background.

// Sampling colors only tell the two letter groups apart in the hidden canvas.
// They are never shown, so they don't depend on the display colors.
const SAMPLE_A = '#ffffff';
const SAMPLE_B = '#f04800';

const HOLD_WORD = 5500; // ms the full wordmark stays
const HOLD_MARK = 2400; // ms the "SS" mark stays
const MAX_PARTICLES = 5000;

const font = (fs) => `800 ${fs}px "Plus Jakarta Sans", Manrope, sans-serif`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@800&display=swap');`;

export default function ParticleLogo({ primary = '#18181B', accent = '#2563EB' }) {
    const wrapRef = useRef(null);
    const canvasRef = useRef(null);
    const [boxH, setBoxH] = useState(null);

    // Read inside the animation loop so a prop change shows up on the next frame
    const colors = useRef({ primary, accent });
    colors.current = { primary, accent };

    useEffect(() => {
        const wrap = wrapRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const off = document.createElement('canvas'); // hidden canvas the text is drawn on, then sampled
        const octx = off.getContext('2d', { willReadFrequently: true });
        const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        let W = 0, H = 0, lastW = 0, lastH = 0, step = 4, dot = 3, count = 0;
        let X, Y, VX, VY, TX, TY, CI, NCI, GO; // one entry per particle
        let sets = [];
        let shape = 0;
        let raf = 0, timer = 0, resizeTimer = 0;
        let visible = true, alive = true;
        const mouse = { x: -9999, y: -9999 };

        // Draw text into the hidden canvas, keep the dots that land on a letter
        const makeSet = (text, split, fs, stepHere) => {
            off.width = W;
            off.height = H;
            octx.font = font(fs);
            octx.textBaseline = 'alphabetic';
            let x = 0;
            [...text].forEach((ch, i) => {
                octx.fillStyle = i < split ? SAMPLE_A : SAMPLE_B;
                octx.fillText(ch, x, fs * 0.8);
                x += octx.measureText(ch).width - 0.05 * fs; // same tight tracking as before
            });
            const data = octx.getImageData(0, 0, W, H).data;
            const pts = [];
            for (let y = stepHere / 2; y < H; y += stepHere) {
                for (let xx = stepHere / 2; xx < W; xx += stepHere) {
                    const i = ((y | 0) * W + (xx | 0)) * 4;
                    if (data[i + 3] > 140) {
                        pts.push({ x: xx, y, c: data[i + 1] > 200 ? 0 : 1, k: xx + Math.random() * stepHere * 2 });
                    }
                }
            }
            // sorted left to right, so a morph sweeps across instead of scrambling
            return pts.sort((a, b) => a.k - b.k);
        };

        // Send every particle to its spot in shape `si`. `delayed` staggers the start (left to right).
        const applyTargets = (si, delayed) => {
            const s = sets[si];
            const jitter = step * 0.5;
            const dup = count > s.length;
            for (let i = 0; i < count; i++) {
                const p = s[Math.min(s.length - 1, Math.floor((i * s.length) / count))];
                TX[i] = p.x + (dup ? (Math.random() - 0.5) * jitter : 0);
                TY[i] = p.y + (dup ? (Math.random() - 0.5) * jitter : 0);
                NCI[i] = p.c;
                GO[i] = delayed ? Math.round((p.x / W) * 24 + Math.random() * 18) : 0;
                if (!delayed) CI[i] = p.c;
            }
        };

        const build = () => {
            W = Math.round(wrap.clientWidth);
            if (!W) return;

            // font size that makes "SneakSmart" fill the width exactly
            octx.font = font(100);
            const total = [...'SneakSmart'].reduce((sum, ch) => sum + octx.measureText(ch).width - 5, 0);
            const fs = (100 * W) / total;
            H = Math.round(fs * 0.9);

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = W * dpr;
            canvas.height = H * dpr;
            canvas.style.width = `${W}px`;
            canvas.style.height = `${H}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            // fewer, slightly smaller dots on narrow screens keeps phones smooth
            step = clamp(W / 230, 2, 4.5);
            dot = Math.max(1.6, step * 0.78);

            sets = [makeSet('SneakSmart', 5, fs, step), makeSet('SS', 1, fs, step * 0.55)];
            const n = clamp(Math.max(sets[0].length, sets[1].length), 1, MAX_PARTICLES);

            const oldX = X, oldY = Y, oldN = count;
            count = n;
            X = new Float32Array(n); Y = new Float32Array(n);
            VX = new Float32Array(n); VY = new Float32Array(n);
            TX = new Float32Array(n); TY = new Float32Array(n);
            CI = new Uint8Array(n); NCI = new Uint8Array(n); GO = new Uint16Array(n);

            for (let i = 0; i < n; i++) {
                if (oldX) {
                    // resize: keep particles where they were, scaled to the new size
                    const j = i % oldN;
                    X[i] = oldX[j] * (W / lastW);
                    Y[i] = oldY[j] * (H / lastH);
                } else {
                    // first build: start scattered, then fly in
                    X[i] = Math.random() * W;
                    Y[i] = (Math.random() * 2 - 0.5) * H;
                }
            }
            applyTargets(shape, !oldX && !reduced);
            if (!oldX) CI.set(NCI);
            // reduced motion: draw the word in place, no fly-in
            if (!oldX && reduced) {
                X.set(TX);
                Y.set(TY);
            }

            lastW = W;
            lastH = H;
            setBoxH(H);
        };

        const frame = () => {
            raf = 0;
            if (!alive || !visible || document.hidden) return; // paused, restarted by kick()
            ctx.clearRect(0, 0, W, H);

            const R = clamp(W * 0.08, 36, 90);
            const R2 = R * R;
            let moving = mouse.x > -1000;

            for (let i = 0; i < count; i++) {
                if (GO[i] > 0) {
                    GO[i]--;
                    if (GO[i] === 0) CI[i] = NCI[i];
                    moving = true;
                } else {
                    VX[i] += (TX[i] - X[i]) * 0.07;
                    VY[i] += (TY[i] - Y[i]) * 0.07;
                }
                const dx = X[i] - mouse.x;
                const dy = Y[i] - mouse.y;
                const d2 = dx * dx + dy * dy;
                if (d2 < R2) {
                    const d = Math.sqrt(d2) || 1;
                    const f = (1 - d / R) * 5;
                    VX[i] += (dx / d) * f;
                    VY[i] += (dy / d) * f;
                }
                VX[i] *= 0.8;
                VY[i] *= 0.8;
                X[i] += VX[i];
                Y[i] += VY[i];
                if (
                    !moving &&
                    (Math.abs(VX[i]) > 0.02 || Math.abs(VY[i]) > 0.02 || Math.abs(TX[i] - X[i]) > 0.1 || Math.abs(TY[i] - Y[i]) > 0.1)
                ) {
                    moving = true;
                }
            }

            ctx.fillStyle = colors.current.primary;
            for (let i = 0; i < count; i++) if (CI[i] === 0) ctx.fillRect(X[i], Y[i], dot, dot);
            ctx.fillStyle = colors.current.accent;
            for (let i = 0; i < count; i++) if (CI[i] === 1) ctx.fillRect(X[i], Y[i], dot, dot);

            // everything has settled: stop drawing until something moves again
            if (moving) raf = requestAnimationFrame(frame);
        };

        const kick = () => {
            if (!raf && alive) raf = requestAnimationFrame(frame);
        };

        const schedule = () => {
            clearTimeout(timer);
            if (reduced) return; // no automatic morphing; click still works
            timer = setTimeout(morph, shape === 0 ? HOLD_WORD : HOLD_MARK);
        };
        function morph() {
            if (!sets.length) return;
            shape = (shape + 1) % sets.length;
            applyTargets(shape, true);
            kick();
            schedule();
        }

        // pointer: cursor or finger pushes particles away
        const onMove = (e) => {
            if (reduced) return;
            const r = canvas.getBoundingClientRect();
            mouse.x = e.clientX - r.left;
            mouse.y = e.clientY - r.top;
            kick();
        };
        const onLeave = () => {
            mouse.x = mouse.y = -9999;
            kick();
        };
        const onUp = (e) => e.pointerType !== 'mouse' && onLeave();
        canvas.style.touchAction = 'pan-y'; // vertical page scrolling still works on phones
        canvas.addEventListener('pointermove', onMove);
        canvas.addEventListener('pointerleave', onLeave);
        canvas.addEventListener('pointercancel', onLeave);
        canvas.addEventListener('pointerup', onUp);
        canvas.addEventListener('click', morph);

        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) kick();
        });
        io.observe(wrap);

        const ro = new ResizeObserver(() => {
            if (Math.round(wrap.clientWidth) === lastW) return; // height changes are ours, ignore
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                build();
                kick();
            }, 150);
        });
        ro.observe(wrap);

        const onVisibility = () => !document.hidden && kick();
        document.addEventListener('visibilitychange', onVisibility);

        // wait for the web font, or the sampled letters would use a fallback font
        (async () => {
            try {
                await Promise.all([document.fonts.load(font(100)), document.fonts.ready]);
            } catch (e) {
                /* build anyway with the fallback font */
            }
            if (!alive) return;
            build();
            schedule();
            kick();
        })();

        return () => {
            alive = false;
            cancelAnimationFrame(raf);
            clearTimeout(timer);
            clearTimeout(resizeTimer);
            io.disconnect();
            ro.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            canvas.removeEventListener('pointermove', onMove);
            canvas.removeEventListener('pointerleave', onLeave);
            canvas.removeEventListener('pointercancel', onLeave);
            canvas.removeEventListener('pointerup', onUp);
            canvas.removeEventListener('click', morph);
        };
    }, []);

    return (
        <div ref={wrapRef} style={{ height: boxH || 'clamp(56px, 15vw, 140px)' }}>
            <style>{FONT_CSS}</style>
            <canvas ref={canvasRef} aria-hidden="true" className="block cursor-pointer" />
        </div>
    );
}