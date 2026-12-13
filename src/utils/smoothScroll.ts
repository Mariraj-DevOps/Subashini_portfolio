import Lenis from 'lenis';

// One smooth scroller for the whole page (the same eased glide as Mari's site).
// It still moves the real window scroll, so ScrollTrigger, IntersectionObserver
// and the 3D helper all keep working as before.
let lenis: Lenis | null = null;

export const startSmoothScroll = () => {
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return lenis;
  lenis = new Lenis({
    lerp: 0.1, // how gently it eases to a stop
    wheelMultiplier: 1.1,
    smoothWheel: true,
    // phones glide too, like Mari's site: a short swipe carries the page a good way and eases to a stop
    syncTouch: true,
    syncTouchLerp: 0.075,
    touchMultiplier: 3,
    touchInertiaExponent: 1.7,
    // dragging the 3D helper must not scroll the page
    prevent: (node: HTMLElement) => !!node.classList?.contains('buddy'),
  });
  return lenis;
};

export const stopSmoothScroll = () => {
  lenis?.destroy();
  lenis = null;
};

export const getLenis = () => lenis;

/** Glide to an element (or jump, when smooth scrolling is off). */
export const scrollToElement = (el: HTMLElement) => {
  if (lenis) lenis.scrollTo(el, { duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 3) });
  else el.scrollIntoView({ behavior: 'auto', block: 'start' });
};

/** Glide so that an element ends up `from` pixels below the top of the screen. */
export const scrollToElementAt = (el: HTMLElement, from: number) => {
  if (lenis) lenis.scrollTo(el, { offset: -from, duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 3) });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - from, behavior: 'auto' });
};
