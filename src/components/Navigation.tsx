import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

interface NavigationProps {
  currentSection: string;
}

const Navigation: React.FC<NavigationProps> = ({ currentSection }) => {
  const navRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const menuItems = menuRef.current ? Array.from(menuRef.current.children) : [];

    gsap.set([logoRef.current, ...menuItems, mobileButtonRef.current], {
      opacity: 0,
      y: -20,
    });

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.to(navRef.current, {
      y: 0,
      opacity: 1,
      duration: 1,
      delay: 1.5,
    })
      .to(
        logoRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
        },
        "-=0.8"
      )
      .to(
        menuItems,
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.5,
        },
        "-=0.6"
      )
      .to(
        mobileButtonRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
        },
        "-=0.4"
      );

    return () => {
      tl.kill();
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsOpen(false); // close menu after navigation
    }
  };

  const navItems = [
    { id: 'hero', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-20 backdrop-blur-md bg-black/0 border-b border-white/0"
      style={{ opacity: 0, transform: 'translateY(-100px)' }}
    >
      <div className="container mx-auto px-6 py-1">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div
            ref={logoRef}
            className="text-5xl text-white cursor-pointer tracking-wider font-cursive"
            onClick={() => scrollToSection('hero')}
          >
            Subashini
          </div>

          {/* Desktop Menu */}
          <ul ref={menuRef} className="hidden md:flex space-x-8">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => scrollToSection(item.id)}
                  className={`text-small font-medium px-1 relative transition-all duration-300 hover:-translate-y-[1px] hover:text-pink-300 ${
                    currentSection === item.id
                      ? 'text-pink-400 border-b-2 border-pink-400'
                      : 'text-white/80'
                  }`}
                >
                  {item.label}
                  {currentSection === item.id && (
                    <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-pink-400/50 rounded-full" />
                  )}
                </button>
              </li>
            ))}
          </ul>

          {/* Mobile Button */}
          <div className="md:hidden">
            <button
              ref={mobileButtonRef}
              onClick={() => setIsOpen(!isOpen)}
              className="text-white/80 hover:text-pink-400 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isOpen && (
          <ul className="flex flex-col mt-4 space-y-4 md:hidden">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => scrollToSection(item.id)}
                  className={`block w-full text-left text-lg font-medium px-1 py-2 transition-all duration-300 hover:tracking-wide hover:text-pink-400 ${
                    currentSection === item.id
                      ? 'text-pink-400 border-b-2 border-pink-400'
                      : 'text-white/80'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
