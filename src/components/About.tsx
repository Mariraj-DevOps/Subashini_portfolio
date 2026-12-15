import React, { useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import RevealHeading from './RevealHeading';
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useBlurReveal } from "../hooks/useBlurReveal";
import { Download, Mail, ArrowUpRight } from "lucide-react";

// ✅ VITE-SAFE IMAGE IMPORT (NO 404 ON VERCEL)
import aboutPic from "../assets/img/aboutpic1.webp";
import candrixLogo from "../assets/candrix/candrix-logo-full.svg";
import { COMPANY, COMPANY_PROFILE_PDF, CANDRIX_URL, COFOUNDER, FOUNDERS_PICTURE } from '../data/company';
import { scrollToElement } from '../utils/smoothScroll';

interface AboutProps {
  currentSection: string;
  setCurrentSection?: (section: string) => void;
  locomotiveScroll?: any;
}

// ==================== BORDERGLOW COMPONENT ====================
interface BorderGlowProps {
  children?: ReactNode;
  className?: string;
  edgeSensitivity?: number;
  glowColor?: string;
  backgroundColor?: string;
  borderRadius?: number;
  glowRadius?: number;
  glowIntensity?: number;
  coneSpread?: number;
  animated?: boolean;
  colors?: string[];
  fillOpacity?: number;
  throttlePointer?: boolean;
}

function parseHSL(hslStr: string): { h: number; s: number; l: number } {
  const match = hslStr.match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);
  if (!match) return { h: 40, s: 80, l: 80 };
  return { h: parseFloat(match[1]), s: parseFloat(match[2]), l: parseFloat(match[3]) };
}

function buildBoxShadow(glowColor: string, intensity: number): string {
  const { h, s, l } = parseHSL(glowColor);
  const base = `${h}deg ${s}% ${l}%`;
  const layers: [number, number, number, number, number, boolean][] = [
    [0, 0, 0, 1, 100, true], [0, 0, 1, 0, 60, true], [0, 0, 3, 0, 50, true],
    [0, 0, 6, 0, 40, true], [0, 0, 15, 0, 30, true], [0, 0, 25, 2, 20, true],
    [0, 0, 50, 2, 10, true],
    [0, 0, 1, 0, 60, false], [0, 0, 3, 0, 50, false], [0, 0, 6, 0, 40, false],
    [0, 0, 15, 0, 30, false], [0, 0, 25, 2, 20, false], [0, 0, 50, 2, 10, false],
  ];
  return layers.map(([x, y, blur, spread, alpha, inset]) => {
    const a = Math.min(alpha * intensity, 100);
    return `${inset ? 'inset ' : ''}${x}px ${y}px ${blur}px ${spread}px hsl(${base} / ${a}%)`;
  }).join(', ');
}

const BorderGlow: React.FC<BorderGlowProps> = ({
  children,
  className = '',
  edgeSensitivity = 30,
  glowColor = '260 70 60',
  backgroundColor = 'rgba(0, 0, 0, 0.3)',
  borderRadius = 28,
  glowRadius = 50,
  glowIntensity = 1.0,
  coneSpread = 35,
  animated = false,
  colors = ['#c084fc', '#a855f7', '#9333ea'],
  throttlePointer = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [sweepActive, setSweepActive] = useState(false);
  const pointerRafRef = useRef<number | null>(null);
  const pendingPointerRef = useRef<{ x: number; y: number } | null>(null);

  const applyPointerPosition = useCallback((x: number, y: number) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const localX = x - rect.left;
    const localY = y - rect.top;

    const cx = rect.width / 2;
    const cy = rect.height / 2;

    const dx = localX - cx;
    const dy = localY - cy;
    let degrees = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (degrees < 0) degrees += 360;

    let kx = Infinity;
    let ky = Infinity;
    if (dx !== 0) kx = cx / Math.abs(dx);
    if (dy !== 0) ky = cy / Math.abs(dy);
    const proximity = Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);

    card.style.setProperty('--cursor-angle', `${degrees}deg`);
    card.style.setProperty('--edge-proximity', proximity.toString());
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!throttlePointer) {
      applyPointerPosition(e.clientX, e.clientY);
      return;
    }

    pendingPointerRef.current = { x: e.clientX, y: e.clientY };
    if (pointerRafRef.current !== null) return;

    pointerRafRef.current = requestAnimationFrame(() => {
      pointerRafRef.current = null;
      const pending = pendingPointerRef.current;
      if (pending) applyPointerPosition(pending.x, pending.y);
    });
  }, [applyPointerPosition, throttlePointer]);

  useEffect(() => {
    if (!animated) return;
    const card = cardRef.current;
    if (!card) return;

    setSweepActive(true);
    let start: number;
    const duration = 4000;

    const animateSweep = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = (timestamp - start) / duration;

      if (progress < 1) {
        const angle = 110 + progress * (465 - 110);
        let proximity = 1;
        if (progress < 0.1) proximity = progress * 10;
        else if (progress > 0.6) proximity = 1 - (progress - 0.6) * 2.5;

        card.style.setProperty('--cursor-angle', `${angle}deg`);
        card.style.setProperty('--edge-proximity', Math.max(0, proximity).toString());
        requestAnimationFrame(animateSweep);
      } else {
        setSweepActive(false);
      }
    };

    requestAnimationFrame(animateSweep);
  }, [animated]);

  const isVisible = isHovered || sweepActive;
  const baseOpacity = isVisible ? 1 : 0.3;
  const angleVar = `var(--cursor-angle, 45deg)`;
  const proxVar = `var(--edge-proximity, 1)`;

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => {
        setIsHovered(false);
      }}
      className={`relative ${className}`}
      style={{
        borderRadius: `${borderRadius}px`,
        '--cursor-angle': '45deg',
        '--edge-proximity': '0',
      } as React.CSSProperties}
    >
      <div
        className="absolute inset-0 rounded-[inherit] pointer-events-none"
        style={{
          background: backgroundColor,
          backdropFilter: window.innerWidth > 768 ? 'blur(2px)' : 'none',
          zIndex: 0,
        }}
      />

      <span
        className="absolute pointer-events-none rounded-[inherit]"
        style={{
          inset: `${-glowRadius}px`,
          maskImage: `conic-gradient(from ${angleVar} at center, black 5%, transparent 15%, transparent 85%, black 95%)`,
          WebkitMaskImage: `conic-gradient(from ${angleVar} at center, black 5%, transparent 15%, transparent 85%, black 95%)`,
          opacity: `calc(${baseOpacity} * clamp(0.2, ((${proxVar} * 100) - ${edgeSensitivity}) / (100 - ${edgeSensitivity}), 1))`,
          zIndex: 1,
          transition: isVisible ? 'opacity 0.25s ease-out' : 'opacity 0.75s ease-in-out',
        } as React.CSSProperties}
      >
        <span
          className="absolute rounded-[inherit]"
          style={{
            inset: `${glowRadius}px`,
            boxShadow: buildBoxShadow(glowColor, glowIntensity),
          }}
        />
      </span>

      <div
        className="absolute inset-0 rounded-[inherit] pointer-events-none"
        style={{
          border: `2px solid transparent`,
          background: `linear-gradient(${colors[0]}, ${colors[2]}) border-box`,
          WebkitMaskImage: `conic-gradient(from ${angleVar} at center, black ${coneSpread}%, transparent ${coneSpread + 15}%, transparent ${100 - coneSpread - 15}%, black ${100 - coneSpread}%)`,
          maskImage: `conic-gradient(from ${angleVar} at center, black ${coneSpread}%, transparent ${coneSpread + 15}%, transparent ${100 - coneSpread - 15}%, black ${100 - coneSpread}%)`,
          opacity: `calc(${baseOpacity} * clamp(0.3, ((${proxVar} * 100) - (${edgeSensitivity} + 20)) / (100 - (${edgeSensitivity} + 20)), 1))`,
          transition: isVisible ? 'opacity 0.25s ease-out' : 'opacity 0.75s ease-in-out',
          zIndex: 2,
        } as React.CSSProperties}
      />

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};
// ==================== END OF BORDERGLOW ====================

const About: React.FC<AboutProps> = ({ currentSection, setCurrentSection, locomotiveScroll }) => {
  const aboutRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const companyRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    setIsMobile(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);



  // Soft blur-in as the picture, the text and each card come onto the screen
  useEffect(() => {
    const el = imageRef.current?.querySelector<HTMLElement>('[data-photo-drift]');
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const tw = gsap.fromTo(el, { y: 60 }, {
      y: -40,
      ease: 'none',
      scrollTrigger: { trigger: imageRef.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
    });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, []);

  useBlurReveal(() => [
    imageRef.current,
    contentRef.current,
    ...(cardsRef.current ? Array.from(cardsRef.current.children) : []),
    companyRef.current,
  ]);

  const aboutCards = [
    {
      title: "Role",
      description:
        "Founder and CEO of Candrix. I lead our strategy, our client relationships and the delivery of every project.",
    },
    {
      title: "Co-founder",
      description:
        "I run Candrix with Mariraj M, our Co-Founder and COO, who leads operations and engineering.",
    },
    {
      title: "Expertise",
      description:
        "Technology strategy, software and data, and end-to-end delivery of smart rooms and networks.",
    },
    {
      title: "How I lead",
      description:
        "Business first, technical depth throughout, and one person accountable from first call to handover.",
    },
  ];

  return (
    <section
      ref={aboutRef}
      className="md:min-h-screen flex items-center py-20 snap-start relative overflow-hidden"
    >
      {!isMobile && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-3xl" />
        </div>
      )}

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* IMAGE WITH VISIBLE GLOWING BORDER */}
          <div
            ref={imageRef}
            className="relative flex justify-center"
            style={isMobile ? { contain: 'layout paint', transform: 'translateZ(0)' } : undefined}
          >
            <div data-photo-drift>
            <BorderGlow
              glowColor="260 70 60"
              backgroundColor="rgba(0, 0, 0, 0.25)"
              borderRadius={28}
              glowRadius={55}
              glowIntensity={1.2}
              coneSpread={40}
              edgeSensitivity={20}
              animated={false}
              colors={["#c084fc", "#a855f7", "#9333ea"]}
              fillOpacity={0.35}
              throttlePointer={isMobile}
            >
              <div className="relative group">
                {/* data-buddy-perch: where the 3D helper sits on the photo (her shoulder) */}
                <div className="relative rounded-3xl" data-buddy-perch="0.21,0.615">
                  <img
                    src={aboutPic}
                    alt="About Me"
                    className="w-[350px] h-[450px] object-cover rounded-3xl shadow-2xl"
                    style={{
                      display: 'block',
                      ...(isMobile ? { transform: 'translateZ(0)', backfaceVisibility: 'hidden' as const } : {}),
                    }}
                    decoding="async"
                  />
                </div>

                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-[#cba97c] rounded-tl-lg" />
                <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-[#cba97c] rounded-tr-lg" />
                <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-[#cba97c] rounded-bl-lg" />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-[#cba97c] rounded-br-lg" />

                <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>

                <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-purple-900/10 to-transparent pointer-events-none" />
              </div>
            </BorderGlow>
            </div>
          </div>

          {/* CONTENT WITH PURPLE GLASS EFFECTS */}
          <div ref={contentRef} className="space-y-2">
            <div>
              <p className="eyebrow mb-4">I · About</p>
              <RevealHeading text="About *me*" className="font-serif text-4xl sm:text-5xl md:text-6xl text-mist leading-[1.08]" />
              <div className="crest mt-5" aria-hidden="true"><img src="/brand/candrix-icon-reversed.svg" alt="" /></div>
            </div>

            <p className="pt-4 text-mist/90 text-lg leading-relaxed max-w-[56ch] [text-shadow:0_1px_12px_#0C0717]">
              I'm Gnana Subashini, founder and CEO of Candrix. We build smart
              boardrooms, connected buildings and the software that runs them,
              with one team answering for all of it. I was on site at the V.O.C.
              Port conference hall from rack programming to the final live call
              tests.
            </p>

            <div
              ref={cardsRef}
              className="grid sm:grid-cols-2 gap-x-10 pt-6"
            >
              {aboutCards.map((card, index) => (
                <div key={index} className="border-t border-white/10 py-5">
                  <h3 className="text-sm text-star">{card.title}</h3>
                  <p className="mt-1.5 text-mist/85 text-[15px] leading-relaxed">{card.description}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <a
                href={COMPANY_PROFILE_PDF}
                download="Candrix company profile.pdf"
                className="btn-royal group relative bg-blush text-night px-7 py-3 rounded-full font-medium text-center transition-colors duration-300 hover:bg-[#f7bdd5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blush"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  Company profile (PDF)
                </span>
              </a>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  const element = document.getElementById('contact');
                  if (element) {
                    if (setCurrentSection) {
                      setCurrentSection('contact');
                    }
                    window.dispatchEvent(new CustomEvent('buddy-nav', { detail: element.id })); // the 3D helper follows
                    scrollToElement(element);
                  }
                }}
                className="btn-gold-line group relative border border-white/15 text-mist px-7 py-3 rounded-full font-medium text-center transition-colors duration-300 hover:border-blush/60 hover:text-blush focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blush"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <Mail className="w-4 h-4" />
                  Work with us
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* the company, with its logo in true colours on a light surface */}
        <div ref={companyRef} className="mt-20 md:mt-24 grid md:grid-cols-12 overflow-hidden rounded-2xl border border-[#cba97c]/25 bg-plum/70">
          <a
            href={CANDRIX_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit the Candrix website"
            className="md:col-span-4 flex items-center justify-center bg-[#f4eee3] p-8 md:p-10 transition-colors hover:bg-[#efe6d6]"
          >
            <img src={candrixLogo} alt="Candrix logo" className="w-full max-w-[220px] h-auto" loading="lazy" />
          </a>
          <div className="md:col-span-8 p-7 md:p-10">
            <p className="text-sm text-star">My company</p>
            <h3 className="mt-1.5 font-serif text-3xl text-mist">{COMPANY.name}</h3>
            <p className="mt-1 text-sm text-haze">{COMPANY.tagline}</p>
            <p className="mt-5 text-mist/85 leading-relaxed max-w-[62ch]">{COMPANY.summary}</p>
            <dl className="mt-6 grid sm:grid-cols-3 gap-x-8 gap-y-4">
              {COMPANY.facts.map(([k, v]) => (
                <div key={k} className="border-t border-white/10 pt-3">
                  <dt className="text-xs text-haze">{k}</dt>
                  <dd className="mt-1 text-[15px] text-mist">{v}</dd>
                </div>
              ))}
            </dl>
            <a
              href={CANDRIX_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-1.5 text-sm text-mist underline decoration-white/25 underline-offset-4 transition-colors hover:text-blush hover:decoration-blush/60"
            >
              Visit the Candrix website
              <ArrowUpRight className="w-4 h-4" />
            </a>
            {/* my co-founder, with our two characters holding hands */}
            <a
              href={COFOUNDER.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-7 flex items-center gap-5 border-t border-white/10 pt-6"
            >
              <img src={FOUNDERS_PICTURE} alt="Mari and Suba, our two characters, holding hands" className="h-24 w-auto shrink-0" loading="lazy" />
              <span className="min-w-0">
                <span className="block text-sm text-star">My co-founder</span>
                <span className="block font-serif text-2xl text-mist">{COFOUNDER.name}</span>
                <span className="block text-sm text-haze">{COFOUNDER.role}</span>
                <span className="mt-1.5 inline-flex items-center gap-1 text-sm text-mist underline decoration-white/25 underline-offset-4 transition-colors group-hover:text-blush group-hover:decoration-blush/60">
                  {COFOUNDER.portfolioLabel} <ArrowUpRight className="w-4 h-4" />
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;