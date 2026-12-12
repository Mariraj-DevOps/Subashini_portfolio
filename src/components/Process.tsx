import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Flag } from 'lucide-react';
import { useBlurReveal } from '../hooks/useBlurReveal';

/**
 * How I lead your project, drawn as a road map: a winding road from "Start" down to the finish
 * flag, with a map pin at each of the six stops and the stop's card beside it (alternating sides
 * on wide screens, all on the right of the road on phones). The road fills in pink as the page
 * scrolls, and each pin lights up as it is passed.
 * The steps are the CEO's side of a project (strategy, technical design, ethics, accountability),
 * not the company's site process.
 */
const steps = [
  {
    title: 'The business case first',
    text: 'Before any equipment or code, I agree with you what the project must achieve for your organisation: the goal, the budget, the timeline and how we will know it worked.',
  },
  {
    title: 'A strategy, not a shopping list',
    text: "I plan the whole picture: what to do now, what can wait and how it grows with you, so today's spend is not wasted when you expand tomorrow.",
  },
  {
    title: 'I own the technical design',
    text: 'AV, acoustics, networks, cloud and software: I work through every layer of the design with our engineers, so the parts fit together before anything is built.',
  },
  {
    title: 'Honest scope and pricing',
    text: 'I only recommend what you need, quote it line by line with nothing hidden, and tell you plainly if something will not serve your goal.',
  },
  {
    title: 'One person accountable',
    text: 'Cost, schedule and quality are my responsibility from the first meeting to handover. You always know who to call and where things stand.',
  },
  {
    title: 'Signed off by me, then supported',
    text: 'I check the finished work against the plan before it is handed over, then stay on as your partner for support and the next phase.',
  },
];

type Pt = { x: number; y: number };

// a road through the points: each stretch bends out to one side, the next to the other
const roadPath = (pts: Pt[], swing: number) => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dy = b.y - a.y;
    // short stretches bend less, so the road never loops back on itself
    const s = (i % 2 ? 1 : -1) * swing * Math.min(1, Math.abs(dy) / 260);
    d += ` C ${a.x + s} ${a.y + dy * 0.45}, ${b.x + s} ${b.y - dy * 0.45}, ${b.x} ${b.y}`;
  }
  return d;
};

const Process: React.FC = () => {
  const headRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const progRef = useRef<SVGPathElement>(null);
  const [road, setRoad] = useState({ d: '', w: 0, h: 0 });

  useBlurReveal(() => [headRef.current, ...(mapRef.current ? Array.from(mapRef.current.querySelectorAll('.rm-card, .rm-end')) : [])]);

  // where the road goes: from the start marker, through the tip of every pin, to the flag
  useLayoutEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const box = map.getBoundingClientRect();
      const at = (el: Element, fy: number) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height * fy - box.top };
      };
      const start = map.querySelector('.rm-start');
      const end = map.querySelector('.rm-end');
      const pins = Array.from(map.querySelectorAll('.rm-pin'));
      if (!start || !end || !pins.length) return;
      const pts = [at(start, 1), ...pins.map((p) => at(p, 1)), at(end, 0)];
      const wide = box.width >= 768;
      setRoad({ d: roadPath(pts, wide ? 120 : 16), w: box.width, h: box.height });
    };
    measure();
    const ro = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(measure);
    });
    ro.observe(map);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // the road fills in as the page scrolls, and each pin lights up once the fill reaches it
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = map.getBoundingClientRect();
      const line = window.innerHeight * 0.62;
      const p = reduced ? 1 : Math.min(1, Math.max(0, (line - r.top) / r.height));
      if (progRef.current) progRef.current.style.strokeDashoffset = String(1 - p);
      map.querySelectorAll<HTMLElement>('.rm-pin, .rm-end').forEach((el) => {
        el.classList.toggle('is-lit', reduced || el.getBoundingClientRect().top < line);
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [road.d]);

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 pb-24 md:pb-32 relative z-10">
      {/* heading row: title on the left, the intro beside it on wide screens */}
      <div ref={headRef} className="grid gap-6 md:grid-cols-2 md:items-end md:gap-16 mb-12 md:mb-16">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-star">Strategy, engineering and trust</p>
          <h3 className="mt-3 font-serif text-4xl md:text-5xl text-mist leading-[1.1]">How I lead your project</h3>
        </div>
        <p className="text-haze leading-relaxed md:text-lg">
          As founder and CEO I look after the whole of it: the business reasons behind it, the technical design across every layer, and the promises we keep along the way.
        </p>
      </div>

      <div ref={mapRef} className="roadmap relative">
        {/* the road */}
        {road.d && (
          <svg className="absolute inset-0 pointer-events-none overflow-visible" width={road.w} height={road.h} viewBox={`0 0 ${road.w} ${road.h}`} aria-hidden="true">
            <path d={road.d} className="rm-road" />
            <path d={road.d} className="rm-lane" />
            <path ref={progRef} d={road.d} pathLength={1} className="rm-fill" />
          </svg>
        )}

        {/* start */}
        <div className="relative flex md:justify-center">
          <span className="rm-start relative inline-flex items-center gap-2 rounded-full border border-star/40 bg-night px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-star">
            <span className="h-1.5 w-1.5 rounded-full bg-star" />
            Start: the first call
          </span>
        </div>

        <ol className="relative mt-10 md:mt-6">
          {steps.map((s, i) => {
            const left = i % 2 === 0;
            return (
              <li key={s.title} className={`rm-stop relative grid md:grid-cols-2 md:gap-x-[220px] pl-16 md:pl-0 py-6 md:py-8 ${left ? 'is-left' : 'is-right'}`}>
                {/* the map pin; its tip is where the road passes */}
                <span className="rm-pin" aria-hidden="true">
                  <span className="rm-pin-head">
                    <span>{String(i + 1).padStart(2, '0')}</span>
                  </span>
                </span>
                <div className={`rm-card rounded-2xl border border-white/10 p-6 md:p-7 ${left ? 'md:col-start-1' : 'md:col-start-2'}`}>
                  <p className="text-[11px] uppercase tracking-[0.25em] text-star">Stop {String(i + 1).padStart(2, '0')}</p>
                  <h4 className="mt-2 font-serif text-2xl text-mist">{s.title}</h4>
                  <p className="mt-3 text-haze leading-relaxed">{s.text}</p>
                </div>
              </li>
            );
          })}
        </ol>

        {/* the finish */}
        <div className="relative mt-6 flex md:justify-center pl-0">
          <span className="rm-end relative inline-flex items-center gap-2 rounded-full border border-blush/40 bg-night px-5 py-2 text-sm text-blush">
            <Flag className="h-4 w-4" strokeWidth={1.8} />
            Live, handed over and supported
          </span>
        </div>
      </div>
    </div>
  );
};

export default Process;
