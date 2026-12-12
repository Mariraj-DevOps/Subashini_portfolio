import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface SplashScreenProps {
  /** the doors are about to open: mount the page behind them */
  onReveal: () => void;
  /** the doors are fully open: remove this layer */
  onComplete: () => void;
}

const NAME = 'Subashini';
const NAME_FONT = "'Dancing Script Local', 'Dancing Script', cursive";
const FONT_TIMEOUT_MS = 1200;

// the coin's thickness: stacked discs between the two faces
const EDGE = 14;
const THICK = 14; // px

const waitForFonts = (): Promise<void> => {
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (!fonts || typeof fonts.load !== 'function') return Promise.resolve();
  const load = Promise.all([
    fonts.load(`700 64px 'Dancing Script Local'`, NAME),
    fonts.load(`italic 500 64px 'Cormorant Garamond'`, 'S'),
  ]).then(() => undefined).catch(() => undefined);
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS));
  return Promise.race([load, timeout]);
};

const velvet = (side: 'left' | 'right'): React.CSSProperties => ({
  background: `radial-gradient(130% 95% at ${side === 'left' ? '100%' : '0%'} 50%, #2b1942 0%, #170e27 45%, #0c0717 100%)`,
  transformOrigin: side === 'left' ? 'left center' : 'right center',
  backfaceVisibility: 'hidden',
  willChange: 'transform',
});

const SplashScreen: React.FC<SplashScreenProps> = ({ onReveal, onComplete }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef<HTMLDivElement>(null);
  const coinRef = useRef<HTMLDivElement>(null);
  const coinWrapRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLParagraphElement>(null);
  const barWrapRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<HTMLSpanElement[]>([]);

  const revealRef = useRef(onReveal);
  revealRef.current = onReveal;
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    document.body.style.backgroundColor = '#0c0717';
    document.body.style.overflow = 'hidden';
    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;
    let float: gsap.core.Tween | null = null;
    const letters = letterRefs.current.filter(Boolean);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const reveal = () => revealRef.current();
    const done = () => {
      document.body.style.overflow = 'auto';
      completeRef.current();
    };

    // the fade sits on a wrapper: opacity on the coin itself would flatten its 3D
    gsap.set(coinRef.current, { z: -900, rotationY: -540, rotationX: 18 });
    gsap.set(coinWrapRef.current, { opacity: 0 });
    gsap.set(letters, { opacity: 0, rotationX: -95, y: 26, transformOrigin: '50% 100%' });
    gsap.set(tagRef.current, { opacity: 0, letterSpacing: '0.6em' });
    gsap.set(barRef.current, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set(glowRef.current, { opacity: 0, scale: 0.6 });
    gsap.set(seamRef.current, { opacity: 0, scaleY: 0.4 });
    gsap.set(sheenRef.current, { xPercent: -160 });

    // show whichever face points at you (backface-visibility alone is not reliable on every browser)
    const faces = () => {
      const a = ((((gsap.getProperty(coinRef.current, 'rotationY') as number) % 360) + 360) % 360);
      const front = a < 90 || a > 270;
      if (frontRef.current) frontRef.current.style.visibility = front ? 'visible' : 'hidden';
      if (backRef.current) backRef.current.style.visibility = front ? 'hidden' : 'visible';
    };
    gsap.ticker.add(faces);

    waitForFonts().then(() => {
      if (cancelled) return;
      tl = gsap.timeline();

      if (reduced) {
        tl.set([coinRef.current, ...letters, tagRef.current], { opacity: 1, z: 0, rotationY: 0, rotationX: 0, y: 0 })
          .set(coinWrapRef.current, { opacity: 1 })
          .set(barRef.current, { scaleX: 1 })
          .to({}, { duration: 0.9 })
          .call(reveal)
          .to(rootRef.current, { opacity: 0, duration: 0.5 })
          .call(done);
        return;
      }

      tl
        // the coin comes in from far away, spinning, and settles facing you
        .to(glowRef.current, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0)
        .to(coinWrapRef.current, { opacity: 1, duration: 0.35 }, 0.05)
        .to(coinRef.current, { z: 0, rotationY: 0, rotationX: 0, duration: 1.7, ease: 'power3.out' }, 0.05)
        // the progress line fills under everything
        .to(barRef.current, { scaleX: 1, duration: 2.5, ease: 'power1.inOut' }, 0.2)
        // her name flips up letter by letter, like cards standing up
        .to(letters, { opacity: 1, rotationX: 0, y: 0, duration: 0.8, ease: 'back.out(1.6)', stagger: 0.06 }, 0.95)
        .to(tagRef.current, { opacity: 1, letterSpacing: '0.32em', duration: 1, ease: 'power2.out' }, 1.5)
        // a sweep of light across the gold
        .to(sheenRef.current, { xPercent: 160, duration: 0.9, ease: 'power2.inOut' }, 1.9)
        .call(() => {
          float = gsap.to(coinRef.current, { rotationY: 14, rotationX: -6, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        }, [], 1.8)
        // the seam between the doors lights up
        .to(seamRef.current, { opacity: 1, scaleY: 1, duration: 0.5, ease: 'power2.out' }, 2.6)
        // everything steps back into the dark
        .call(() => { float?.kill(); }, [], 2.85)
        .to(coinRef.current, { rotationY: 180, z: -260, duration: 0.6, ease: 'power2.in' }, 2.85)
        .to(coinWrapRef.current, { opacity: 0, duration: 0.45, ease: 'power2.in' }, 3.0)
        .to([...letters, tagRef.current, barWrapRef.current], { opacity: 0, y: -10, duration: 0.45, ease: 'power2.in', stagger: 0.01 }, 2.9)
        .to(glowRef.current, { opacity: 0, duration: 0.5 }, 2.9)
        // mount the page behind the doors, then swing them open
        .call(reveal, [], 3.15)
        .to(seamRef.current, { opacity: 0, duration: 0.3 }, 3.35)
        .to(leftRef.current, { rotationY: 108, duration: 1.15, ease: 'power3.inOut' }, 3.35)
        .to(rightRef.current, { rotationY: -108, duration: 1.15, ease: 'power3.inOut' }, 3.35)
        .set(rootRef.current, { pointerEvents: 'none' }, 3.6)
        .to(rootRef.current, { opacity: 0, duration: 0.3 }, 4.25)
        .call(done, [], 4.55);
    });

    return () => {
      cancelled = true;
      gsap.ticker.remove(faces);
      tl?.kill();
      float?.kill();
    };
  }, []);

  const face = (back = false): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    borderRadius: '9999px',
    transform: back ? `rotateY(180deg) translateZ(${THICK / 2}px)` : `translateZ(${THICK / 2}px)`,
    overflow: 'hidden',
  });

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] overflow-hidden"
      style={{ perspective: '1400px' }}
      role="status"
      aria-label={`${NAME}, loading`}
    >
      {/* the two velvet doors */}
      <div ref={leftRef} className="absolute left-0 top-0 h-full w-1/2" style={velvet('left')}>
        <div className="absolute right-0 top-0 h-full w-px bg-[#cba97c]/20" />
      </div>
      <div ref={rightRef} className="absolute right-0 top-0 h-full w-1/2" style={velvet('right')}>
        <div className="absolute left-0 top-0 h-full w-px bg-[#cba97c]/20" />
      </div>
      <div
        ref={seamRef}
        aria-hidden="true"
        className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2"
        style={{ background: 'linear-gradient(180deg, transparent, #e2c9a2 30%, #fff3dc 50%, #e2c9a2 70%, transparent)', boxShadow: '0 0 24px 4px rgba(226, 201, 162, 0.45)' }}
      />

      {/* soft light behind the coin */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2"
        style={{ width: 'min(90vw, 620px)', height: 'min(90vw, 620px)', marginLeft: 'calc(min(90vw, 620px) / -2)', marginTop: 'calc(min(90vw, 620px) / -2)', borderRadius: '9999px', background: 'radial-gradient(circle, rgba(226, 201, 162, 0.18) 0%, rgba(244, 166, 198, 0.08) 35%, transparent 68%)' }}
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ transformStyle: 'preserve-3d' }}>
        {/* the coin */}
        <div ref={coinWrapRef} style={{ perspective: '900px' }}>
        <div
          ref={coinRef}
          aria-hidden="true"
          className="relative h-28 w-28 sm:h-36 sm:w-36"
          style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        >
          {/* its edge: stacked discs, darker toward the middle */}
          {Array.from({ length: EDGE }, (_, k) => {
            const t = k / (EDGE - 1);
            const shade = 0.55 + 0.45 * Math.abs(t - 0.5) * 2;
            return (
              <div
                key={k}
                className="absolute inset-0 rounded-full"
                style={{
                  background: `rgb(${Math.round(150 * shade)}, ${Math.round(112 * shade)}, ${Math.round(62 * shade)})`,
                  transform: `translateZ(${-THICK / 2 + 0.6 + t * (THICK - 1.2)}px)`,
                }}
              />
            );
          })}
          {/* front: an engraved S */}
          <div ref={frontRef} style={{ ...face(), background: 'radial-gradient(circle at 34% 28%, #f6e7cb 0%, #d9bb8c 32%, #b8925f 62%, #7e5d33 100%)', boxShadow: 'inset 0 0 0 3px rgba(255, 238, 205, 0.35), inset 0 0 18px rgba(80, 52, 20, 0.55)' }}>
            <div className="absolute inset-[9%] rounded-full" style={{ border: '1px solid rgba(92, 62, 26, 0.55)', boxShadow: '0 1px 0 rgba(255, 240, 210, 0.45)' }} />
            <span
              className="absolute inset-0 flex items-center justify-center text-[4.2rem] sm:text-[5.4rem] leading-none"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontStyle: 'italic', fontWeight: 500, color: '#5b3f1b', textShadow: '0 1px 0 rgba(255, 240, 210, 0.6), 0 -1px 0 rgba(60, 38, 10, 0.4)', paddingBottom: '0.08em' }}
            >
              S
            </span>
            <div ref={sheenRef} className="absolute inset-0" style={{ background: 'linear-gradient(105deg, transparent 30%, rgba(255, 252, 240, 0.75) 50%, transparent 70%)' }} />
          </div>
          {/* back: the Candrix mark */}
          <div ref={backRef} style={{ ...face(true), background: 'radial-gradient(circle at 60% 30%, #2b1942 0%, #120a1e 100%)', boxShadow: 'inset 0 0 0 3px #b8925f' }}>
            <img src="/brand/candrix-icon-reversed.svg" alt="" className="absolute left-1/2 top-1/2 w-[58%] -translate-x-1/2 -translate-y-1/2" />
          </div>
        </div>
        </div>

        {/* her name, each letter standing up in turn */}
        <div
          aria-hidden="true"
          className="mt-8 text-6xl sm:text-7xl md:text-8xl font-bold whitespace-nowrap leading-tight"
          style={{ fontFamily: NAME_FONT, perspective: '600px' }}
        >
          {NAME.split('').map((ch, i) => (
            <span
              key={i}
              ref={(el) => { if (el) letterRefs.current[i] = el; }}
              className="inline-block"
              style={{
                background: 'linear-gradient(180deg, #fbe3ee 0%, #f4a6c6 45%, #e2c9a2 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.55))',
                willChange: 'transform, opacity',
              }}
            >
              {ch}
            </span>
          ))}
        </div>

        <p ref={tagRef} className="mt-3 text-[11px] uppercase text-[#d8c3a2]">Founder &amp; CEO · Candrix</p>

        {/* progress */}
        <div ref={barWrapRef} className="mt-8 h-px w-44 overflow-hidden bg-white/10">
          <div ref={barRef} className="h-full w-full" style={{ background: 'linear-gradient(90deg, #b8925f, #e2c9a2, #f4a6c6)' }} />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
