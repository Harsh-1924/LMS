import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';

// Change the paths here if your routes are named differently
export const mainLinks = [
   { label: 'About', to: '/aboutPage' },
   { label: 'Courses', to: '/courses' },
   { label: 'Instructors', to: '/instructor' },
   { label: 'Blogs', to: '/blogs' },
];

/* ---------- Motion tokens ---------- */
const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };
const CURVE = 'ease-[cubic-bezier(0.22,1,0.36,1)]';

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

.nb { font-family:'DM Sans',system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
.nb-head { font-family:'Plus Jakarta Sans','DM Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
`;

const FOCUS =
   'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white';

// Button with corner ticks on top-left and bottom-right
const baseCls = `group inline-block font-medium text-zinc-900 ${FOCUS}`;

// Only the text rolls. Anything else (like corners) goes outside Roll.
function Roll({ children, hoverCls = 'text-blue-600' }) {
   return (
      <span className="relative block overflow-hidden">
         <span className={`block transition-transform duration-300 ${CURVE} group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none`}>
            {children}
         </span>
         <span
            aria-hidden="true"
            className={`absolute left-0 top-0 block translate-y-full ${hoverCls} transition-transform duration-300 ${CURVE} group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none`}
         >
            {children}
         </span>
      </span>
   );
}

function RollLink({
   to,
   href,
   onClick,
   className = 'text-base',
   corners = false,
   hoverCls,
   cornerCls = 'border-zinc-400',
   children,
}) {
   const cls = `${baseCls} ${className}`;
   // Corners scale with transform instead of animating width and height
   const tick = `pointer-events-none absolute h-3 w-3 scale-[0.66] transition-transform duration-300 ${CURVE} group-hover:scale-100 group-focus-visible:scale-100 motion-reduce:transition-none ${cornerCls}`;
   const content = (
      <>
         <Roll hoverCls={hoverCls}>{children}</Roll>
         {corners && (
            <>
               <span aria-hidden="true" className={`${tick} left-1.5 top-1.5 origin-top-left border-l border-t`} />
               <span aria-hidden="true" className={`${tick} bottom-1.5 right-1.5 origin-bottom-right border-b border-r`} />
            </>
         )}
      </>
   );

   let el;
   if (to) el = <Link to={to} onClick={onClick} className={cls}>{content}</Link>;
   else if (href) el = <a href={href} onClick={onClick} className={cls}>{content}</a>;
   else el = <button type="button" onClick={onClick} className={cls}>{content}</button>;

   return (
      <motion.span className="inline-block" whileTap={{ scale: 0.97 }} transition={SPRING}>
         {el}
      </motion.span>
   );
}

function CornerButton({ children, to, href, onClick, primary = false }) {
   return (
      <RollLink
         to={to}
         href={href}
         onClick={onClick}
         corners
         hoverCls={primary ? 'text-white' : 'text-blue-600'}
         cornerCls={primary ? 'border-white/70' : 'border-zinc-400'}
         className={`relative rounded-lg border px-6 py-2 text-sm transition-colors duration-150 ${primary
            ? '!text-white border-blue-600 bg-blue-600 hover:border-blue-700 hover:bg-blue-700'
            : 'border-zinc-200 bg-white hover:bg-zinc-50'
            }`}
      >
         {children}
      </RollLink>
   );
}

function MenuIcon({ open }) {
   return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
         {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
      </svg>
   );
}

export default function NavBar() {
   const [open, setOpen] = useState(false);
   const [scrolled, setScrolled] = useState(false);
   const navigate = useNavigate();
   const { pathname } = useLocation();
   const isAuth = !!localStorage.getItem('authToken');

   // index.css sets overflow on html and body, so the page may scroll inside
   // <body> instead of the window. Capture-phase listener + max() covers both.
   useEffect(() => {
      const onScroll = () => {
         const y = Math.max(
            window.scrollY,
            document.documentElement.scrollTop,
            document.body.scrollTop
         );
         setScrolled(y > 10);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true, capture: true });
      return () => window.removeEventListener('scroll', onScroll, { capture: true });
   }, []);

   const close = () => setOpen(false);

   const handleLogout = () => {
      localStorage.clear();
      close();
      navigate('/');
   };

   const linkCls = 'rounded-md px-2 py-1.5 text-sm font-medium text-zinc-500 transition-colors duration-150 hover:text-zinc-900 ' + FOCUS;
   const isActive = (to) => pathname === to || pathname.startsWith(`${to}/`);

   const mobileLink = `rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors duration-150 hover:bg-zinc-100 ${FOCUS}`;

   return (
      <MotionConfig reducedMotion="user">
         <nav
            className={`nb sticky top-0 z-50 border-b text-zinc-900 transition-colors duration-300 ${open
               ? 'border-zinc-200 bg-white/90 backdrop-blur-lg'
               : scrolled
                  ? 'border-zinc-200 bg-[#F8F9FA]/80 backdrop-blur-lg'
                  : 'border-transparent bg-[#F8F9FA]'
               }`}
         >
            <style>{css}</style>
            <div className="flex items-center justify-between gap-6 px-5 py-3.5 md:px-8">
               <Link
                  to="/"
                  className={`nb-head shrink-0 rounded-md text-lg font-extrabold ${FOCUS}`}
               >
                  <span className="text-[#f04800]">SS</span> Sneak Smart
               </Link>

               {/* Desktop links with sliding active pill */}
               <div className="hidden flex-1 items-center justify-center gap-1 md:flex">
                  {mainLinks.map((l) => {
                     const active = isActive(l.to);
                     return (
                        <Link
                           key={l.label}
                           to={l.to}
                           aria-current={active ? 'page' : undefined}
                           className={`relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${FOCUS} ${active ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'}`}
                        >
                           {active && (
                              <motion.span
                                 layoutId="nav-pill"
                                 transition={SPRING}
                                 className="absolute inset-0 rounded-md border border-zinc-200 bg-white"
                              />
                           )}
                           <span className="relative">{l.label}</span>
                        </Link>
                     );
                  })}
               </div>

               <div className="hidden items-center gap-4 md:flex">
                  {isAuth ? (
                     <CornerButton onClick={handleLogout}>Logout</CornerButton>
                  ) : (
                     <>
                        <Link className={linkCls} to="/login">Login</Link>
                        <CornerButton to="/contact" primary>Let's talk</CornerButton>
                     </>
                  )}
               </div>

               {/* Mobile toggle */}
               <motion.button
                  className={`grid h-10 w-10 place-items-center rounded-lg text-zinc-900 transition-colors duration-150 hover:bg-zinc-100 md:hidden ${FOCUS}`}
                  aria-label="Toggle navigation"
                  aria-expanded={open}
                  onClick={() => setOpen(!open)}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING}
               >
                  <MenuIcon open={open} />
               </motion.button>
            </div>

            {/* Mobile menu */}
            <AnimatePresence initial={false}>
               {open && (
                  <motion.div
                     key="mobile-menu"
                     className="flex flex-col gap-1 border-t border-zinc-200 px-3 py-4 md:hidden"
                     initial={{ opacity: 0, y: -8 }}
                     animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: EASE, staggerChildren: 0.04 } }}
                     exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  >
                     {mainLinks.map((l) => (
                        <motion.div
                           key={l.label}
                           initial={{ opacity: 0, y: 8 }}
                           animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } }}
                        >
                           <Link
                              to={l.to}
                              onClick={close}
                              aria-current={isActive(l.to) ? 'page' : undefined}
                              className={`block ${mobileLink} ${isActive(l.to) ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-700'}`}
                           >
                              {l.label}
                           </Link>
                        </motion.div>
                     ))}

                     <div className="mx-3 my-2 h-px bg-zinc-200" />

                     {isAuth ? (
                        <button className={`text-left text-blue-600 ${mobileLink}`} onClick={handleLogout}>Logout</button>
                     ) : (
                        <>
                           <Link to="/pricing" className={`text-zinc-700 ${mobileLink}`} onClick={close}>Pricing</Link>
                           <Link to="/login" className={`text-zinc-700 ${mobileLink}`} onClick={close}>Login</Link>
                           <Link to="/signup" className={`text-blue-600 ${mobileLink}`} onClick={close}>Sign up</Link>
                        </>
                     )}
                  </motion.div>
               )}
            </AnimatePresence>
         </nav>
      </MotionConfig>
   );
}