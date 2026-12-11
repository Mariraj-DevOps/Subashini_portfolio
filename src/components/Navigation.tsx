import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToSection } from '../lib/smoothScroll';

gsap.registerPlugin(ScrollTrigger);

interface NavigationProps {
  currentSection: string;
}

const navItems = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

const Navigation: React.FC<NavigationProps> = ({ currentSection }) => {
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Entrance animation
  useEffect(() => {
    const menuItems = menuRef.current ? Array.from(menuRef.current.children) : [];

    gsap.set([logoRef.current, ...menuItems, mobileButtonRef.current], {
      opacity: 0,
      y: -20,
    });

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.to(navRef.current, { y: 0, opacity: 1, duration: 0.8, delay: 0.3 })
      .to(logoRef.current, { opacity: 1, y: 0, duration: 0.6 }, '-=0.6')
      .to(menuItems, { opacity: 1, y: 0, stagger: 0.08, duration: 0.5 }, '-=0.5')
      .to(mobileButtonRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.4');

    return () => {
      tl.kill();
    };
  }, []);

  // Give the bar a subtle backdrop once the page is scrolled (no scroll listener needed).
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 24,
      end: 'max',
      onToggle: (self) => setScrolled(self.isActive),
    });
    return () => st.kill();
  }, []);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        mobileButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const goTo = (sectionId: string) => {
    setIsOpen(false); // close menu after navigation
    scrollToSection(sectionId);
  };

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className={`fixed top-0 left-0 right-0 z-30 border-b transition-[background-color,border-color,box-shadow] duration-500 ${
        scrolled || isOpen
          ? 'bg-[#0a0a0f]/70 border-white/10 shadow-lg shadow-black/20 backdrop-blur-md'
          : 'bg-transparent border-transparent'
      }`}
      style={{ opacity: 0, transform: 'translateY(-100px)' }}
    >
      <div className="section-container">
        <div data-nav-bar className="flex h-16 md:h-[4.5rem] items-center justify-between">
          {/* Logo */}
          <button
            ref={logoRef}
            type="button"
            className="text-4xl md:text-5xl leading-none text-white tracking-wider font-cursive rounded-md transition-colors duration-300 hover:text-pink-200"
            onClick={() => goTo('hero')}
            aria-label="Subashini - back to top"
          >
            Subashini
          </button>

          {/* Desktop Menu */}
          <ul ref={menuRef} className="hidden md:flex items-center gap-1 lg:gap-2">
            {navItems.map((item) => {
              const active = currentSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => goTo(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative px-3 py-2 text-sm font-medium tracking-wide rounded-md transition-colors duration-300 hover:text-pink-300 ${
                      active ? 'text-pink-400' : 'text-white/80'
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute left-3 right-3 -bottom-0.5 h-0.5 rounded-full bg-pink-400 origin-left transition-transform duration-300 ease-out ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100 group-hover:bg-pink-300/60'
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Mobile Button */}
          <button
            ref={mobileButtonRef}
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className="md:hidden -mr-2 flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition-colors hover:text-pink-400 hover:bg-white/5"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        <div
          id="mobile-menu"
          className={`md:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}
          aria-hidden={!isOpen}
        >
          <ul className="overflow-hidden">
            {navItems.map((item) => {
              const active = currentSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    onClick={() => goTo(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center justify-between border-b border-white/5 px-1 py-3 text-left text-lg font-medium transition-colors duration-300 hover:text-pink-400 ${
                      active ? 'text-pink-400' : 'text-white/80'
                    }`}
                  >
                    {item.label}
                    {active && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-pink-400" />}
                  </button>
                </li>
              );
            })}
            <li aria-hidden="true" className="h-3" />
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
