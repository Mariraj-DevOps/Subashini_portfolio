import React, { useRef } from 'react';
import { useBlurReveal } from '../hooks/useBlurReveal';

/**
 * How I lead your project: six steps from the business case to support after handover, from the
 * CEO's side (strategy, technical design, ethics, accountability), not the company's site process.
 */
const steps = [
  {
    title: 'The business case first',
    text: 'Before any equipment or code, I agree with you what the project must achieve for your organisation: the goal, the budget, the timeline and how we will know it worked.',
  },
  {
    title: 'A strategy, not a shopping list',
    text: 'I plan the whole picture: what to do now, what can wait and how it grows with you, so today\'s spend is not wasted when you expand tomorrow.',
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

const Process: React.FC = () => {
  const headRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  useBlurReveal(() => [headRef.current, ...(listRef.current ? Array.from(listRef.current.children) : [])]);

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 pb-24 md:pb-32 relative z-10">
      <div className="grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <div>
          <div ref={headRef}>
            <p className="text-xs uppercase tracking-[0.25em] text-star">Strategy, engineering and trust</p>
            <h3 className="mt-3 font-serif text-4xl md:text-5xl text-mist leading-[1.1]">How I lead your project</h3>
            <p className="mt-5 text-haze leading-relaxed max-w-sm">
              As founder and CEO I look after the whole of it: the business reasons behind it, the technical design across every layer, and the promises we keep along the way.
            </p>
          </div>
        </div>

        <ol ref={listRef}>
          {steps.map((s, i) => (
            <li key={s.title} className="group grid grid-cols-[4.5rem_1fr] sm:grid-cols-[6rem_1fr] gap-4 border-t border-white/10 py-8 last:border-b">
              <span className="process-num font-serif text-5xl sm:text-6xl leading-none">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h4 className="font-serif text-2xl text-mist transition-colors duration-300 group-hover:text-blush">{s.title}</h4>
                <p className="mt-2 text-haze leading-relaxed">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default Process;
