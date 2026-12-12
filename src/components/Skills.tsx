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
    title: 'Smart spaces and AV',
    note: 'Rooms that work the same in person and on a hybrid call',
    skills: ['AV integration', 'Smart boardrooms', 'Conference halls', 'Video conferencing', 'DSP tuning & acoustics', 'AV over IP'],
  },
  {
    title: 'Digital twins and smart buildings',
    note: 'A live 3D model of a building, connected to its sensors',
    skills: ['Digital twins', '3D visualisation & BIM', 'IoT monitoring', 'Energy & space analytics', 'Asset maintenance', 'Construction progress in 3D'],
  },
  {
    title: 'Software and products',
    note: 'Platforms built around how a team actually works',
    skills: ['Custom software', 'Websites', 'Mobile apps', 'ERP systems', 'UI/UX design', 'Brand identity'],
  },
  {
    title: 'Infrastructure and consulting',
    note: 'The networks and cloud underneath everything',
    skills: ['Network infrastructure', 'IT integration', 'Cloud & DevOps', 'Cabling & Wi-Fi', 'Technical consulting', 'Maintenance & support'],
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
          <RevealHeading text="Services" className="font-serif text-4xl sm:text-5xl md:text-6xl text-mist leading-[1.08]" />
          <p className="mt-5 text-haze text-base md:text-lg leading-relaxed">
            What Candrix delivers, across four practices. As founder I lead the strategy, the client relationships and the delivery of each one.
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

        <p className="mt-20 md:mt-24 max-w-3xl text-sm text-haze leading-relaxed border-t border-white/10 pt-6">
          <span className="text-star">Hands-on with </span>
          React, Node.js, PostgreSQL, Python, Power BI and Tableau. I still write code and read the data on our own projects.
        </p>
      </div>
    </div>
  );
};

export default Skills;
