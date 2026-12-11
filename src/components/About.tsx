import React, { useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import { gsap } from "gsap";
import { User, Briefcase, GraduationCap, Heart, Sparkles, Zap } from "lucide-react";

// ✅ VITE-SAFE IMAGE IMPORT (NO 404 ON VERCEL)
import aboutPic from "../assets/img/aboutpic1.webp";
import SubaResume from "../assets/resume/Suba Resume.pdf";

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
  const previousSection = useRef<string>("hero");
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const animationRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    setIsMobile(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  // Initial hidden state - only for entrance animation
  useEffect(() => {
    // Only set initial hidden state if we need to animate in
    const elements = [
      imageRef.current,
      contentRef.current,
      ...(cardsRef.current?.children ? Array.from(cardsRef.current.children) : []),
    ].filter(Boolean);
    
    gsap.set(elements, {
      opacity: 0,
      y: 30,
      scale: 0.95,
    });
  }, []);

  // Section animation control
  useEffect(() => {
    if (animationRef.current) {
      animationRef.current.kill();
    }

    const cards = cardsRef.current
      ? Array.from(cardsRef.current.children)
      : [];

    if (currentSection === "about") {
      animationRef.current = gsap.timeline({
        defaults: {
          ease: "power2.out",
          duration: 0.35,
        },
      });

      const motionProps = isMobile ? { force3D: true } : {};

      animationRef.current.to(imageRef.current, {
        opacity: 1,
        y: 0,
        scale: 1,
        delay: 0,
        ...motionProps,
      });

      animationRef.current.to(
        contentRef.current,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.3,
          ...motionProps,
        },
        "-=0.2"
      );

      animationRef.current.to(
        cards,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: 0.06,
          duration: 0.25,
          ...motionProps,
        },
        "-=0.15"
      );
    } else if (previousSection.current === "about") {
      // When leaving About, just kill animations and let elements stay visible
      // Don't animate them out or reset transforms
      if (animationRef.current) {
        animationRef.current.kill();
      }
      // Ensure elements stay visible with no transforms
      const elements = [imageRef.current, contentRef.current, ...cards].filter(Boolean);
      gsap.set(elements, {
        opacity: 1,
        y: 0,
        scale: 1,
        clearProps: "transform,opacity",
      });
    }

    previousSection.current = currentSection;

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, [currentSection, isMobile]);

  const aboutCards = [
    {
      icon: <User className="w-6 h-6 text-purple-400" />,
      title: "Personal",
      description:
        "Passionate developer with a creative eye for beautiful, functional designs.",
    },
    {
      icon: <Briefcase className="w-6 h-6 text-purple-400" />,
      title: "Professional",
      description:
        "Specialized in building intuitive user experiences using modern technologies.",
    },
    {
      icon: <GraduationCap className="w-6 h-6 text-purple-400" />,
      title: "Education",
      description:
        "Computer Science graduate with a strong foundation in design and development.",
    },
    {
      icon: <Heart className="w-6 h-6 text-purple-400" />,
      title: "Passion",
      description:
        "I love crafting digital experiences that feel smooth, magical, and meaningful.",
    },
  ];

  return (
    <section
      ref={aboutRef}
      className="min-h-screen flex items-center py-20 snap-start relative overflow-hidden"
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
                <div className="relative rounded-3xl">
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

                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-purple-400 rounded-tl-lg" />
                <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-purple-400 rounded-tr-lg" />
                <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-purple-400 rounded-bl-lg" />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-purple-400 rounded-br-lg" />

                <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>

                <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-purple-900/10 to-transparent pointer-events-none" />
              </div>
            </BorderGlow>
          </div>

          {/* CONTENT WITH PURPLE GLASS EFFECTS */}
          <div ref={contentRef} className="space-y-2">
            <div>
              <h2 className="text-5xl font-serif text-white mb-3 mt-4 relative inline-block">
                About Me
                <div className="absolute -bottom-2 left-0 w-full h-0.5 bg-gradient-to-r from-purple-400 to-purple-600 rounded-full" />
              </h2>
              <div className="h-1 w-16 bg-gradient-to-r from-purple-400 to-purple-600 rounded-full mt-2" />
            </div>

            <p className={`text-gray-200 drop-shadow-sm text-lg leading-relaxed ${isMobile ? 'bg-black/40' : 'bg-black/20 backdrop-blur-sm'} p-4 rounded-lg border border-white/5`}>
              I'm a creative developer who believes technology should feel as
              beautiful as it functions. I combine technical skills with visual
              creativity to build immersive digital experiences.
            </p>

            <div
              ref={cardsRef}
              className="grid sm:grid-cols-2 gap-4"
            >
              {aboutCards.map((card, index) => (
                <div
                  key={index}
                  className={`group ${isMobile ? 'bg-white/10' : 'bg-white/5 backdrop-blur-md'} border border-white/10 rounded-xl p-6 transition-all duration-300 hover:translate-y-[-5px] hover:shadow-[0_20px_40px_-15px_rgba(128,0,255,0.3)] hover:border-purple-500/30 overflow-hidden cursor-pointer relative`}
                >
                  <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  <div className="mb-3 transition-transform duration-300 group-hover:scale-110">
                    {card.icon}
                  </div>
                  <h3 className="text-white font-semibold mb-2 transition-colors duration-300">
                    {card.title}
                  </h3>
                  <p className="text-gray-300 drop-shadow-sm text-sm">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <a
                href={SubaResume}
                download
                className="group relative bg-gradient-to-r from-purple-500 to-purple-700 text-white px-8 py-3 rounded-full font-medium text-center transition-all duration-300 hover:scale-105 overflow-hidden"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Download Resume
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-purple-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-700 skew-x-12" />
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
                    element.scrollIntoView({ behavior: 'auto' });
                  }
                }}
                className={`group relative ${isMobile ? 'bg-white/10' : 'bg-white/5 backdrop-blur-md'} border border-white/20 text-white px-8 py-3 rounded-full font-medium text-center transition-all duration-300 hover:bg-white/10 hover:border-purple-400/50 overflow-hidden`}
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <Zap className="w-4 h-4" />
                  Work With Me
                </span>
                <div className="absolute inset-0 bg-purple-400/5 -translate-x-full group-hover:translate-x-full transition-transform duration-700 skew-x-12" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;