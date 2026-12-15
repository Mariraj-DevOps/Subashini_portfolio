import { useState, useEffect, useRef, Suspense, lazy } from 'react';
import SplashScreen from './components/SplashScreen';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import WorkStrip from './components/WorkStrip';
import About from './components/About';
import Skills from './components/Skills';
import Process from './components/Process';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Statement from './components/Statement';
import Footer from './components/Footer';
import ThreeBackground from './components/ThreeBackground';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { startSmoothScroll, stopSmoothScroll, scrollToElementAt } from './utils/smoothScroll';
import { candyMessages } from './buddy/messages';
import portraitPic from './assets/img/suba-portrait.webp';
import SafeBoundary from './components/SafeBoundary';

// start fetching her portrait while the name splash plays, so the dots are ready the moment the page opens
if (typeof window !== 'undefined') {
  const pre = new Image();
  pre.decoding = 'async';
  pre.src = portraitPic;
}

// the little 3D helper (Candy) is loaded after the page itself
const Buddy = lazy(() => import('./buddy/BuddyHost')); // the helper and its on/off switch

// search engines and link previews get the page itself at once, without the opening animation
// (same content as visitors see, so their snapshot always has the photos and text)
const IS_CRAWLER =
  typeof navigator !== 'undefined' &&
  /googlebot|google-inspectiontool|storebot-google|googleother|bingbot|duckduckbot|yandex|baiduspider|applebot|slurp|facebookexternalhit|linkedinbot|twitterbot|whatsapp|crawler|spider/i.test(navigator.userAgent);

function App() {
  const [showSplash, setShowSplash] = useState(!IS_CRAWLER);
  const [splashLayer, setSplashLayer] = useState(!IS_CRAWLER);
  const [contentVisible, setContentVisible] = useState(false);
  const [currentSection, setCurrentSection] = useState('hero');
  const isProgrammaticScrollRef = useRef(false);
  const programmaticScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navigateToSection = (section: string) => {
    isProgrammaticScrollRef.current = true;
    setCurrentSection(section);
    if (programmaticScrollTimerRef.current) {
      clearTimeout(programmaticScrollTimerRef.current);
    }
    programmaticScrollTimerRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 1000);
  };

  useEffect(() => {
    if (showSplash) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';

      setTimeout(() => {
        setContentVisible(true);
        ScrollTrigger.refresh();
      }, 100);
    }
  }, [showSplash]);

  // the helper's tour: bring a section's heading to the upper part of the screen
  useEffect(() => {
    const onTourScroll = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const sec = document.getElementById(id);
      const target = (sec?.querySelector('h2') as HTMLElement | null) || sec;
      if (!target) return;
      setCurrentSection(id);
      scrollToElementAt(target, Math.round(window.innerHeight * 0.3));
    };
    window.addEventListener('buddy-tour-scroll', onTourScroll);
    return () => window.removeEventListener('buddy-tour-scroll', onTourScroll);
  }, []);

  // smooth, eased scrolling (driven by GSAP's ticker so it stays in step with ScrollTrigger)
  useEffect(() => {
    if (showSplash) return;
    const lenis = startSmoothScroll();
    if (!lenis) return;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      stopSmoothScroll();
    };
  }, [showSplash]);

  useEffect(() => {
    if (showSplash) return;

    const sections = ['hero', 'about', 'skills', 'projects', 'contact'];

    sections.forEach((section) => {
      ScrollTrigger.create({
        trigger: `#${section}`,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          if (!isProgrammaticScrollRef.current) setCurrentSection(section);
        },
        onEnterBack: () => {
          if (!isProgrammaticScrollRef.current) setCurrentSection(section);
        },
        markers: false,
      });
    });

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [showSplash]);

  return (
    <div className="relative min-h-screen bg-black overflow-x-hidden">
      <ThreeBackground currentSection={currentSection} />

      {splashLayer && (
        <SplashScreen onReveal={() => setShowSplash(false)} onComplete={() => setSplashLayer(false)} />
      )}

      {!showSplash && (
        <Navigation
          currentSection={currentSection}
          setCurrentSection={navigateToSection}
        />
      )}

      {!showSplash && <div className="velvet" aria-hidden="true" />}

      <div
        className={`transition-opacity duration-1000 ${contentVisible ? 'opacity-100' : 'opacity-0'}`}
      >
        {!showSplash && (
          <main className="relative z-10">
            <section id="hero" className="min-h-screen">
              <Hero currentSection={currentSection} setCurrentSection={navigateToSection} />
              <WorkStrip />
            </section>
            <section id="about" className="md:min-h-screen">
              <About currentSection={currentSection} setCurrentSection={navigateToSection} />
            </section>
            <Statement />
            <section id="skills" className="md:min-h-screen">
              <Skills currentSection={currentSection} />
              <Process />
            </section>
            <section id="projects" className="md:min-h-screen">
              <Projects currentSection={currentSection} />
            </section>
            <section id="contact" className="md:min-h-screen">
              <Contact currentSection={currentSection} />
            </section>
          </main>
        )}
        {!showSplash && <Footer onNavigate={navigateToSection} />}
      </div>

      {!showSplash && (
        <SafeBoundary name="helper">
          <Suspense fallback={null}>
            <Buddy who="candy" messages={candyMessages} />
          </Suspense>
        </SafeBoundary>
      )}
    </div>
  );
}

export default App;
