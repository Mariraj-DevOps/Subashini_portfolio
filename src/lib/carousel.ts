import { useEffect, useRef, useState, type RefObject } from 'react';
import { gsap } from 'gsap';

const MOBILE_QUERY = '(max-width: 767px)';

/** True below Tailwind's `md` breakpoint. Uses matchMedia (fires only when crossing it). */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const onChange = () => setIsMobile(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return isMobile;
}

/** Horizontal swipe detection kept in refs, so touchmove does not re-render the component. */
export function useSwipe(onNext: () => void, onPrev: () => void, minDistance = 50) {
  const start = useRef<number | null>(null);
  const end = useRef<number | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      end.current = null;
      start.current = e.targetTouches[0].clientX;
    },
    onTouchMove: (e: React.TouchEvent) => {
      end.current = e.targetTouches[0].clientX;
    },
    onTouchEnd: () => {
      if (start.current === null || end.current === null) return;
      const distance = start.current - end.current;
      if (distance > minDistance) onNext();
      else if (distance < -minDistance) onPrev();
      start.current = end.current = null;
    },
  };
}

/** Moves a flex track so that slide `index` is in view; re-aligns (rAF-throttled) on resize. */
export function useCarouselPosition(trackRef: RefObject<HTMLElement>, index: number, enabled: boolean) {
  const offset = () => {
    const track = trackRef.current;
    if (!track) return 0;
    const card = track.children[0] as HTMLElement | undefined;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return -index * ((card?.offsetWidth || 0) + gap);
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (!enabled) {
      gsap.set(track, { x: 0 });
      return;
    }
    gsap.to(track, { x: offset(), duration: 0.5, ease: 'power3.out', overwrite: true });

    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => gsap.set(track, { x: offset() }));
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, enabled]);
}
