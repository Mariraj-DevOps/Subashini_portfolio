import React, { useEffect, useRef, useState } from 'react';
import {
  Speaker, Presentation, Users, Video, AudioLines, Network,
  Box, Layers, Activity, Gauge, Wrench, HardHat,
  Code2, Globe, Smartphone, Database, PenTool, Palette,
  Server, Cable, Cloud, Wifi, Lightbulb, LifeBuoy,
  type LucideIcon,
} from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import RevealHeading from './RevealHeading';
import { getLenis } from '../utils/smoothScroll';
import { useBlurReveal } from '../hooks/useBlurReveal';

/**
 * Services as four tall panels side by side. The open one is wide and lists its services; the
 * others stay narrow with their number and name standing on their side. They take turns on their
 * own while the section is on screen, until the visitor points at or taps one.
 * On wide screens the panels stay pinned while the page scrolls, and each step of the scroll
 * opens the next panel; after the last one the page carries on.
 * On phones the panels stack, and the open one unfolds under its name.
 */

interface Practice {
  title: string;
  short: string; // the name on a closed panel
  note: string;
  accent: string; // r, g, b
  icon: LucideIcon;
  services: [LucideIcon, string][];
}

const practices: Practice[] = [
  {
    title: 'Smart spaces and AV',
    short: 'Smart spaces & AV',
    note: 'Rooms that work the same in person and on a hybrid call.',
    accent: '244, 166, 198', // blush
    icon: Presentation,
    services: [
      [Speaker, 'AV integration'],
      [Presentation, 'Smart boardrooms'],
      [Users, 'Conference halls'],
      [Video, 'Video conferencing'],
      [AudioLines, 'DSP tuning & acoustics'],
      [Network, 'AV over IP'],
    ],
  },
  {
    title: 'Digital twins and smart buildings',
    short: 'Digital twins',
    note: 'A live 3D model of a building, connected to its sensors.',
    accent: '232, 201, 142', // star gold
    icon: Box,
    services: [
      [Box, 'Digital twins'],
      [Layers, '3D visualisation & BIM'],
      [Activity, 'IoT monitoring'],
      [Gauge, 'Energy & space analytics'],
      [Wrench, 'Asset maintenance'],
      [HardHat, 'Construction progress in 3D'],
    ],
  },
  {
    title: 'Software and products',
    short: 'Software',
    note: 'Platforms built around how a team actually works.',
    accent: '201, 184, 240', // lavender
    icon: Code2,
    services: [
      [Code2, 'Custom software'],
      [Globe, 'Websites'],
      [Smartphone, 'Mobile apps'],
      [Database, 'ERP systems'],
      [PenTool, 'UI/UX design'],
      [Palette, 'Brand identity'],
    ],
  },
  {
    title: 'Infrastructure and consulting',
    short: 'Infrastructure',
    note: 'The networks and cloud underneath everything.',
    accent: '237, 231, 244', // mist
    icon: Server,
    services: [
      [Network, 'Network infrastructure'],
      [Cable, 'IT integration'],
      [Cloud, 'Cloud & DevOps'],
      [Wifi, 'Cabling & Wi-Fi'],
      [Lightbulb, 'Technical consulting'],
      [LifeBuoy, 'Maintenance & support'],
    ],
  },
];

const TURN = 6500; // ms each panel stays open while they take turns
const num = (i: number) => String(i + 1).padStart(2, '0');
const panelBg = (p: Practice, open: boolean) =>
  `radial-gradient(120% 70% at 100% 0%, rgba(${p.accent}, ${open ? 0.16 : 0.07}), transparent 60%), linear-gradient(180deg, rgba(26,17,40,0.88), rgba(12,7,23,0.92))`;

const ServiceList: React.FC<{ p: Practice; open: boolean }> = ({ p, open }) => (
  <ul className="grid sm:grid-cols-2 gap-x-6">
    {p.services.map(([Icon, label], k) => (
      <li
        key={label}
        className="svc-row flex items-center gap-3 py-3 border-b border-white/[0.07] text-[15px] text-mist"
        style={{ transitionDelay: open ? `${220 + k * 55}ms` : '0ms' }}
      >
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{ background: `rgba(${p.accent}, 0.12)`, color: `rgb(${p.accent})` }}
        >
          <Icon size={15} strokeWidth={1.8} />
        </span>
        {label}
      </li>
    ))}
  </ul>
);

const Skills: React.FC<{ currentSection: string; setCurrentSection?: (section: string) => void; locomotiveScroll?: any }> = () => {
  const titleRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [scrollDriven, setScrollDriven] = useState(false);
  const [open, setOpen] = useState(0);
  const [auto, setAuto] = useState(true); // taking turns, until the visitor chooses
  const [inView, setInView] = useState(false);

  useBlurReveal(() => [titleRef.current, panelsRef.current]);

  // take turns only while the panels are on screen
  useEffect(() => {
    const el = panelsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // phones: only when tapped (an opening card would move the page while someone reads)
  const wide = typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches;
  const turning = auto && inView && !reduced && wide && !scrollDriven;

  // wide screens: pin the panels; scrolling moves through them one by one
  useEffect(() => {
    const el = pinRef.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const steps = practices.length - 1;
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'center center',
        end: () => `+=${steps * Math.round(window.innerHeight * 0.25)}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 1, // measured before the sections below it, which it pushes down
        onUpdate: (self) => setOpen(Math.min(steps, Math.round(self.progress * steps))),
      });
      stRef.current = st;
      setScrollDriven(true);
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      return () => {
        st.kill();
        stRef.current = null;
        setScrollDriven(false);
      };
    });
    return () => mm.revert();
  }, []);
  useEffect(() => {
    if (!turning) return;
    const t = setTimeout(() => setOpen((o) => (o + 1) % practices.length), TURN);
    return () => clearTimeout(t);
  }, [turning, open]);

  const choose = (i: number) => {
    setAuto(false);
    const st = stRef.current;
    if (st) {
      // scroll to where that panel opens, so the page and the panels stay in step
      const y = st.start + ((st.end - st.start) * i) / (practices.length - 1);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { duration: 0.8 });
      else window.scrollTo({ top: y });
      return;
    }
    setOpen(i);
  };

  return (
    <div className="md:min-h-screen py-24 md:py-28 relative">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
        <div ref={titleRef} className="max-w-xl mb-12 md:mb-16">
          <p className="eyebrow mb-4">II · Services</p>
          <RevealHeading text="Our *services*" className="font-serif text-4xl sm:text-5xl md:text-6xl text-mist leading-[1.08]" />
          <div className="crest mt-5" aria-hidden="true"><img src="/brand/candrix-icon-reversed.svg" alt="" /></div>
          <p className="mt-5 text-haze text-base md:text-lg leading-relaxed">
            What Candrix delivers, across four practices. As founder I lead the strategy, the client relationships and the delivery of each one.
          </p>
        </div>

        <div ref={pinRef}>
        <div ref={panelsRef}>
          {/* wide screens: panels side by side */}
          <div className="hidden md:flex gap-3 h-[500px]">
            {practices.map((p, i) => {
              const isOpen = open === i;
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isOpen}
                  aria-label={p.title}
                  onMouseEnter={() => { if (!scrollDriven) choose(i); }}
                  onFocus={() => { if (!scrollDriven) choose(i); }}
                  onClick={() => choose(i)}
                  className={`svc-panel relative min-w-0 overflow-hidden rounded-[28px] border cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blush/60 ${isOpen ? 'is-open' : ''}`}
                  style={{
                    flexGrow: isOpen ? 5 : 1,
                    borderColor: isOpen ? `rgba(${p.accent}, 0.32)` : 'rgba(255,255,255,0.08)',
                    background: panelBg(p, isOpen),
                  }}
                >
                  {/* the big number in the corner */}
                  <span
                    className="svc-num pointer-events-none absolute -right-2 -bottom-10 font-serif leading-none select-none"
                    style={{ color: `rgba(${p.accent}, ${isOpen ? 0.09 : 0.06})` }}
                    aria-hidden="true"
                  >
                    {num(i)}
                  </span>

                  {/* closed: icon on top, the name standing on its side, number below */}
                  <div className="svc-closed absolute inset-0 flex flex-col items-center justify-between py-7">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10" style={{ color: `rgb(${p.accent})` }}>
                      <Icon size={17} strokeWidth={1.7} />
                    </span>
                    <span className="svc-side font-serif text-2xl text-mist whitespace-nowrap">{p.short}</span>
                    <span className="text-xs tracking-[0.25em]" style={{ color: `rgb(${p.accent})` }}>{num(i)}</span>
                  </div>

                  {/* open: the whole practice */}
                  <div className="svc-open absolute inset-0 flex flex-col p-9 lg:p-10">
                    <div className="flex items-center gap-4">
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-2xl"
                        style={{ background: `rgba(${p.accent}, 0.14)`, color: `rgb(${p.accent})` }}
                      >
                        <Icon size={22} strokeWidth={1.6} />
                      </span>
                      <span className="text-xs tracking-[0.25em] text-haze">{num(i)} / {num(practices.length - 1)}</span>
                    </div>
                    <h3 className="mt-6 font-serif text-3xl lg:text-4xl text-mist leading-tight">{p.title}</h3>
                    <p className="mt-2 text-haze">{p.note}</p>
                    <div className="mt-auto">
                      <ServiceList p={p} open={isOpen} />
                    </div>
                    {/* how long until the next one opens on its own */}
                    {turning && isOpen && (
                      <span className="absolute left-9 right-9 bottom-4 h-px bg-white/10 overflow-hidden" aria-hidden="true">
                        <span key={open} className="svc-timer block h-full" style={{ background: `rgb(${p.accent})`, animationDuration: `${TURN}ms` }} />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* phones: stacked, the open one unfolds */}
          <div className="md:hidden space-y-3">
            {practices.map((p, i) => {
              const isOpen = open === i;
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="relative overflow-hidden rounded-3xl border transition-colors duration-500"
                  style={{
                    borderColor: isOpen ? `rgba(${p.accent}, 0.32)` : 'rgba(255,255,255,0.08)',
                    background: panelBg(p, isOpen),
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => choose(i)}
                    className="flex w-full items-center gap-4 p-5 text-left"
                  >
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                      style={{ background: `rgba(${p.accent}, 0.14)`, color: `rgb(${p.accent})` }}
                    >
                      <Icon size={19} strokeWidth={1.6} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] tracking-[0.25em]" style={{ color: `rgb(${p.accent})` }}>{num(i)}</span>
                      <span className="block font-serif text-xl text-mist leading-snug">{p.title}</span>
                    </span>
                  </button>
                  <div className={`svc-fold ${isOpen ? 'is-open' : ''}`}>
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5">
                        <p className="text-haze text-sm mb-2">{p.note}</p>
                        <ServiceList p={p} open={isOpen} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </div>

        <p className="mt-16 md:mt-20 max-w-3xl text-sm text-haze leading-relaxed border-t border-white/10 pt-6">
          <span className="text-star">Hands-on with </span>
          React, Node.js, PostgreSQL, Python, Power BI and Tableau. I still write code and read the data on our own projects.
        </p>
      </div>
    </div>
  );
};

export default Skills;
