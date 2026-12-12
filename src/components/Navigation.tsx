import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { scrollToElement } from '../utils/smoothScroll';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

interface NavigationProps {
  currentSection: string;
  setCurrentSection?: (section: string) => void;
}

// GooeyNav Component
interface GooeyNavItem {
  label: string;
  href: string;
}

interface GooeyNavProps {
  items: GooeyNavItem[];
  animationTime?: number;
  particleCount?: number;
  particleDistances?: [number, number];
  particleR?: number;
  timeVariance?: number;
  colors?: number[];
  initialActiveIndex?: number;
  onItemClick?: (index: number, label: string) => void;
  isMobile?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  externalActiveIndex?: number;
}

const GooeyNav: React.FC<GooeyNavProps> = ({
  items,
  animationTime = 600,
  particleCount = 12,
  particleDistances = [70, 10],
  particleR = 80,
  timeVariance = 300,
  colors = [1, 2, 3, 1, 2, 3, 1, 4],
  initialActiveIndex = 0,
  onItemClick,
  isMobile = false,
  isOpen = false,
  onClose,
  externalActiveIndex
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const filterRef = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(initialActiveIndex);
  const isAnimatingRef = useRef(false);

  // Theme colors - reduced purple intensity
  const themeColors = {
    primary: '#F4A6C6',
    primaryLight: '#F7BDD5',
    primaryDark: '#E58DB2',
  };

  // Sync with external active index
  useEffect(() => {
    if (externalActiveIndex !== undefined && externalActiveIndex !== activeIndex && !isAnimatingRef.current) {
      setActiveIndex(externalActiveIndex);
    }
  }, [externalActiveIndex]);

  const noise = (n = 1) => n / 2 - Math.random() * n;
  const getXY = (distance: number, pointIndex: number, totalPoints: number): [number, number] => {
    const angle = ((360 + noise(8)) / totalPoints) * pointIndex * (Math.PI / 180);
    return [distance * Math.cos(angle), distance * Math.sin(angle)];
  };

  const createParticle = (i: number, t: number, d: [number, number], r: number) => {
    let rotate = noise(r / 10);
    return {
      start: getXY(d[0], particleCount - i, particleCount),
      end: getXY(d[1] + noise(7), particleCount - i, particleCount),
      time: t,
      scale: 1 + noise(0.2),
      color: colors[Math.floor(Math.random() * colors.length)],
      rotate: rotate > 0 ? (rotate + r / 20) * 10 : (rotate - r / 20) * 10
    };
  };

  const makeParticles = (element: HTMLElement) => {
    const d: [number, number] = particleDistances;
    const r = particleR;
    const bubbleTime = animationTime * 2 + timeVariance;
    element.style.setProperty('--time', `${bubbleTime}ms`);
    for (let i = 0; i < particleCount; i++) {
      const t = animationTime * 2 + noise(timeVariance * 2);
      const p = createParticle(i, t, d, r);
      element.classList.remove('active');
      setTimeout(() => {
        const particle = document.createElement('span');
        const point = document.createElement('span');
        particle.classList.add('particle');
        particle.style.setProperty('--start-x', `${p.start[0]}px`);
        particle.style.setProperty('--start-y', `${p.start[1]}px`);
        particle.style.setProperty('--end-x', `${p.end[0]}px`);
        particle.style.setProperty('--end-y', `${p.end[1]}px`);
        particle.style.setProperty('--time', `${p.time}ms`);
        particle.style.setProperty('--scale', `${p.scale}`);
        particle.style.setProperty('--color', `var(--color-${p.color}, ${themeColors.primaryLight})`);
        particle.style.setProperty('--rotate', `${p.rotate}deg`);
        point.classList.add('point');
        particle.appendChild(point);
        element.appendChild(particle);
        requestAnimationFrame(() => {
          element.classList.add('active');
        });
        setTimeout(() => {
          try {
            element.removeChild(particle);
          } catch { }
        }, t);
      }, 30);
    }
  };

  const updateEffectPosition = (element: HTMLElement) => {
    if (!containerRef.current || !filterRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const pos = element.getBoundingClientRect();
    const styles = {
      left: `${pos.x - containerRect.x}px`,
      top: `${pos.y - containerRect.y}px`,
      width: `${pos.width}px`,
      height: `${pos.height}px`
    };
    Object.assign(filterRef.current.style, styles);
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, index: number) => {
    const liEl = e.currentTarget.parentElement;
    if (!liEl) return;
    if (activeIndex === index || isAnimatingRef.current) return;

    isAnimatingRef.current = true;
    setActiveIndex(index);
    updateEffectPosition(liEl);

    if (filterRef.current) {
      const particles = filterRef.current.querySelectorAll('.particle');
      particles.forEach(p => filterRef.current!.removeChild(p));
    }

    if (filterRef.current) {
      makeParticles(filterRef.current);
    }

    if (onItemClick) {
      onItemClick(index, items[index].label);
    }

    if (isMobile && onClose) {
      setTimeout(() => onClose(), 200);
    }

    setTimeout(() => {
      isAnimatingRef.current = false;
    }, animationTime + timeVariance);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLAnchorElement>, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const liEl = e.currentTarget.parentElement;
      if (liEl) {
        handleClick(
          {
            currentTarget: liEl
          } as React.MouseEvent<HTMLAnchorElement>,
          index
        );
      }
    }
  };

  useEffect(() => {
    if (!navRef.current || !containerRef.current) return;
    const activeLi = navRef.current.querySelectorAll('li')[activeIndex] as HTMLElement;
    if (activeLi) {
      updateEffectPosition(activeLi);
    }
    const resizeObserver = new ResizeObserver(() => {
      const currentActiveLi = navRef.current?.querySelectorAll('li')[activeIndex] as HTMLElement;
      if (currentActiveLi) {
        updateEffectPosition(currentActiveLi);
      }
    });
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, [activeIndex]);

  return (
    <>
      <style>
        {`
          .gooey-nav-root {
            --linear-ease: linear(0, 0.068, 0.19 2.7%, 0.804 8.1%, 1.037, 1.199 13.2%, 1.245, 1.27 15.8%, 1.274, 1.272 17.4%, 1.249 19.1%, 0.996 28%, 0.949, 0.928 33.3%, 0.926, 0.933 36.8%, 1.001 45.6%, 1.013, 1.019 50.8%, 1.018 54.4%, 1 63.1%, 0.995 68%, 1.001 85%, 1);
            --color-1: #F4A6C6;
            --color-2: #F7BDD5;
            --color-3: #E58DB2;
            --color-4: #8B5CF6;
            --color-5: #A78BFA;
          }
          
          .gooey-nav-root .effect {
            position: absolute;
            opacity: 1;
            pointer-events: none;
            display: grid;
            place-items: center;
            z-index: 1;
          }
          
          .gooey-nav-root .effect.filter {
            filter: blur(4px) contrast(30);
            mix-blend-mode: screen;
            z-index: 2;
          }
          
          /* The pill itself is drawn by the active item (li::after), under its label.
             This layer only carries the burst of dots on a click; its own blurred,
             high-contrast copy of the pill turned into a white blob over the label. */
          .gooey-nav-root .effect.filter::after {
            display: none;
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(135deg, #F7BDD5 0%, #F4A6C6 50%, #E58DB2 100%);
            transform: scale(0);
            opacity: 0;
            z-index: -1;
            border-radius: 40px;
            box-shadow: 0 0 12px rgba(244, 166, 198, 0.3);
          }
          
          .gooey-nav-root .effect.active::after {
            animation: gooey-pill 0.3s ease both;
          }
          
          @keyframes gooey-pill {
            to {
              transform: scale(1);
              opacity: 1;
            }
          }
          
          .gooey-nav-root .particle,
          .gooey-nav-root .point {
            display: block;
            opacity: 0;
            width: 14px;
            height: 14px;
            border-radius: 9999px;
            transform-origin: center;
          }
          
          .gooey-nav-root .particle {
            --time: 5s;
            position: absolute;
            top: calc(50% - 5px);
            left: calc(50% - 5px);
            animation: gooey-particle calc(var(--time)) ease 1 -350ms;
          }
          
          .gooey-nav-root .point {
            background: var(--color);
            opacity: 1;
            animation: gooey-point calc(var(--time)) ease 1 -350ms;
          }
          
          @keyframes gooey-particle {
            0% {
              transform: rotate(0deg) translate(calc(var(--start-x)), calc(var(--start-y)));
              opacity: 1;
              animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45);
            }
            70% {
              transform: rotate(calc(var(--rotate) * 0.5)) translate(calc(var(--end-x) * 1.2), calc(var(--end-y) * 1.2));
              opacity: 1;
              animation-timing-function: ease;
            }
            85% {
              transform: rotate(calc(var(--rotate) * 0.66)) translate(calc(var(--end-x)), calc(var(--end-y)));
              opacity: 1;
            }
            100% {
              transform: rotate(calc(var(--rotate) * 1.2)) translate(calc(var(--end-x) * 0.5), calc(var(--end-y) * 0.5));
              opacity: 1;
            }
          }
          
          @keyframes gooey-point {
            0% {
              transform: scale(0);
              opacity: 0;
              animation-timing-function: cubic-bezier(0.55, 0, 1, 0.45);
            }
            25% {
              transform: scale(calc(var(--scale) * 0.25));
            }
            38% {
              opacity: 1;
            }
            65% {
              transform: scale(var(--scale));
              opacity: 1;
              animation-timing-function: ease;
            }
            85% {
              transform: scale(var(--scale));
              opacity: 1;
            }
            100% {
              transform: scale(0);
              opacity: 0;
            }
          }
          
          /* Navigation Items */
          .gooey-nav-root li {
            transition: all 0.3s ease;
            border-radius: 40px;
            position: relative;
            z-index: 5;
          }
          
          .gooey-nav-root li.active {
            color: #1a0b2e !important;
          }
          
          .gooey-nav-root li.active::after {
            opacity: 1;
            transform: scale(1);
          }
          
          .gooey-nav-root li::after {
            content: "";
            position: absolute;
            inset: 0;
            border-radius: 40px;
            background: linear-gradient(135deg, #F7BDD5 0%, #F4A6C6 50%, #E58DB2 100%);
            opacity: 0;
            transform: scale(0.9);
            transition: all 0.3s cubic-bezier(0.34, 1.2, 0.64, 1);
            z-index: -1;
            box-shadow: 0 0 10px rgba(244, 166, 198, 0.2);
          }
          
          /* Hover effect for non-active items */
          .gooey-nav-root li:hover:not(.active)::after {
            opacity: 0.35;
            transform: scale(1);
          }
          
          .gooey-nav-root li:hover:not(.active) a {
            color: #F7BDD5 !important;
          }
          
          /* Desktop specific styles */
          .gooey-nav-root:not(.mobile) li {
            border-radius: 40px;
          }
          
          .gooey-nav-root:not(.mobile) li::after {
            border-radius: 40px;
          }
          
          /* Mobile specific styles */
          .gooey-nav-root.mobile {
            width: 100%;
          }
          
          .gooey-nav-root.mobile nav {
            width: 100%;
          }
          
          .gooey-nav-root.mobile ul {
            flex-direction: column;
            gap: 0.75rem;
            width: 100%;
            padding: 0.5rem;
          }
          
          .gooey-nav-root.mobile li {
            width: 100%;
            text-align: center;
            border-radius: 30px;
          }
          
          .gooey-nav-root.mobile li::after {
            border-radius: 30px;
            background: linear-gradient(135deg, #F7BDD5 0%, #F4A6C6 50%, #E58DB2 100%);
          }
          
          .gooey-nav-root.mobile li a {
            display: block;
            width: 100%;
            padding: 0.75rem 1rem;
            font-size: 1rem;
            font-weight: 500;
          }
          
          .gooey-nav-root.mobile li.active {
            color: #1a0b2e !important;
          }
          
          /* The active label is rendered by the link itself, on top of the pill,
             so it can never go missing (the old overlay copied innerText while the
             closed menu was visibility:hidden, which yields an empty string). */
          .gooey-nav-root li.active a {
            color: #1a0b2e !important;
            font-weight: 600;
          }

          /* Mobile items ease in when the menu opens. Transitions (not one-shot
             keyframes) always settle on the open state, even on rapid toggles. */
          .gooey-nav-root.mobile li {
            opacity: 0;
            transform: translate3d(0, 10px, 0);
            transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
          }

          .gooey-nav-root.mobile.open li {
            opacity: 1;
            transform: none;
          }

          .gooey-nav-root.mobile.open li:nth-child(2) { transition-delay: 0.04s; }
          .gooey-nav-root.mobile.open li:nth-child(3) { transition-delay: 0.08s; }
          .gooey-nav-root.mobile.open li:nth-child(4) { transition-delay: 0.12s; }
          .gooey-nav-root.mobile.open li:nth-child(5) { transition-delay: 0.16s; }

          @media (prefers-reduced-motion: reduce) {
            .gooey-nav-root.mobile li {
              transform: none;
              transition: opacity 0.2s ease;
              transition-delay: 0s !important;
            }
          }
          
          .gooey-nav-root.mobile .effect.filter::after {
            border-radius: 30px;
            background: linear-gradient(135deg, #F7BDD5 0%, #F4A6C6 50%, #E58DB2 100%);
          }
          
          .gooey-nav-root.mobile li:hover:not(.active) a {
            color: #F7BDD5 !important;
          }
        `}
      </style>
      <div
        className={`relative gooey-nav-root ${isMobile ? 'mobile' : ''} ${isMobile && isOpen ? 'open' : ''}`}
        ref={containerRef}
      >
        <nav className="flex relative" style={{ transform: 'translate3d(0,0,0.01px)', zIndex: 3 }}>
          <ul
            ref={navRef}
            className={`flex ${isMobile ? 'flex-col' : 'gap-6'} list-none p-0 m-0 relative z-[5]`}
            style={{
              ...(isMobile && { width: '100%' })
            }}
          >
            {items.map((item, index) => (
              <li
                key={index}
                className={`relative cursor-pointer transition-all duration-300 ${activeIndex === index ? 'active' : ''
                  } ${isMobile ? 'w-full text-center' : ''}`}
              >
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleClick(e, index);
                  }}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={`outline-none inline-block transition-all duration-300 ${isMobile ? 'py-2 px-4 w-full text-base' : 'py-2 px-4 text-sm font-medium'
                    }`}
                  aria-current={activeIndex === index ? 'page' : undefined}
                  style={{
                    color: activeIndex === index
                      ? '#1a0b2e'
                      : 'rgba(255, 255, 255, 0.85)',
                    position: 'relative',
                    zIndex: 10
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <span className="effect filter" ref={filterRef} />
      </div>
    </>
  );
};

// Main Navigation Component
const Navigation: React.FC<NavigationProps> = ({ currentSection, setCurrentSection }) => {
  const navRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const isNavVisibleRef = useRef(true);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    setIsMobile(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);
  const [activeIndex, setActiveIndex] = useState(() => {
    const sections = ['hero', 'about', 'skills', 'projects', 'contact'];
    return sections.indexOf(currentSection);
  });
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<any>();

  // Update activeIndex when currentSection changes from props
  useEffect(() => {
    const sections = ['hero', 'about', 'skills', 'projects', 'contact'];
    const newIndex = sections.indexOf(currentSection);
    if (newIndex !== -1 && newIndex !== activeIndex && !isScrollingRef.current) {
      setActiveIndex(newIndex);
    }
  }, [currentSection]);

  useEffect(() => {
    const mobileButton = mobileButtonRef.current;

    gsap.set([logoRef.current, mobileButton], {
      opacity: 0,
      y: -20,
    });

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.to(navRef.current, {
      y: 0,
      opacity: 1,
      duration: 0.8,
      delay: 0.3,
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
        mobileButton,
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

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const hideNav = () => {
      if (!isNavVisibleRef.current) return;
      isNavVisibleRef.current = false;
      nav.style.pointerEvents = 'none';
      gsap.to(nav, { y: -100, opacity: 0, duration: 0.3, ease: 'power2.out' });
    };

    const showNav = () => {
      if (isNavVisibleRef.current) return;
      isNavVisibleRef.current = true;
      nav.style.pointerEvents = 'auto';
      gsap.to(nav, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' });
    };

    const onScroll = () => {
      if (isOpen) return;

      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (currentY < 80) {
        showNav();
      } else if (delta > 10) {
        hideNav();
      } else if (delta < -10) {
        showNav();
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isOpen]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      isScrollingRef.current = true;

      window.dispatchEvent(new CustomEvent('buddy-nav', { detail: element.id })); // the 3D helper follows
      scrollToElement(element);

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      if (setCurrentSection) {
        setCurrentSection(sectionId);
      }

      scrollTimeoutRef.current = setTimeout(() => {
        const sections = ['hero', 'about', 'skills', 'projects', 'contact'];
        const newIndex = sections.indexOf(sectionId);
        if (newIndex !== -1) {
          setActiveIndex(newIndex);
        }
        isScrollingRef.current = false;
        ScrollTrigger.refresh();
      }, 800);

      setIsOpen(false);
    }
  };

  const handleGooeyItemClick = (index: number, label: string) => {
    const sections = ['hero', 'about', 'skills', 'projects', 'contact'];
    const sectionId = sections[index];
    if (sectionId) {
      scrollToSection(sectionId);
    }
  };

  const navItems = [
    { label: 'Home', href: '#hero' },
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#skills' },
    { label: 'Projects', href: '#projects' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <>
      <nav
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-20 ${isMobile ? 'bg-black/80' : 'backdrop-blur-md bg-black/20'} border-b border-white/5`}
        style={{ opacity: 0, transform: 'translateY(-100px)' }}
      >
        <div className="container mx-auto px-4 md:px-6 py-3">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div
              ref={logoRef}
              className="text-4xl md:text-6xl text-white cursor-pointer tracking-wider font-cursive z-10 transition-all duration-300 hover:scale-105"
              onClick={() => scrollToSection('hero')}
              style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
              }}
            >
              Subashini
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:block">
              <GooeyNav
                items={navItems}
                particleCount={12}
                particleDistances={[70, 10]}
                particleR={80}
                initialActiveIndex={activeIndex}
                externalActiveIndex={activeIndex}
                animationTime={600}
                timeVariance={300}
                onItemClick={handleGooeyItemClick}
              />
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                ref={mobileButtonRef}
                onClick={() => setIsOpen(!isOpen)}
                className="text-white/80 hover:text-blush transition-colors z-10 relative"
                aria-label="Toggle menu"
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
        </div>
      </nav>

      {/* Mobile Fullscreen Menu */}
      <div
        className={`fixed inset-0 z-30 md:hidden transition-all duration-500 ${isOpen ? 'visible opacity-100' : 'invisible opacity-0 pointer-events-none'
          }`}
        style={{
          background: 'linear-gradient(135deg, rgba(7, 0, 20, 0.98) 0%, rgba(7, 0, 20, 0.95) 100%)',
          backdropFilter: isMobile ? 'none' : 'blur(20px)',
          top: '72px'
        }}
      >
        <div className="flex flex-col items-center justify-center min-h-screen pb-40 px-4">
          <GooeyNav
            items={navItems}
            particleCount={15}
            particleDistances={[100, 15]}
            particleR={100}
            initialActiveIndex={activeIndex}
            externalActiveIndex={activeIndex}
            animationTime={600}
            timeVariance={300}
            onItemClick={handleGooeyItemClick}
            isMobile={true}
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
          />
        </div>
      </div>
    </>
  );
};

export default Navigation;