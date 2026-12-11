import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface SplashScreenProps {
  onComplete: () => void;
}

const NAME = 'Subashini';

// Self-hosted copy of Dancing Script (declared + preloaded in index.html), with the
// Google-hosted family and a generic cursive as fallbacks.
const NAME_FONT = "'Dancing Script Local', 'Dancing Script', cursive";

// Longest we wait for the font before showing the name anyway (never hangs).
const FONT_TIMEOUT_MS = 1200;

// Same soft pink -> lavender -> aqua tones the name always used (Tailwind
// pink-200 / purple-200 / cyan-200), spread across the letters.
const STOPS: [number, number, number][] = [
  [251, 207, 232],
  [233, 213, 255],
  [165, 243, 252],
];
const letterColor = (i: number, total: number) => {
  const t = total <= 1 ? 0 : i / (total - 1);
  const seg = t < 0.5 ? 0 : 1;
  const local = seg === 0 ? t / 0.5 : (t - 0.5) / 0.5;
  const a = STOPS[seg];
  const b = STOPS[seg + 1];
  const c = a.map((v, k) => Math.round(v + (b[k] - v) * local));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

const waitForNameFont = (): Promise<void> => {
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (!fonts || typeof fonts.load !== 'function') return Promise.resolve();
  const load = fonts
    .load(`700 64px 'Dancing Script Local'`, NAME)
    .then(() => undefined)
    .catch(() => undefined);
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS));
  return Promise.race([load, timeout]);
};

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const splashRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<HTMLSpanElement[]>([]);

  // Keep the latest callback without restarting the animation when the parent re-renders.
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    document.body.style.backgroundColor = '#0f0e17';
    document.body.style.overflow = 'hidden';

    let tl: gsap.core.Timeline | null = null;
    let cancelled = false;
    const letters = letterRefs.current.filter(Boolean);
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const finish = () => {
      document.body.style.overflow = 'auto';
      onCompleteRef.current();
    };

    gsap.set(splashRef.current, { opacity: 1 });
    gsap.set(nameRef.current, { scale: 1 });
    gsap.set(letters, { opacity: 0, yPercent: 60, rotate: -6, scale: 0.92 });
    gsap.set(glowRef.current, { opacity: 0, scale: 0.6 });
    gsap.set(lineRef.current, { scaleX: 0, opacity: 0.9, transformOrigin: 'left center' });
    gsap.set(sparkRef.current, { opacity: 0, x: 0, scale: 1 });

    waitForNameFont().then(() => {
      if (cancelled) return;

      tl = gsap.timeline({ onComplete: finish });

      if (reduceMotion) {
        tl.to(letters, { opacity: 1, yPercent: 0, rotate: 0, scale: 1, duration: 0.4 })
          .to(glowRef.current, { opacity: 1, scale: 1, duration: 0.4 }, 0)
          .to({}, { duration: 0.6 })
          .to(splashRef.current, { opacity: 0, duration: 0.4 });
        return;
      }

      const lineWidth = lineRef.current?.offsetWidth ?? 0;
      const step = 0.075;
      const writeDur = step * (letters.length - 1) + 0.55;

      tl
        // soft glow blooms in behind the name
        .to(glowRef.current, { opacity: 1, scale: 1, duration: 1.1, ease: 'power2.out' }, 0)
        // letters rise in one by one, like the name being written
        .to(letters, {
          opacity: 1,
          yPercent: 0,
          rotate: 0,
          scale: 1,
          duration: 0.55,
          ease: 'back.out(1.6)',
          stagger: step,
        }, 0.05)
        // a fine underline is drawn as the name is written, with a sparkle at its tip
        .to(lineRef.current, { scaleX: 1, duration: writeDur, ease: 'power1.inOut' }, 0.05)
        .to(sparkRef.current, { opacity: 1, duration: 0.15 }, 0.05)
        .to(sparkRef.current, { x: lineWidth, duration: writeDur, ease: 'power1.inOut' }, 0.05)
        .to(sparkRef.current, { opacity: 0, scale: 1.8, duration: 0.3, ease: 'power2.out' }, '>-0.05')
        // gentle breath while it is fully shown
        .to(nameRef.current, { scale: 1.04, duration: 0.45, ease: 'sine.inOut' }, '<')
        // exit: letters drift up and fade, glow opens up, the screen dissolves into the site
        .addLabel('exit', '>')
        .to(letters, {
          opacity: 0,
          yPercent: -40,
          duration: 0.4,
          ease: 'power2.in',
          stagger: 0.03,
        }, 'exit')
        .to(lineRef.current, { scaleX: 0, opacity: 0, transformOrigin: 'right center', duration: 0.4, ease: 'power2.in' }, 'exit')
        .to(glowRef.current, { scale: 1.8, opacity: 0, duration: 0.6, ease: 'power2.in' }, 'exit')
        .to(splashRef.current, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, 'exit+=0.25');
    });

    return () => {
      cancelled = true;
      tl?.kill();
    };
  }, []);

  return (
    <div
      ref={splashRef}
      className="fixed inset-0 z-[100] bg-gradient-to-br from-purple-900 via-black to-pink-900 flex items-center justify-center overflow-hidden"
      role="status"
      aria-label={NAME}
    >
      {/* soft glow behind the name (pre-blurred gradient, only opacity/scale animate) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          width: 'min(80vw, 560px)',
          height: 'min(40vw, 280px)',
          borderRadius: '9999px',
          background:
            'radial-gradient(ellipse at center, rgba(233, 213, 255, 0.22) 0%, rgba(244, 114, 182, 0.10) 40%, rgba(0, 0, 0, 0) 70%)',
          opacity: 0,
          willChange: 'transform, opacity',
        }}
      />

      <div className="relative flex flex-col items-center">
        <div
          ref={nameRef}
          aria-hidden="true"
          className="text-6xl md:text-8xl font-bold whitespace-nowrap leading-tight"
          style={{ fontFamily: NAME_FONT, willChange: 'transform' }}
        >
          {NAME.split('').map((ch, i) => (
            <span
              key={i}
              ref={(el) => {
                if (el) letterRefs.current[i] = el;
              }}
              className="inline-block"
              style={{
                color: letterColor(i, NAME.length),
                textShadow: '0 0 24px rgba(255, 182, 220, 0.35)',
                opacity: 0, // hidden until the font is ready and the animation starts
                willChange: 'transform, opacity',
              }}
            >
              {ch}
            </span>
          ))}
        </div>

        {/* underline + sparkle */}
        <div className="relative w-full mt-1" style={{ height: 8 }} aria-hidden="true">
          <div
            ref={lineRef}
            className="absolute left-[6%] right-[6%] top-1/2 h-px"
            style={{
              background:
                'linear-gradient(90deg, rgba(251, 207, 232, 0) 0%, rgba(251, 207, 232, 0.8) 20%, rgba(233, 213, 255, 0.9) 50%, rgba(165, 243, 252, 0.8) 80%, rgba(165, 243, 252, 0) 100%)',
              transform: 'scaleX(0)',
              willChange: 'transform',
            }}
          />
          <div
            ref={sparkRef}
            className="absolute top-1/2 left-[6%]"
            style={{
              width: 8,
              height: 8,
              marginTop: -4,
              marginLeft: -4,
              borderRadius: '9999px',
              background: 'radial-gradient(circle, #ffffff 0%, rgba(233, 213, 255, 0.9) 35%, rgba(233, 213, 255, 0) 70%)',
              boxShadow: '0 0 12px 3px rgba(233, 213, 255, 0.55)',
              opacity: 0,
              willChange: 'transform, opacity',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
