import { useState, useEffect, lazy, Suspense } from 'react';
import SplashScreen from './components/SplashScreen';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Contact from './components/Contact';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initSmoothScroll } from './lib/smoothScroll';
import { candyMessages } from './buddy/messages';

gsap.registerPlugin(ScrollTrigger);

// The WebGL background is loaded in its own chunk so it never blocks first paint.
const Buddy = lazy(() => import('./buddy/Buddy'));
const ThreeBackground = lazy(() => import('./components/ThreeBackground'));

const SECTIONS = ['hero', 'about', 'skills', 'projects', 'contact'];

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentSection, setCurrentSection] = useState('hero');

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const timer = setTimeout(() => {
      document.body.style.overflow = '';
      setShowSplash(false);
    }, 2500);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = '';
    };
  }, []);

  // Smooth scrolling (Lenis) once the splash screen is gone.
  useEffect(() => {
    if (showSplash) return;
    return initSmoothScroll();
  }, [showSplash]);

  // Track the active section for the navigation and the section entrance animations.
  useEffect(() => {
    if (showSplash) return;

    const triggers = SECTIONS.map((section) =>
      ScrollTrigger.create({
        trigger: `#${section}`,
        start: 'top center',
        end: 'bottom center',
        onToggle: (self) => {
          if (self.isActive) setCurrentSection(section);
        },
      })
    );
    // Positions can shift once web fonts and images have loaded.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);

    return () => {
      triggers.forEach((t) => t.kill());
      window.removeEventListener('load', refresh);
    };
  }, [showSplash]);

  return (
    <>
      {/* Mounted once and kept across the splash -> page switch (one WebGL context). */}
      <Suspense fallback={null}>
        <ThreeBackground />
      </Suspense>

      {showSplash ? (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      ) : (
        <div className="relative min-h-screen overflow-x-clip">
          <Navigation currentSection={currentSection} />

          <main className="relative z-10">
            <section id="hero">
              <Hero currentSection={currentSection} />
            </section>
            <section id="about">
              <About currentSection={currentSection} />
            </section>
            <section id="skills">
              <Skills currentSection={currentSection} />
            </section>
            <section id="projects">
              <Projects currentSection={currentSection} />
            </section>
            <section id="contact">
              <Contact currentSection={currentSection} />
            </section>
          </main>
          <Suspense fallback={null}>
            <Buddy who="candy" messages={candyMessages} />
          </Suspense>
        </div>
      )}
    </>
  );
}

export default App;
