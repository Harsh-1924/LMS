import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { mainLinks } from '../screens/NavBar';

// Replace with your real profiles
const INSTAGRAM_URL = 'https://instagram.com/sneaksmart';
const TWITTER_URL = 'https://twitter.com/sneaksmart';
const EMAIL = 'info@sneaksmart.com';
const CONTACT_ROUTE = '/contact';

function InstagramIcon() {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
        </svg>
    );
}

function TwitterIcon() {
    return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
    );
}

function Social({ href, label, children }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex h-10 items-center gap-2 border border-white/15 px-4 text-sm text-white/70 transition hover:border-[#f04800] hover:bg-[#f04800] hover:text-black"
        >
            {children}
            {label}
        </a>
    );
}

// Text rolls up and a copy in orange rolls in from below. The parent needs the "group" class.
function Roll({ children }) {
    return (
        <span className="relative block overflow-hidden">
            <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none">
                {children}
            </span>
            <span
                aria-hidden="true"
                className="absolute left-0 top-0 block translate-y-full text-[#f04800] transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none"
            >
                {children}
            </span>
        </span>
    );
}

const itemCls = 'group inline-block text-base font-medium text-white focus-visible:outline-none';

function RollLink({ to, href, onClick, children }) {
    if (to) return <Link to={to} className={itemCls}><Roll>{children}</Roll></Link>;
    if (href) return <a href={href} className={itemCls}><Roll>{children}</Roll></a>;
    return <button type="button" onClick={onClick} className={itemCls}><Roll>{children}</Roll></button>;
}

export default function Footer() {
    const navigate = useNavigate();
    const isAuth = !!localStorage.getItem('authToken');

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const cell = 'border-b border-white/10 p-6  md:p-10';
    const headCls = 'mb-5 text-sm text-white/50';

    return (
        <footer className="border-t border-white/10 bg-[#0a0a0a] text-white">
            <div className="md:mx-6">
                {/* Top: logo, links, contact */}
                <div className="grid md:grid-cols-[2fr_1fr_1fr_1fr_1.5fr]">
                    <div className={cell}>
                        <Link to="/" className="inline-block text-2xl font-extrabold tracking-tight">
                            <span className="text-[#f04800]">SS</span> Sneak Smart
                        </Link>
                        <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
                            Learn one topic at a time, track your progress, and get help when you are stuck.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3">
                            <Social href={INSTAGRAM_URL} label="Instagram"><InstagramIcon /></Social>
                            <Social href={TWITTER_URL} label="Twitter"><TwitterIcon /></Social>
                        </div>
                    </div>

                    <div className={cell}>
                        <h3 className={headCls}>Explore</h3>
                        <ul className="space-y-4">
                            {mainLinks.map((l) => (
                                <li key={l.label}><RollLink to={l.to}>{l.label}</RollLink></li>
                            ))}
                        </ul>
                    </div>

                    <div className={cell}>
                        <h3 className={headCls}>Account</h3>
                        <ul className="space-y-4">
                            {isAuth ? (
                                <li><RollLink onClick={handleLogout}>Logout</RollLink></li>
                            ) : (
                                <>
                                    <li><RollLink to="/pricing">Pricing</RollLink></li>
                                    <li><RollLink to="/login">Login</RollLink></li>
                                    <li><RollLink to="/signup">Sign up</RollLink></li>
                                </>
                            )}
                        </ul>
                    </div>

                    <div className={cell}>
                        <h3 className={headCls}>Legal</h3>
                        <ul className="space-y-4">
                            <li><RollLink to="/terms">Terms &amp; Conditions</RollLink></li>
                            <li><RollLink to="/privacy">Privacy Policy</RollLink></li>
                        </ul>
                    </div>

                    <div className="p-6 md:p-10">
                        <h3 className={headCls}>Contact</h3>
                        <ul className="space-y-4">
                            <li><RollLink to={CONTACT_ROUTE}>Let's talk</RollLink></li>
                            <li><RollLink href={`mailto:${EMAIL}`}>{EMAIL}</RollLink></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom: copyright */}
                <div className="flex flex-col gap-2 border-t border-white/10 px-6 py-6 text-sm text-white/60 md:flex-row md:items-center md:justify-between md:px-10">
                    <p>© {new Date().getFullYear()} Sneak Smart. All rights reserved.</p>
                    <p>Made for learners and instructors.</p>
                </div>
            </div>
        </footer>
    );
}