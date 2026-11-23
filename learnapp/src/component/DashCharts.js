import React, { useState, useEffect, useMemo } from 'react';

// Pure SVG charts, no chart library to install.
// Colours come from the CSS variables set on the dashboard root (--d-brand, --d-green, ...),
// so every chart follows the light and dark theme automatically.

export const TONE = {
    brand: 'text-[color:var(--d-brand)]',
    green: 'text-[color:var(--d-green)]',
    blue: 'text-[color:var(--d-blue)]',
    amber: 'text-[color:var(--d-amber)]',
    muted: 'text-[color:var(--d-track)]',
};

const clamp = (n, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, Number(n) || 0));

// Round the top of a chart up to a clean number: 42 -> 50, 130 -> 200
function niceMax(v) {
    if (v <= 0) return 10;
    const p = 10 ** Math.floor(Math.log10(v));
    const n = v / p;
    const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return step * p;
}

// True after the first paint, so rings and bars animate in from zero
function useMounted() {
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        const id = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(id);
    }, []);
    return mounted;
}

const fmtDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/* Donut: segments = [{ label, value, tone }] */
export function Donut({ segments, size = 176, thickness = 20, centerValue, centerLabel }) {
    const [active, setActive] = useState(null);
    const mounted = useMounted();
    const r = (size - thickness) / 2;
    const c = 2 * Math.PI * r;
    const total = segments.reduce((sum, s) => sum + s.value, 0);
    const visible = segments.filter((s) => s.value > 0).length;
    const gap = visible > 1 ? 3 : 0;
    const shown = active !== null ? segments[active] : null;
    let offset = 0;

    return (
        <div className="relative inline-block">
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                role="img"
                aria-label={segments.map((s) => `${s.label} ${s.value}`).join(', ')}
            >
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={thickness}
                    className={TONE.muted}
                />
                <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
                    {segments.map((s, i) => {
                        const len = total && mounted ? (s.value / total) * c : 0;
                        const dash = Math.max(len - gap, 0);
                        const el = (
                            <circle
                                key={s.label}
                                cx={size / 2}
                                cy={size / 2}
                                r={r}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={thickness}
                                strokeDasharray={`${dash} ${c - dash}`}
                                strokeDashoffset={-offset}
                                opacity={active === null || active === i ? 1 : 0.3}
                                className={`${TONE[s.tone]} transition-all duration-700 motion-reduce:transition-none`}
                                onMouseEnter={() => setActive(i)}
                                onMouseLeave={() => setActive(null)}
                            />
                        );
                        offset += total ? (s.value / total) * c : 0;
                        return el;
                    })}
                </g>
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-bold">{shown ? shown.value : centerValue}</span>
                <span className="text-xs text-[color:var(--d-muted)]">{shown ? shown.label : centerLabel}</span>
            </div>
        </div>
    );
}

/* Ring: one value from 0 to 100 */
export function Ring({ value = 0, size = 96, thickness = 10, tone = 'brand', showLabel = true }) {
    const mounted = useMounted();
    const v = clamp(value);
    const r = (size - thickness) / 2;
    const c = 2 * Math.PI * r;
    return (
        <div className="relative inline-flex shrink-0">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${v}%`}>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={thickness} className={TONE.muted} />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={thickness}
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={mounted ? c - (v / 100) * c : c}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    className={`${TONE[tone]} transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none`}
                />
            </svg>
            {showLabel && (
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{v}%</span>
            )}
        </div>
    );
}

/* Vertical bars with grid lines and a hover tooltip: data = [{ label, value, tip }] */
export function BarChart({ data, height = 200, unit = 'min' }) {
    const [active, setActive] = useState(null);
    const W = 560;
    const H = height;
    const padL = 34;
    const padR = 8;
    const padT = 14;
    const padB = 26;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
    const slot = innerW / Math.max(data.length, 1);
    const bw = Math.min(34, slot * 0.62);
    const labelEvery = Math.ceil(data.length / 8);

    return (
        <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full"
            role="img"
            aria-label={data.map((d) => `${d.tip || d.label}: ${d.value} ${unit}`).join(', ')}
        >
            {[0, 0.5, 1].map((t) => {
                const y = padT + innerH - t * innerH;
                return (
                    <g key={t}>
                        <line
                            x1={padL}
                            x2={W - padR}
                            y1={y}
                            y2={y}
                            stroke="currentColor"
                            strokeDasharray={t === 0 ? undefined : '3 5'}
                            className="text-[color:var(--d-line)]"
                        />
                        <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" className="fill-[color:var(--d-muted)]">
                            {Math.round(max * t)}
                        </text>
                    </g>
                );
            })}

            {data.map((d, i) => {
                const h = (d.value / max) * innerH;
                const x = padL + i * slot + (slot - bw) / 2;
                const y = padT + innerH - h;
                const on = active === i;
                return (
                    <g key={`${d.label}-${i}`} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
                        <rect x={padL + i * slot} y={padT} width={slot} height={innerH} fill="transparent" />
                        <rect
                            x={x}
                            y={y}
                            width={bw}
                            height={d.value > 0 ? Math.max(h, 3) : 0}
                            rx="5"
                            fill="currentColor"
                            opacity={active === null || on ? 1 : 0.4}
                            className={`${TONE.brand} transition-opacity`}
                        />
                        {i % labelEvery === 0 && (
                            <text x={x + bw / 2} y={H - 8} textAnchor="middle" fontSize="11" className="fill-[color:var(--d-muted)]">
                                {d.label}
                            </text>
                        )}
                    </g>
                );
            })}

            {active !== null && (() => {
                const d = data[active];
                const text = `${d.tip || d.label}: ${d.value} ${unit}`;
                const w = text.length * 6.4 + 18;
                const cx = padL + active * slot + slot / 2;
                const x = Math.min(Math.max(cx - w / 2, padL), W - padR - w);
                const barTop = padT + innerH - (d.value / max) * innerH;
                const y = Math.max(barTop - 34, 2);
                return (
                    <g pointerEvents="none">
                        <rect x={x} y={y} width={w} height="24" rx="6" className="fill-[color:var(--d-text)]" />
                        <text x={x + w / 2} y={y + 16} textAnchor="middle" fontSize="12" className="fill-[color:var(--d-bg)]">
                            {text}
                        </text>
                    </g>
                );
            })()}
        </svg>
    );
}

/* Horizontal progress bars: items = [{ label, value (0-100), right, tone }] */
export function HBars({ items, tone = 'brand' }) {
    const mounted = useMounted();
    return (
        <ul className="space-y-4">
            {items.map((it) => (
                <li key={it.key || it.label}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                        <span className="truncate">{it.label}</span>
                        <span className="shrink-0 text-xs font-semibold text-[color:var(--d-muted)]">{it.right ?? `${it.value}%`}</span>
                    </div>
                    <svg className="block h-2 w-full" aria-hidden="true">
                        <rect width="100%" height="8" rx="4" className="fill-[color:var(--d-track)]" />
                        <rect
                            width={`${mounted ? clamp(it.value) : 0}%`}
                            height="8"
                            rx="4"
                            fill="currentColor"
                            className={`${TONE[it.tone || tone]} transition-all duration-700 motion-reduce:transition-none`}
                        />
                    </svg>
                </li>
            ))}
        </ul>
    );
}

/* Small trend line for stat tiles */
export function Sparkline({ values, tone = 'brand', height = 36 }) {
    const W = 120;
    const max = Math.max(...values, 1);
    const step = W / Math.max(values.length - 1, 1);
    const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(height - 3 - (v / max) * (height - 8)).toFixed(1)}`);
    return (
        <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className={`h-9 w-full ${TONE[tone]}`} aria-hidden="true">
            <polygon points={`0,${height} ${pts.join(' ')} ${W},${height}`} fill="currentColor" opacity="0.15" />
            <polyline points={pts.join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
    );
}

/* Calendar heatmap of study minutes: days = [{ date: 'YYYY-MM-DD', minutes }] in date order */
const LEVEL_OPACITY = [1, 0.3, 0.5, 0.75, 1];

export function Heatmap({ days }) {
    const cell = 14;
    const gap = 4;
    const labelW = 30;
    const top = 4;

    const { cols, max } = useMemo(() => {
        if (!days.length) return { cols: [], max: 0 };
        const first = new Date(`${days[0].date}T00:00:00`);
        const lead = (first.getDay() + 6) % 7; // weeks start on Monday
        const cells = [...Array(lead).fill(null), ...days];
        const out = [];
        for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));
        return { cols: out, max: Math.max(0, ...days.map((d) => d.minutes)) };
    }, [days]);

    const level = (m) => (m <= 0 ? 0 : m <= max * 0.25 ? 1 : m <= max * 0.5 ? 2 : m <= max * 0.75 ? 3 : 4);
    const W = labelW + cols.length * (cell + gap);
    const H = top + 7 * (cell + gap);

    return (
        <div>
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Study activity for each day of the last weeks">
                {['Mon', '', 'Wed', '', 'Fri', '', ''].map((d, i) =>
                    d ? (
                        <text key={d} x="0" y={top + i * (cell + gap) + cell - 3} fontSize="10" className="fill-[color:var(--d-muted)]">
                            {d}
                        </text>
                    ) : null
                )}
                {cols.map((col, ci) =>
                    col.map((d, ri) =>
                        d ? (
                            <rect
                                key={d.date}
                                x={labelW + ci * (cell + gap)}
                                y={top + ri * (cell + gap)}
                                width={cell}
                                height={cell}
                                rx="3"
                                fill="currentColor"
                                fillOpacity={LEVEL_OPACITY[level(d.minutes)]}
                                className={level(d.minutes) === 0 ? TONE.muted : TONE.brand}
                            >
                                <title>{`${fmtDate(d.date)}: ${d.minutes} min`}</title>
                            </rect>
                        ) : null
                    )
                )}
            </svg>
            <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-[color:var(--d-muted)]">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((l) => (
                    <svg key={l} width="12" height="12" aria-hidden="true">
                        <rect width="12" height="12" rx="3" fill="currentColor" fillOpacity={LEVEL_OPACITY[l]} className={l === 0 ? TONE.muted : TONE.brand} />
                    </svg>
                ))}
                <span>More</span>
            </div>
        </div>
    );
}