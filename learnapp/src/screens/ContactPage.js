import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import NavBar from './NavBar';
import Footer from '../component/Footer';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const SUBJECTS_URL = `${API_BASE_URL}/lms/subjects`;
const CONTACT_URL = `${API_BASE_URL}/lms/contact`;
const EMAIL = 'info@sneaksmart.com';

const LEARNER_OPTIONS = [
    { value: 'existing', label: 'Existing learner' },
    { value: 'new', label: 'New learner' },
];

const headingFont = { fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" };
const bodyFont = { fontFamily: "'DM Sans', system-ui, sans-serif" };
const monoFont = { fontFamily: "'JetBrains Mono', ui-monospace, monospace" };

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.04 } } };
const rise = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } },
};

async function parseApiResponse(response) {
    let data = {};
    try {
        data = await response.json();
    } catch {
        // keep a useful fallback message if the server did not return JSON
    }
    if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
    return data;
}

async function fetchAvailableCourses() {
    const response = await fetch(SUBJECTS_URL, { method: 'POST' });
    const data = await parseApiResponse(response);
    const list = Array.isArray(data?.[0]) ? data[0] : data;
    if (!Array.isArray(list)) return [];
    return list.filter((course) => course && course.isAvailable === true);
}

async function createContactEnquiry(payload) {
    const response = await fetch(CONTACT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    return parseApiResponse(response);
}

const fieldCls =
    'h-12 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] outline-none transition-colors duration-150 placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10';
const labelCls = 'mb-2 block text-sm font-medium text-[#18181B]';
const boxCls =
    'flex h-12 items-center rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-3 text-sm text-[#71717A]';

// Native select, styled to match. Placeholder shows muted until a value is chosen.
function Select({ id, value, onChange, placeholder, options }) {
    return (
        <div className="relative">
            <select
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={`${fieldCls} appearance-none pr-10 ${value ? 'text-[#18181B]' : 'text-[#71717A]'}`}
            >
                <option value="">{placeholder}</option>
                {options.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
            <svg
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A]"
                width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
            >
                <path d="M6 9l6 6 6-6" />
            </svg>
        </div>
    );
}

function ContactSuccessModal({ open, onClose }) {
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    key="contact-success"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#18181B]/40 p-4"
                    role="presentation"
                    onMouseDown={(e) => e.target === e.currentTarget && onClose()}
                >
                    <motion.section
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                        className="relative w-full max-w-md rounded-xl border border-[#E4E4E7] bg-white px-8 py-10 text-center text-[#18181B] shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
                        style={bodyFont}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="contact-success-title"
                        aria-describedby="contact-success-description"
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close dialog"
                            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-2xl text-[#71717A] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#18181B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                        >
                            ×
                        </button>
                        <motion.div
                            initial={{ scale: 0.85 }}
                            animate={{ scale: [0.85, 1.05, 1] }}
                            transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.1 }}
                            className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#10B981]"
                        >
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M5 12.5l4.5 4.5L19 7.5" />
                            </svg>
                        </motion.div>
                        <h2 id="contact-success-title" className="text-2xl font-bold tracking-tight" style={headingFont}>Thank you!</h2>
                        <p id="contact-success-description" className="mt-3 text-sm leading-relaxed text-[#71717A]">
                            Your enquiry has been submitted successfully. Our team will reach out to you shortly.
                        </p>
                        <motion.button
                            type="button"
                            onClick={onClose}
                            whileTap={{ scale: 0.98 }}
                            transition={SPRING}
                            className="mt-7 w-full rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                        >
                            Continue
                        </motion.button>
                    </motion.section>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default function Contact() {
    const [courses, setCourses] = useState([]);
    const [coursesLoading, setCoursesLoading] = useState(true);
    const [coursesError, setCoursesError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [successOpen, setSuccessOpen] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', courseCode: '', learnerType: '', about: '' });

    const courseOptions = courses.map((c) => ({ value: String(c.code), label: c.name }));
    const updateField = (field, value) => setForm((cur) => ({ ...cur, [field]: value }));

    const loadCourses = useCallback(async () => {
        setCoursesLoading(true);
        setCoursesError('');
        try {
            setCourses(await fetchAvailableCourses());
        } catch (err) {
            setCoursesError("We couldn't load the courses. Please try again.");
        } finally {
            setCoursesLoading(false);
        }
    }, []);

    useEffect(() => {
        loadCourses();
    }, [loadCourses]);

    const validateForm = () => {
        if (!form.name.trim()) return 'Please enter your name.';
        if (!form.email.trim()) return 'Please enter your email address.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Please enter a valid email address.';
        if (!form.courseCode) return 'Please select a course.';
        if (!form.learnerType) return 'Please select whether you are an existing or new learner.';
        return '';
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const message = validateForm();
        if (message) {
            setError(message);
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            await createContactEnquiry({
                name: form.name.trim(),
                email: form.email.trim(),
                courseCode: form.courseCode,
                learnerType: form.learnerType,
                about: form.about.trim(),
            });
            setForm({ name: '', email: '', courseCode: '', learnerType: '', about: '' });
            setSuccessOpen(true);
        } catch (err) {
            setError(err.message || 'We could not submit your enquiry. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <MotionConfig reducedMotion="user">
            <div className="min-h-screen bg-[#F8F9FA] text-[#18181B]" style={bodyFont}>
                <NavBar />

                <main className="border-t border-[#E4E4E7]">
                    <motion.div
                        variants={container}
                        initial="hidden"
                        animate="visible"
                        className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:px-6 md:py-20 lg:grid-cols-12 lg:gap-10"
                    >
                        {/* Left: heading, copy, blue tile */}
                        <motion.div variants={rise} className="flex flex-col gap-10 lg:col-span-5">
                            <div>
                                <h1
                                    className="text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl"
                                    style={headingFont}
                                >
                                    Let’s
                                    <br />
                                    talk<span className="text-[#2563EB]">.</span>
                                </h1>
                                <p className="mt-6 max-w-sm text-base leading-relaxed text-[#71717A]">
                                    Tell us a little about yourself and what you’d like to learn. Our team will get in touch with you.
                                </p>
                                <p className="mt-4 text-sm text-[#71717A]">
                                    Prefer email?{' '}
                                    <a
                                        href={`mailto:${EMAIL}`}
                                        className="rounded-sm font-medium text-[#2563EB] underline decoration-[#2563EB]/30 underline-offset-4 transition-colors duration-150 hover:decoration-[#2563EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                                    >
                                        {EMAIL}
                                    </a>
                                </p>
                            </div>

                            <div className="mt-auto rounded-xl bg-[#2563EB] p-6 text-white md:p-8">
                                <p className="text-2xl font-semibold leading-tight tracking-tight" style={headingFont}>
                                    Start your learning journey.
                                </p>
                                <p className="mt-2 text-sm leading-relaxed text-white/85">
                                    We’d be happy to help you find the right course.
                                </p>
                            </div>
                        </motion.div>

                        {/* Right: form, with the character peeking over its top edge */}
                        <motion.div variants={rise} className="lg:col-span-7 lg:pt-28">
                            <div className="relative rounded-xl border border-[#E4E4E7] bg-white p-6 sm:p-8">
                                <img
                                    src="/images/assistant.png"
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="pointer-events-none absolute bottom-full right-6 hidden w-36 select-none md:block"
                                    style={{ marginBottom: '-1px' }}
                                    onError={(e) => (e.currentTarget.style.display = 'none')}
                                />

                                <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                                    <div>
                                        <h2 className="text-2xl font-bold tracking-tight" style={headingFont}>Get in touch</h2>
                                        <p className="mt-1 text-sm text-[#71717A]">Fill in your details and we’ll reach out to you.</p>
                                    </div>
                                    <span className="text-xs text-[#71717A]">* Required fields</span>
                                </div>

                                <form onSubmit={handleSubmit} noValidate>
                                    <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="contact-name" className={labelCls}>
                                                Full name <span className="text-[#2563EB]">*</span>
                                            </label>
                                            <input
                                                id="contact-name"
                                                type="text"
                                                autoComplete="name"
                                                maxLength={100}
                                                required
                                                placeholder="Enter your full name"
                                                value={form.name}
                                                onChange={(e) => updateField('name', e.target.value)}
                                                className={fieldCls}
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="contact-email" className={labelCls}>
                                                Email address <span className="text-[#2563EB]">*</span>
                                            </label>
                                            <input
                                                id="contact-email"
                                                type="email"
                                                autoComplete="email"
                                                maxLength={254}
                                                required
                                                placeholder="Enter your email address"
                                                value={form.email}
                                                onChange={(e) => updateField('email', e.target.value)}
                                                className={fieldCls}
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="contact-course" className={labelCls}>
                                                Which course do you want to opt for? <span className="text-[#2563EB]">*</span>
                                            </label>
                                            {coursesLoading ? (
                                                <div className={boxCls}>Loading available courses…</div>
                                            ) : coursesError ? (
                                                <div className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-3 text-sm text-[#18181B]" role="alert">
                                                    {coursesError}{' '}
                                                    <button
                                                        type="button"
                                                        onClick={loadCourses}
                                                        className="rounded-sm font-semibold text-[#2563EB] underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                                                    >
                                                        Retry
                                                    </button>
                                                </div>
                                            ) : courses.length === 0 ? (
                                                <div className={boxCls}>No courses are currently available.</div>
                                            ) : (
                                                <Select
                                                    id="contact-course"
                                                    value={form.courseCode}
                                                    onChange={(v) => updateField('courseCode', v)}
                                                    placeholder="Select a course"
                                                    options={courseOptions}
                                                />
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="contact-learner" className={labelCls}>
                                                Are you a learner? <span className="text-[#2563EB]">*</span>
                                            </label>
                                            <Select
                                                id="contact-learner"
                                                value={form.learnerType}
                                                onChange={(v) => updateField('learnerType', v)}
                                                placeholder="Select learner type"
                                                options={LEARNER_OPTIONS}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label htmlFor="contact-about" className={labelCls}>Tell us about yourself</label>
                                            <textarea
                                                id="contact-about"
                                                rows={5}
                                                maxLength={2000}
                                                placeholder="Share a little about your background, goals or questions…"
                                                value={form.about}
                                                onChange={(e) => updateField('about', e.target.value)}
                                                className={`${fieldCls} h-auto resize-y py-3 leading-relaxed`}
                                            />
                                            <p className="mt-1.5 text-right text-xs text-[#71717A]" style={monoFont}>
                                                <span className="tabular-nums">{form.about.length}/2000</span>
                                            </p>
                                        </div>
                                    </div>

                                    <AnimatePresence initial={false}>
                                        {error && (
                                            <motion.p
                                                key="form-error"
                                                initial={{ opacity: 0, y: -4 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -4 }}
                                                transition={{ duration: 0.2, ease: EASE_OUT }}
                                                className="mt-6 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-3 text-sm text-[#18181B]"
                                                role="alert"
                                            >
                                                {error}
                                            </motion.p>
                                        )}
                                    </AnimatePresence>

                                    <div className="mt-8">
                                        <motion.button
                                            type="submit"
                                            disabled={submitting || coursesLoading || courses.length === 0}
                                            whileTap={{ scale: 0.98 }}
                                            transition={SPRING}
                                            className="group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#2563EB] sm:w-auto"
                                        >
                                            {submitting ? 'Submitting…' : 'Reach out to me'}
                                            {!submitting && (
                                                <span aria-hidden="true" className="transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transition-none">→</span>
                                            )}
                                        </motion.button>
                                        <p className="mt-3 text-xs leading-5 text-[#71717A]">
                                            We’ll only use your details to respond to your enquiry.
                                        </p>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </motion.div>
                </main>
            </div>

            <Footer />
            <ContactSuccessModal open={successOpen} onClose={() => setSuccessOpen(false)} />
        </MotionConfig>
    );
}