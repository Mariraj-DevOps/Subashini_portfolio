import React, { useLayoutEffect, useRef, useState } from 'react';
import RevealHeading from './RevealHeading';
import { useBlurReveal } from '../hooks/useBlurReveal';

/**
 * Skills as constellations: every skill is a star, joined to its nearest neighbour by a fine line.
 * The labels stay ordinary, readable text that wraps with the screen; the lines are measured from
 * where the stars actually land, so the drawing fits any width.
 */

interface Group {
  title: string;
  note: string;
  skills: string[];
}

const groups: Group[] = [
  {
    title: 'AI and data',
    note: 'Cleaning, modelling and visualising data',
    skills: ['Python', 'NumPy', 'Pandas', 'Matplotlib', 'Power BI', 'Tableau', 'Data Virtualization', 'Data Processing & Modeling'],
  },
  {
    title: 'Web development',
    note: 'Interfaces and the APIs behind them',
    skills: ['HTML', 'CSS', 'JavaScript', 'React.js', 'REST API', 'Python'],
  },
  {
    title: 'Databases',
    note: 'Relational and document stores',
    skills: ['MySQL', 'PostgreSQL', 'MongoDB'],
  },
  {
    title: 'Everyday tools',
    note: 'What I work in every day',
    skills: ['VS Code', 'Git & GitHub', 'Google Colab', 'Advanced MS Excel', 'MS Office'],
  },
];

// a gentle up-and-down so the stars do not sit on ruler-straight lines
const LIFT = [0, -7, 5, -3, 8, -6, 3, -8, 6];

type Pt = { x: number; y: number };

const Constellation: React.FC<{ skills: string[] }> = ({ skills }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [pts, setPts] = useState<Pt[]>([]);
  const [hot, setHot] = useState(-1);

  // where each star sits, measured after layout (and again whenever the width changes)
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const box = wrap.getBoundingClientRect();
      const stars = Array.from(wrap.querySelectorAll<HTMLElement>('[data-star]'));
      setPts(
        stars.map((s) => {
          const r = s.getBoundingClientRect();
          return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
        })
      );
    };
    measure();
    const ro = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(measure);
    });
    ro.observe(wrap);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [skills]);

  // each star joins the nearest star placed before it: a small tree, no long lines across the group
  const links: [number, number][] = [];
  for (let i = 1; i < pts.length; i++) {
    let best = 0;
    let bestD = Infinity;
    for (let j = 0; j < i; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    }
    links.push([best, i]);
  }

  return (
    <div ref={wrapRef} className="constellation relative">
      <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible" aria-hidden="true">
        {links.map(([a, b], k) => {
          const lit = hot === a || hot === b;
          return (
            <line
              key={`${a}-${b}`}
              x1={pts[a].x}
              y1={pts[a].y}
              x2={pts[b].x}
              y2={pts[b].y}
              pathLength={1}
              className={`constellation-line ${lit ? 'is-lit' : ''}`}
              style={{ transitionDelay: `${150 + k * 90}ms` }}
            />
          );
        })}
      </svg>
      <ul className="relative flex flex-wrap gap-x-8 gap-y-6 sm:gap-x-10">
        {skills.map((skill, i) => (
          <li
            key={skill}
            tabIndex={0}
            className={`constellation-star group/star flex items-center gap-2.5 outline-none ${hot === i ? 'is-hot' : ''}`}
            style={{ transform: `translateY(${LIFT[i % LIFT.length]}px)`, '--i': i } as React.CSSProperties}
            onMouseEnter={() => setHot(i)}
            onMouseLeave={() => setHot(-1)}
            onFocus={() => setHot(i)}
            onBlur={() => setHot(-1)}
          >
            <span data-star className="star-dot" aria-hidden="true" />
            <span className="relative text-[15px] text-mist/85 [text-shadow:0_0_4px_#0C0717,0_0_10px_#0C0717,0_0_2px_#0C0717] transition-colors duration-300 group-hover/star:text-white group-focus/star:text-white">
              {skill}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Skills: React.FC<{ currentSection: string; setCurrentSection?: (section: string) => void; locomotiveScroll?: any }> = () => {
  const titleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // blur in as each part arrives; the first time a group arrives, its lines draw themselves
  useBlurReveal(
    () => [titleRef.current, ...(gridRef.current ? Array.from(gridRef.current.children) : [])],
    (el) => el.querySelector('.constellation')?.classList.add('is-drawn')
  );

  return (
    <div className="md:min-h-screen py-24 md:py-28 relative">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
        <div ref={titleRef} className="max-w-xl mb-16 md:mb-20">
          <RevealHeading text="Skills" className="font-serif text-4xl sm:text-5xl md:text-6xl text-mist leading-[1.08]" />
          <p className="mt-5 text-haze text-base md:text-lg leading-relaxed">
            The languages, libraries and tools I use to turn data into insight and ideas into working software.
          </p>
        </div>

        <div ref={gridRef} className="grid md:grid-cols-2 gap-x-16 lg:gap-x-24 gap-y-16 md:gap-y-20">
          {groups.map((g) => (
            <section key={g.title} aria-label={g.title}>
              <h3 className="font-serif text-2xl md:text-[28px] text-mist">{g.title}</h3>
              <p className="mt-1.5 mb-8 text-sm text-haze">{g.note}</p>
              <Constellation skills={g.skills} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Skills;
