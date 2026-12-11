import React, { useState, useEffect } from 'react';
import SplashScreen from './components/SplashScreen';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Contact from './components/Contact';
import ThreeBackground from './components/ThreeBackground';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentSection, setCurrentSection] = useState('hero');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    
    const timer = setTimeout(() => {
      document.body.style.overflow = 'auto';
      setShowSplash(false);
    }, 2500);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = 'auto';
    };
  }, []);

  useEffect(() => {
    if (showSplash) return;

    const sections = ['hero', 'about', 'skills', 'projects', 'contact'];
    const sectionElements = sections.map(id => document.getElementById(id));

    // Set up scroll trigger for each section
    sections.forEach((section, index) => {
      ScrollTrigger.create({
        trigger: `#${section}`,
        start: "top center",
        end: "bottom center",
        onEnter: () => setCurrentSection(section),
        onEnterBack: () => setCurrentSection(section),
        markers: false // Set to true for debugging
      });
    });

    // Clean up
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [showSplash]);

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <div className="relative min-h-screen bg-black overflow-x-hidden">
      <ThreeBackground currentSection={currentSection} />
      <Navigation currentSection={currentSection} />

      <main className="relative z-10">
        <section id="hero" className="snap-start">
          <Hero currentSection={currentSection} />
        </section>
        <section id="about" className="snap-start">
          <About currentSection={currentSection} />
        </section>
        <section id="skills" className="snap-start">
          <Skills currentSection={currentSection} />
        </section>
        <section id="projects" className="snap-start">
          <Projects currentSection={currentSection} />
        </section>
        <section id="contact" className="snap-start">
          <Contact currentSection={currentSection} />
        </section>
      </main>
    </div>
  );
}

export default App;