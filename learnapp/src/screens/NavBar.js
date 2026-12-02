import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// Change the paths here if your routes are named differently
export const mainLinks = [
   { label: 'About', to: '/about' },
   { label: 'Courses', to: '/courses' },
   { label: 'Instructors', to: '/instructors' },
   { label: 'Community', to: '/online' },
];

// Button with corner ticks on top-left and bottom-right
function CornerButton({ children, to, onClick }) {
   const cls =
      'relative inline-block px-6 py-2 text-sm text-white transition hover:bg-white hover:text-black';
   const corners = (
      <>
         <span className="pointer-events-none absolute left-0 top-0 h-2 w-2 border-l border-t border-white" />
         <span className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 border-b border-r border-white" />
      </>
   );
   return to ? (
      <Link to={to} onClick={onClick} className={cls}>{children}{corners}</Link>
   ) : (
      <button onClick={onClick} className={cls}>{children}{corners}</button>
   );
}

export default function NavBar() {
   const [open, setOpen] = useState(false);
   const [scrolled, setScrolled] = useState(false);
   const navigate = useNavigate();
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

   const linkCls = 'text-sm text-white/70 transition hover:text-white';

   return (
      <nav
         className={`sticky top-0 z-50 border-b text-white transition-colors duration-300 ${open
            ? 'border-white/10 bg-[#0a0a0a]/90 backdrop-blur-lg'
            : scrolled
               ? 'border-white/10 bg-[#0a0a0a]/60 backdrop-blur-lg'
               : 'border-transparent bg-[#0a0a0a]'
            }`}
      >
         <div className="flex items-center justify-between gap-6 px-5 py-4 md:px-8">
            <Link to="/" className="shrink-0 text-lg font-extrabold tracking-tight">
               <span className="text-[#f04800]">SS</span> Sneak Smart
            </Link>

            {/* Desktop links */}
            <div className="hidden flex-1 items-center justify-center gap-8 md:flex">
               {mainLinks.map((l) => (
                  <Link key={l.label} to={l.to} className={linkCls}>{l.label}</Link>))}
            </div>

            <div className="hidden items-center gap-6 md:flex">
               {isAuth ? (
                  <CornerButton onClick={handleLogout}>Logout</CornerButton>
               ) : (
                  <>
                     <Link className={linkCls} to="/pricing">Pricing</Link>
                     <Link className={linkCls} to="/login">Login</Link>
                     <CornerButton to="/signup">Sign up</CornerButton>
                  </>
               )}
            </div>

            {/* Mobile toggle */}
            <button
               className="text-2xl md:hidden"
               aria-label="Toggle navigation"
               aria-expanded={open}
               onClick={() => setOpen(!open)}
            >
               {open ? '✕' : '☰'}
            </button>
         </div>

         {/* Mobile menu */}
         {open && (
            <div className="flex flex-col gap-4 border-t border-white/10 px-5 py-5 md:hidden">
               {mainLinks.map((l) => (
                  <Link key={l.label} to={l.to} onClick={close}>{l.label}</Link>
               ))}

               <div className="h-px bg-white/10" />

               {isAuth ? (
                  <button className="text-left text-[#f04800]" onClick={handleLogout}>Logout</button>
               ) : (
                  <>
                     <Link to="/pricing" onClick={close}>Pricing</Link>
                     <Link to="/login" onClick={close}>Login</Link>
                     <Link to="/signup" className="text-[#f04800]" onClick={close}>Sign up</Link>
                  </>
               )}
            </div>
         )}
      </nav>
   );
}