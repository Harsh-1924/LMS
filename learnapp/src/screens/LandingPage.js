import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NavBar from './NavBar';
import CircleCompo from '../component/circle/CircleCompo';
import Testimonials from '../component/Testimonials';
import Footer from '../component/Footer';
import { BookOpen, Users, BarChart3 } from 'lucide-react';
import About from './About';
import BlogsSection from './BlogsSection';
import Hero from './Hero';

// import 'react-fancy-circular-carousel/FancyCarousel.css';

// Put your own photos in /public/images (student.jpg, graduates.jpg).
// If a file is missing the tile simply stays dark.
function Photo({ src, alt, className = '' }) {
  return (
    <div className={`relative overflow-hidden bg-neutral-900 ${className}`}>
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover"
        onError={(e) => (e.currentTarget.style.display = 'none')}
      />
    </div>
  );
}

const features = [
  { title: 'Interactive lessons', text: 'Work through topics at your own pace and mark each one done.' },
  { title: 'Expert tutors', text: 'Learn from instructors who write and update the course material.' },
  { title: 'Community support', text: 'Ask questions and get answers from classmates and educators.' },
];

const icons = [BookOpen, Users, BarChart3];

export default function LandingPage() {
  // Height of the sticky navbar, so the hero can fill exactly the rest of the screen
  const [navH, setNavH] = useState(70);

  useEffect(() => {
    const measure = () => {
      const nav = document.querySelector('nav');
      if (nav) setNavH(nav.offsetHeight);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <div
      className="min-h-screen bg-[#0a0a0a] text-white"
      style={{ fontFamily: "'Manrope', 'Gabarito', sans-serif" }}
    >
      <NavBar />

      {/* <section
        className="relative flex flex-col overflow-hidden"
        style={{ minHeight: `calc(100svh - ${navH}px)` }}
      >
        <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-[#f04800]/30 blur-[120px]" />
        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#f04800]/25 blur-[120px]" />

        <div className="relative grid flex-1 grid-cols-1 border-white/10 md:grid-cols-12 md:border-x md:mx-6">
          <div className="flex flex-col justify-center gap-6 border-b border-white/10 p-6 md:col-span-5 md:border-r md:p-10">
            <p className="max-w-sm text-sm leading-relaxed text-white/80">
              [We believe education should be accessible, engaging, and shaped around each learner’s needs.]
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-white/80">
              [By closing knowledge gaps, we help students and professionals reach their full potential.]
            </p>
            <Link
              to="/signup"
              className="w-fit bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#f04800] hover:text-white"
            >
              Start learning today
            </Link>
          </div>

          <div className="flex min-h-[260px] flex-col justify-between bg-[#f04800] p-6 md:col-span-4 md:p-8">
            <span className="text-lg font-extrabold tracking-tight">Sneak Smart</span>
            <h1 className="text-3xl font-semibold leading-tight md:text-4xl">
              Get results,
              <br />
              master skills
            </h1>
          </div>

          <div className="grid grid-rows-2 md:col-span-3">
            <Photo src="/images/student.jpg" alt="Student holding a book" className="min-h-[180px]" />
            <div className="relative grid grid-cols-2 border-t border-white/10">
              <div className="flex flex-col justify-center p-5">
                <span className="text-3xl font-bold">20k+</span>
                <span className="text-xs text-white/60">Expert instructors</span>
              </div>
              <Photo src="/images/graduates.jpg" alt="Graduates" className="min-h-[120px]" />
            </div>
          </div>
        </div>

        <div className="relative mx-0 grid grid-cols-1 items-end border-y border-white/10 md:mx-6 md:grid-cols-12 md:border-x">
          <h2 className="px-6 pb-2 pt-8 text-[17vw] font-black leading-[0.85] tracking-tighter md:col-span-8 md:px-10 md:text-[10rem]">
            Sneak<span className="text-[#f04800]">Smart</span>
          </h2>
          <p className="px-6 pb-8 text-sm text-white/70 md:col-span-4 md:px-10">
            [Our industry professionals will guide you through your journey.]
          </p>
        </div>

        <div className="relative mx-0 flex flex-wrap items-center justify-between gap-6 px-6 py-6 md:mx-6 md:px-10">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
              {['bg-orange-300', 'bg-neutral-400', 'bg-orange-500'].map((c, i) => (
                <span key={i} className={`h-9 w-9 rounded-full border-2 border-[#0a0a0a] ${c}`} />
              ))}
            </div>
            <span className="text-xs font-semibold">+140K enrolled</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-white/60">
            <span>[Preview]</span>
            <span className="relative h-px w-40 bg-white/20">
              <span className="absolute left-1/3 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[#f04800]" />
            </span>
            <span>[Next]</span>
          </div>
        </div>
      </section> */}
      <Hero />

      {/* 2. ABOUT (dark) */}
      <About />
      {/* <section id="about" className="border-t border-white/10 bg-white text-black py-20">
        <div className="grid md:mx-6 md:grid-cols-12 md:border-x md:border-white/10">
          <div className="p-6 md:col-span-5 md:border-r md:border-white/10 md:p-10">
            <h2 className="text-3xl font-bold leading-tight md:text-5xl">
              About
              <br />
              Sneak Smart
            </h2>
          </div>

          <div className="md:col-span-7">
            <div className="space-y-5 p-6 md:p-10">
              <p className="max-w-lg text-lg leading-relaxed text-[#0a0a0a]">
                Sneak Smart is a learning platform where instructors publish topic-by-topic classes and
                students track their progress as they go.
              </p>
              <p className="max-w-lg text-sm leading-relaxed text-[#0a0a0a]">
                [Learners open a subject, read each topic, and mark it done. Instructors can edit and add
                topics at any time, so the material stays current.]
              </p>
            </div>

            <div className="grid grid-cols-2 border-t border-white/10">
              <div className="border-r border-white/10 p-6 md:p-10">
                <span className="text-4xl font-bold text-[#f04800]">20k+</span>
                <p className="mt-1 text-xs text-[#0a0a0a]">Expert instructors</p>
              </div>
              <div className="p-6 md:p-10">
                <span className="text-4xl font-bold text-[#f04800]">140K+</span>
                <p className="mt-1 text-xs text-[#0a0a0a]">Learners enrolled</p>
              </div>
            </div>
          </div>
        </div>
      </section> */}

      {/* 3. WHAT YOU GET (white background) */}

      <section className="bg-white py-20 text-[#0a0a0a]">
        <div className="md:mx-6 md:border-x md:border-black/10">
          <h2 className="px-6 py-10 pb-10 text-center text-3xl font-bold md:px-10 md:text-4xl">
            What you get
          </h2>

          <div className="grid border-t border-black/10 md:grid-cols-3">
            {features.map((f, i) => {
              const Icon = icons[i % icons.length];
              return (
                <div
                  key={f.title}
                  className={`flex flex-col items-center p-6 text-center md:p-10 ${i < features.length - 1 ? 'border-b border-black/10 md:border-b-0 md:border-r' : ''
                    }`}
                >
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f04800]/10 text-[#f04800]">
                    <Icon size={28} strokeWidth={1.75} />
                  </div>
                  <h3 className="mb-3 text-[24px] font-semibold">{f.title}</h3>
                  <p className="max-w-xs text-[16px] leading-relaxed text-black/70">{f.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vertical 3D carousel (brings its own section) */}
      <CircleCompo />

      <Testimonials />

      <BlogsSection />

      <Footer />
    </div>
  );
}