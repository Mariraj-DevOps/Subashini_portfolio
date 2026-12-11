import { useEffect } from 'react';
import { gsap } from 'gsap';

type Target = Element | null | undefined;

/**
 * Soft blur-and-fade reveal: each target sharpens in as soon as it comes onto the
 * screen, and blurs back out once it has scrolled out of view, so there is never
 * an empty gap while the next section waits to animate.
 * `onFirstIn` runs the first time a target comes in (e.g. to pop its chips).
 */
export function useBlurReveal(getTargets: () => Target[], onFirstIn?: (el: Element) => void) {
  useEffect(() => {
    const targets = getTargets().filter(Boolean) as HTMLElement[];
    if (!targets.length) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = new WeakSet<Element>();

    targets.forEach((el, i) => {
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'opacity,transform' });
      el.style.removeProperty('opacity');
      el.style.setProperty('--reveal-delay', `${Math.min(i, 6) * 70}ms`);
      el.classList.add('blur-reveal');
      if (reduced) el.classList.add('is-in');
    });
    if (reduced) {
      targets.forEach((el) => onFirstIn?.(el));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) {
            el.classList.add('is-in');
            if (!seen.has(el)) {
              seen.add(el);
              onFirstIn?.(el);
            }
          } else {
            el.classList.remove('is-in');
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // targets are refs that exist after the first render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
