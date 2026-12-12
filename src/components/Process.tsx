import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useBlurReveal } from '../hooks/useBlurReveal';

/**
 * How I lead your project, as an astrolabe: the six steps sit as stars on the ring of a dial.
 * The chosen one turns to the top, under a fixed gold pointer, and its words show beside the dial.
 * The dial moves on by itself while it is on screen, until the visitor picks a step.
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

const N = steps.length;
const STEP_DEG = 360 / N;
const TURN = 6000; // ms on each step while the dial moves by itself
const num = (i: number) => String(i + 1).padStart(2, '0');

// tick marks round the edge of the dial: a long one every 30°, short ones every 5°
const TICKS = Array.from({ length: 72 }, (_, k) => {
  const a = (k * 5 * Math.PI) / 180;
  const long = k % 6 === 0;
  const r1 = 190;
  const r0 = long ? 176 : 183;
  return { x1: 200 + r0 * Math.sin(a), y1: 200 - r0 * Math.cos(a), x2: 200 + r1 * Math.sin(a), y2: 200 - r1 * Math.cos(a), long };
});

const Process: React.FC = () => {
  const headRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [rot, setRot] = useState(0); // the dial's turn in degrees (it keeps counting, so it never spins the long way round)
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);

  useBlurReveal(() => [headRef.current, bodyRef.current]);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // turn the dial so step i is at the top, the short way round
  const go = (i: number) => {
    const next = ((i % N) + N) % N;
    let delta = (next - active) % N;
    if (delta > N / 2) delta -= N;
    if (delta < -N / 2) delta += N;
    setRot((r) => r - delta * STEP_DEG);
    setActive(next);
  };
  const choose = (i: number) => {
    setAuto(false);
    go(i);
  };

  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const turning = auto && inView && !reduced;
  useEffect(() => {
    if (!turning) return;
    const t = setTimeout(() => go(active + 1), TURN);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turning, active]);

  const s = steps[active];

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 pb-24 md:pb-32 relative z-10">
      {/* heading row: title on the left, the intro beside it on wide screens */}
      <div ref={headRef} className="grid gap-6 md:grid-cols-2 md:items-end md:gap-16 mb-12 md:mb-16">
        <div>
          <p className="eyebrow">Strategy, engineering and trust</p>
          <h3 className="mt-4 font-serif text-4xl md:text-5xl text-mist leading-[1.1]">How I <span className="accent-serif">lead</span> your project</h3>
          <div className="crest mt-5" aria-hidden="true"><img src="/brand/candrix-icon-reversed.svg" alt="" /></div>
        </div>
        <p className="text-haze leading-relaxed md:text-lg">
          As founder and CEO I look after the whole of it: the business reasons behind it, the technical design across every layer, and the promises we keep along the way.
        </p>
      </div>

      <div ref={bodyRef} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        {/* the dial */}
        <div className="astro relative mx-auto aspect-square w-full max-w-[300px] sm:max-w-[420px] lg:max-w-[500px]">
          {/* the outer ring with its ticks turns slowly all the time */}
          <svg viewBox="0 0 400 400" className="astro-ticks absolute inset-0 h-full w-full" aria-hidden="true">
            <circle cx="200" cy="200" r="190" className="astro-ring" />
            {TICKS.map((t, k) => (
              <line key={k} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} className={t.long ? 'astro-tick-long' : 'astro-tick'} />
            ))}
          </svg>
          {/* still rings inside */}
          <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <circle cx="200" cy="200" r="150" className="astro-ring astro-ring-dash" />
            <circle cx="200" cy="200" r="96" className="astro-ring" />
            <circle cx="200" cy="200" r="58" className="astro-ring astro-ring-soft" />
            {/* the fixed pointer from the centre up to the top star */}
            <line x1="200" y1="142" x2="200" y2="72" className="astro-needle" />
            <path d="M200 60 l4 8 -4 4 -4 -4 z" className="astro-needle-tip" />
          </svg>

          {/* the six stars on the turning ring */}
          <div className="astro-wheel absolute inset-0" style={{ transform: `rotate(${rot}deg)` }}>
            {steps.map((st, i) => {
              const a = (i * STEP_DEG * Math.PI) / 180;
              const x = 50 + 37.5 * Math.sin(a);
              const y = 50 - 37.5 * Math.cos(a);
              const on = i === active;
              return (
                <button
                  key={st.title}
                  type="button"
                  onClick={() => choose(i)}
                  aria-label={`Step ${i + 1}: ${st.title}`}
                  aria-pressed={on}
                  className={`astro-star absolute ${on ? 'is-on' : ''}`}
                  style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) rotate(${-rot}deg)` }}
                >
                  <span>{num(i)}</span>
                </button>
              );
            })}
          </div>

          {/* the centre: the chosen step's number */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span key={active} className="astro-num font-serif text-5xl sm:text-6xl text-mist leading-none">{num(active)}</span>
            <span className="mt-1 text-[10px] uppercase tracking-[0.3em] text-haze">of {num(N - 1)}</span>
          </div>
        </div>

        {/* the chosen step */}
        <div>
          <div key={active} className="astro-text min-h-[230px] sm:min-h-[210px]">
            <p className="text-xs uppercase tracking-[0.25em] text-star">Step {num(active)}</p>
            <h4 className="mt-3 font-serif text-3xl md:text-4xl text-mist leading-tight">{s.title}</h4>
            <p className="mt-4 text-haze leading-relaxed md:text-lg">{s.text}</p>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => choose(active - 1)}
              aria-label="Previous step"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-mist transition-colors hover:border-blush/60 hover:text-blush"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => choose(active + 1)}
              aria-label="Next step"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-mist transition-colors hover:border-blush/60 hover:text-blush"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            {/* how long until it moves on by itself */}
            <span className="ml-2 h-px flex-1 bg-white/10 overflow-hidden" aria-hidden="true">
              {turning && <span key={active} className="svc-timer block h-full bg-star/70" style={{ animationDuration: `${TURN}ms` }} />}
            </span>
          </div>

          {/* all six at a glance */}
          <ol className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 border-t border-white/10 pt-5">
            {steps.map((st, i) => (
              <li key={st.title}>
                <button
                  type="button"
                  onClick={() => choose(i)}
                  className={`flex w-full items-baseline gap-3 py-1.5 text-left text-sm transition-colors ${i === active ? 'text-blush' : 'text-haze hover:text-mist'}`}
                >
                  <span className="font-serif text-xs opacity-70">{num(i)}</span>
                  {st.title}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};

export default Process;
