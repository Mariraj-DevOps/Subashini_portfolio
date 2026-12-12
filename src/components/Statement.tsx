import React, { useRef } from 'react';
import { useBlurReveal } from '../hooks/useBlurReveal';

/** A light, paper-coloured band with the one sentence she stands by. */
const Statement: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useBlurReveal(() => [ref.current]);

  return (
    <div className="ivory-band relative z-10 py-20 md:py-28">
      <div ref={ref} className="max-w-4xl mx-auto px-6 sm:px-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[#9a7444]">What I believe</p>

        <blockquote className="relative mt-16">
          <span aria-hidden="true" className="absolute -top-20 left-1/2 -translate-x-1/2 font-['Cormorant_Garamond'] text-[7rem] leading-none text-[#cba97c]/35 select-none">
            &ldquo;
          </span>
          <p className="relative font-['Cormorant_Garamond'] italic text-3xl sm:text-4xl md:text-5xl leading-[1.2] text-[#1d2622]">
            A room should feel effortless to the people in it. The engineering is there so nobody has to think about it.
          </p>
        </blockquote>

        <div className="gold-rule mx-auto mt-10 max-w-xs" aria-hidden="true"><i /></div>

        <p className="mt-6 font-['Dancing_Script'] text-3xl text-[#303c37]">Gnana Subashini R</p>
        <p className="mt-1 text-xs uppercase tracking-[0.28em] text-[#6b6a5e]">Founder &amp; CEO, Candrix</p>
      </div>
    </div>
  );
};

export default Statement;
