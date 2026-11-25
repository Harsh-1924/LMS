import React, { useState, useRef, useEffect, useId } from 'react';

// Styles for the dropdown. Add them to the page's <style> tag (see usage below).
// Uses the same CSS variables as your .cl page, with fallbacks so it also works elsewhere.
export const dropdownCss = `
.dd { position:relative; }
.dd-btn { width:100%; height:42px; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:0 12px; font:inherit; color:var(--ink,#14201a); background:#fff; border:1.5px solid var(--line,#d9e1dc); border-radius:10px; cursor:pointer; text-align:left; transition:border-color .15s, box-shadow .15s; }
.dd-btn:hover { border-color:#b7c4bc; }
.dd-btn:focus-visible, .dd.is-open .dd-btn { outline:none; border-color:var(--brand,#158c43); box-shadow:0 0 0 4px rgba(21,140,67,.15); }
.dd-text { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dd-text.is-placeholder { color:var(--muted,#5d6b63); }
.dd-caret { flex:none; color:var(--muted,#5d6b63); transition:transform .15s; }
.dd.is-open .dd-caret { transform:rotate(180deg); }

.dd-menu { position:absolute; z-index:30; left:0; right:0; top:calc(100% + 6px); max-height:260px; overflow:auto; margin:0; padding:6px; list-style:none; background:#fff; border:1.5px solid var(--line,#d9e1dc); border-radius:12px; box-shadow:0 12px 28px rgba(20,32,26,.14); }
.dd-opt { display:flex; align-items:center; gap:10px; padding:9px 10px; border-radius:8px; cursor:pointer; font-size:.95rem; }
.dd-opt.is-active { background:#eef4f0; }
.dd-opt[aria-selected="true"] { font-weight:600; color:var(--brand,#158c43); }
.dd-opt .n { margin-left:auto; color:var(--muted,#5d6b63); font-weight:400; font-size:.85rem; }
.dd-tick { margin-left:auto; flex:none; }
.dd-box { width:17px; height:17px; flex:none; display:grid; place-items:center; border:1.5px solid #b7c4bc; border-radius:5px; background:#fff; color:#fff; }
.dd-opt[aria-selected="true"] .dd-box { background:var(--brand,#158c43); border-color:var(--brand,#158c43); }
.dd-box svg { opacity:0; }
.dd-opt[aria-selected="true"] .dd-box svg { opacity:1; }
.dd-empty { padding:10px; color:var(--muted,#5d6b63); font-size:.9rem; }
@media (prefers-reduced-motion: reduce) { .dd *, .dd-caret { transition:none !important; } }
`;

/**
 * Props
 *  label        accessible name, e.g. "Sort courses"
 *  options      [{ value, label, count? }]
 *  value        single mode: one value      | multiple mode: array of values
 *  onChange     single mode: (value) => {}  | multiple mode: (arrayOfValues) => {}
 *  multiple     true for checkbox-style multi select (menu stays open while picking)
 *  placeholder  text shown when nothing is selected
 */
export default function Dropdown({ label, options, value, onChange, multiple = false, placeholder = 'Select' }) {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const rootRef = useRef(null);
    const listRef = useRef(null);
    const uid = useId();
    const listId = `${uid}-list`;
    const optId = (i) => `${uid}-opt-${i}`;

    const isSelected = (v) => (multiple ? value.includes(v) : value === v);

    let text = placeholder;
    let hasValue = false;
    if (multiple) {
        if (value.length === 1) {
            text = (options.find((o) => o.value === value[0]) || {}).label || placeholder;
            hasValue = true;
        } else if (value.length > 1) {
            text = `${value.length} selected`;
            hasValue = true;
        }
    } else {
        const current = options.find((o) => o.value === value);
        if (current) {
            text = current.label;
            hasValue = true;
        }
    }

    // Close when clicking outside
    useEffect(() => {
        if (!open) return undefined;
        const onDown = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', onDown);
        return () => document.removeEventListener('mousedown', onDown);
    }, [open]);

    // Keep the highlighted option visible when using the keyboard
    useEffect(() => {
        if (!open || !listRef.current) return;
        const el = listRef.current.children[active];
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    }, [active, open]);

    const openMenu = () => {
        const first = options.findIndex((o) => isSelected(o.value));
        setActive(first >= 0 ? first : 0);
        setOpen(true);
    };

    const choose = (opt) => {
        if (!opt) return;
        if (multiple) {
            onChange(value.includes(opt.value) ? value.filter((v) => v !== opt.value) : [...value, opt.value]);
        } else {
            onChange(opt.value);
            setOpen(false);
        }
    };

    const onKeyDown = (e) => {
        const last = options.length - 1;
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                if (!open) openMenu();
                else setActive((i) => Math.min(last, i + 1));
                break;
            case 'ArrowUp':
                e.preventDefault();
                if (!open) openMenu();
                else setActive((i) => Math.max(0, i - 1));
                break;
            case 'Home':
                if (open) { e.preventDefault(); setActive(0); }
                break;
            case 'End':
                if (open) { e.preventDefault(); setActive(last); }
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (!open) openMenu();
                else choose(options[active]);
                break;
            case 'Escape':
                if (open) { e.preventDefault(); setOpen(false); }
                break;
            case 'Tab':
                setOpen(false);
                break;
            default:
        }
    };

    return (
        <div className={`dd${open ? ' is-open' : ''}`} ref={rootRef}>
            <button
                type="button"
                className="dd-btn"
                role="combobox"
                aria-label={label}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listId}
                aria-activedescendant={open ? optId(active) : undefined}
                onClick={() => (open ? setOpen(false) : openMenu())}
                onKeyDown={onKeyDown}
            >
                <span className={`dd-text${hasValue ? '' : ' is-placeholder'}`}>{text}</span>
                <svg className="dd-caret" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>

            {open && (
                <ul id={listId} ref={listRef} className="dd-menu" role="listbox" aria-label={label} aria-multiselectable={multiple || undefined}>
                    {options.length === 0 && <li className="dd-empty">No options</li>}
                    {options.map((o, i) => {
                        const selected = isSelected(o.value);
                        return (
                            <li
                                key={String(o.value)}
                                id={optId(i)}
                                role="option"
                                aria-selected={selected}
                                className={`dd-opt${i === active ? ' is-active' : ''}`}
                                onMouseEnter={() => setActive(i)}
                                onMouseDown={(e) => e.preventDefault()} // keep focus on the button
                                onClick={() => choose(o)}
                            >
                                {multiple && (
                                    <span className="dd-box" aria-hidden="true">
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
                                    </span>
                                )}
                                {o.label}
                                {o.count !== undefined && <span className="n">{o.count}</span>}
                                {!multiple && selected && (
                                    <svg className="dd-tick" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}