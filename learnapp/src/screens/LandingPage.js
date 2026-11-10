import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NavBar from './NavBar';
import { motion, MotionConfig } from 'framer-motion';

import CircleCompo from '../component/circle/CircleCompo';
import Testimonials from '../component/Testimonials';
import Footer from '../component/Footer';
import { BookOpen, Users, BarChart3 } from 'lucide-react';
import About from './About';
import BlogsSection from './BlogsSection';
import Hero from './Hero';

const features = [
  { title: 'Interactive lessons', text: 'Work through topics at your own pace and mark each one done.' },
  { title: 'Expert tutors', text: 'Learn from instructors who write and update the course material.' },
  { title: 'Community support', text: 'Ask questions and get answers from classmates and educators.' },
];

const icons = [BookOpen, Users, BarChart3];

export default function LandingPage() {
  // Height of the sticky navbar, so the hero can fill exactly the rest of the screen
  const [navH, setNavH] = useState(70);
  const EASE = [0.22, 1, 0.36, 1];
  const featuresGrid = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
  const featureCard = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
  };
  // Icon badge pop: 0.85 -> 1.05 -> 1
  const iconPop = {
    hidden: { opacity: 0, scale: 0.85 },
    show: { opacity: 1, scale: [0.85, 1.05, 1], transition: { duration: 0.4, ease: EASE } },
  };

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


      <Hero />

      {/* 2. ABOUT (dark) */}
      <About />


      <MotionConfig reducedMotion="user">
        <section className="bg-[#F8F9FA] px-4 py-20 text-zinc-900 md:px-6 md:py-28">
          <style>{`
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap');
      .ft { font-family:'DM Sans',system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
      .ft-head { font-family:'Plus Jakarta Sans','DM Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
    `}</style>

          <div className="ft mx-auto max-w-8xl">
            <motion.h2
              className="ft-head pb-12 text-center text-3xl font-bold md:text-4xl"
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              What you get
            </motion.h2>

            <motion.div
              className="grid gap-6 md:grid-cols-3"
              variants={featuresGrid}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-40px' }}
            >
              {features.map((f, i) => {
                const Icon = icons[i % icons.length];
                return (
                  <motion.div
                    key={f.title}
                    variants={featureCard}
                    className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition-colors duration-150 hover:border-zinc-300 md:p-8"
                  >
                    <motion.div
                      variants={iconPop}
                      className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600"
                    >
                      <Icon size={24} strokeWidth={1.75} />
                    </motion.div>
                    <h3 className="ft-head mb-2 text-xl font-semibold">{f.title}</h3>
                    <p className="max-w-xs text-[15px] leading-relaxed text-zinc-500">{f.text}</p>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>
      </MotionConfig>

      {/* Vertical 3D carousel (brings its own section) */}
      <CircleCompo />

      <Testimonials />

      <BlogsSection />

      <Footer />
    </div>
  );
}
