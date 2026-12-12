import React, { useRef } from 'react';
import { useBlurReveal } from '../hooks/useBlurReveal';

/**
 * How I work with you: five steps from the first call to after handover, written from my side
 * (the client relationship), not the company's technical process.
 */
const steps = [
  {
    title: 'I listen first',
    text: 'Before any drawing or quote, I want to know how your team meets, works and what slows it down today.',
  },
  {
    title: 'A plan you can read',
    text: 'What you get, what it costs and when, in plain words, so you can decide without a dictionary.',
  },
  {
    title: 'One person to call',
    text: 'From the first call to handover you deal with me, not a chain of people passing your message along.',
  },
  {
    title: 'You see the progress',
    text: 'Regular updates with photos from site, so you never have to ask where things stand.',
  },
  {
    title: 'I come back after',
    text: 'Once your team has used it for a while, I check in to see what works and what we can make easier.',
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
            <p className="text-xs uppercase tracking-[0.25em] text-star">From first call to handover</p>
            <h3 className="mt-3 font-serif text-4xl md:text-5xl text-mist leading-[1.1]">How I work with you</h3>
            <p className="mt-5 text-haze leading-relaxed max-w-sm">
              The part of a Candrix project I look after myself: you, your team and keeping every promise we make.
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
