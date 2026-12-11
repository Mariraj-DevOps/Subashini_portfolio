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

// how many stacked copies make each letter's 3D thickness, and how far apart they sit
const DEPTH = 16;
const DEPTH_STEP = 1.5; // px
// back layers fade from a soft orchid to a deep plum, so the sides read as solid
const depthColor = (k: number) => {
  const t = k / (DEPTH - 1);
  const a = [190, 120, 200], b = [58, 16, 82];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const splashRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const ring2Ref = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<HTMLSpanElement[]>([]);

  // Keep the latest callback without restarting the animation when the parent re-renders.
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    document.body.style.backgroundColor = '#0f0e17';
    document.body.style.overflow = 'hidden';

    let tl: gsap.core.Timeline | null = null;
    let spin: gsap.core.Tween | null = null;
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
    gsap.set(stageRef.current, { rotationX: 22, rotationY: -34, z: -120 });
    gsap.set(letters, {
      opacity: 0,
      z: -1400,
      rotationY: (i) => 110 - i * 6,
      rotationX: -60,
      yPercent: -30,
    });
    gsap.set(glowRef.current, { opacity: 0, scale: 0.5 });
    gsap.set([ringRef.current, ring2Ref.current], { opacity: 0, scale: 0.2 });

    waitForNameFont().then(() => {
      if (cancelled) return;

      tl = gsap.timeline({ onComplete: finish });

      if (reduceMotion) {
        gsap.set(stageRef.current, { rotationX: 0, rotationY: 0, z: 0 });
        tl.to(letters, { opacity: 1, z: 0, rotationY: 0, rotationX: 0, yPercent: 0, duration: 0.4 })
          .to(glowRef.current, { opacity: 1, scale: 1, duration: 0.4 }, 0)
          .to({}, { duration: 0.8 })
          .to(splashRef.current, { opacity: 0, duration: 0.4 });
        return;
      }

      // the rings keep turning the whole time
      spin = gsap.to([ringRef.current, ring2Ref.current], {
        rotationZ: (i) => (i ? -360 : 360),
        duration: (i) => (i ? 5 : 3.6),
        ease: 'none',
        repeat: -1,
      });

      tl
        .to(glowRef.current, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' }, 0)
        // letters fly in from deep space, spinning into place one after another
        .to(letters, {
          opacity: 1,
          z: 0,
          rotationY: 0,
          rotationX: 0,
          yPercent: 0,
          duration: 1.05,
          ease: 'expo.out',
          stagger: 0.07,
        }, 0.05)
        // the camera swings round the name so its depth shows
        .to(stageRef.current, { rotationX: -14, rotationY: 30, z: 0, duration: 2.1, ease: 'sine.inOut' }, 0.1)
        .to([ringRef.current, ring2Ref.current], { opacity: 1, scale: 1, duration: 1.1, ease: 'back.out(1.4)', stagger: 0.12 }, 0.35)
        
        .to(stageRef.current, { rotationX: 8, rotationY: -6, duration: 0.6, ease: 'power2.inOut' }, '>-0.15')
        // exit: the name rushes towards you and bursts apart as the site opens
        .addLabel('exit', '>+0.05')
        .to(letters, {
          z: 900,
          x: (i) => (i - (letters.length - 1) / 2) * 60,
          rotationY: (i) => (i - (letters.length - 1) / 2) * 14,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.in',
          stagger: { each: 0.02, from: 'center' },
        }, 'exit')
        .to([ringRef.current, ring2Ref.current], { scale: 2.4, opacity: 0, duration: 0.55, ease: 'power2.in' }, 'exit')
        .to(glowRef.current, { scale: 2.2, opacity: 0, duration: 0.6, ease: 'power2.in' }, 'exit')
        .to(splashRef.current, { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, 'exit+=0.3');
    });

    return () => {
      cancelled = true;
      tl?.kill();
      spin?.kill();
    };
  }, []);

  const ringStyle = (size: string, tilt: number, colorA: string, colorB: string): React.CSSProperties => ({
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: size,
    height: size,
    marginLeft: `calc(${size} / -2)`,
    marginTop: `calc(${size} / -2)`,
    borderRadius: '9999px',
    border: '2px solid transparent',
    borderTopColor: colorA,
    borderRightColor: colorB,
    boxShadow: `0 0 18px ${colorA}`,
    transform: `rotateX(${tilt}deg)`,
    opacity: 0,
    willChange: 'transform, opacity',
  });

  return (
    <div
      ref={splashRef}
      className="fixed inset-0 z-[100] bg-gradient-to-br from-purple-900 via-black to-pink-900 flex items-center justify-center overflow-hidden"
      style={{ perspective: '1100px' }}
      role="status"
      aria-label={NAME}
    >
      {/* soft glow behind the name */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          width: 'min(90vw, 640px)',
          height: 'min(46vw, 320px)',
          borderRadius: '9999px',
          background:
            'radial-gradient(ellipse at center, rgba(233, 213, 255, 0.24) 0%, rgba(244, 114, 182, 0.12) 40%, rgba(0, 0, 0, 0) 70%)',
          opacity: 0,
          willChange: 'transform, opacity',
        }}
      />

      <div ref={stageRef} className="relative" style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
        {/* two thin rings orbiting the name, tilted in 3D */}
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: 'rotateX(72deg)' }}>
          <div ref={ringRef} style={ringStyle('min(78vw, 560px)', 0, 'rgba(251, 207, 232, 0.9)', 'rgba(233, 213, 255, 0.35)')} />
        </div>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: 'rotateX(64deg) rotateY(18deg)' }}>
          <div ref={ring2Ref} style={ringStyle('min(66vw, 470px)', 0, 'rgba(165, 243, 252, 0.8)', 'rgba(233, 213, 255, 0.25)')} />
        </div>

        <div
          aria-hidden="true"
          className="relative text-7xl sm:text-8xl md:text-9xl font-bold whitespace-nowrap leading-tight"
          style={{ fontFamily: NAME_FONT, transformStyle: 'preserve-3d' }}
        >
          {NAME.split('').map((ch, i) => (
            <span
              key={i}
              ref={(el) => {
                if (el) letterRefs.current[i] = el;
              }}
              className="relative inline-block"
              style={{ transformStyle: 'preserve-3d', opacity: 0, willChange: 'transform, opacity' }}
            >
              {/* the letter's thickness: stacked copies going back into the screen */}
              {Array.from({ length: DEPTH }, (_, k) => (
                <span
                  key={k}
                  className="absolute left-0 top-0"
                  style={{ color: depthColor(k), transform: `translateZ(${-(k + 1) * DEPTH_STEP}px)` }}
                >
                  {ch}
                </span>
              ))}
              {/* the face */}
              <span
                className="relative"
                style={{
                  display: 'inline-block',
                  color: letterColor(i, NAME.length),
                  textShadow: '0 0 18px rgba(255, 182, 220, 0.45)',
                  transform: 'translateZ(0.5px)',
                }}
              >
                {ch}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
