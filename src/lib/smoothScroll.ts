import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Height of the fixed navigation bar, used as scroll offset for in-page links. */
const navOffset = () =>
  (document.querySelector('[data-nav-bar]') ?? document.querySelector('nav'))?.getBoundingClientRect().height ?? 0;

/**
 * Starts Lenis smooth scrolling driven by the GSAP ticker so Lenis and
 * ScrollTrigger share one rAF loop. Returns a cleanup function.
 * With prefers-reduced-motion, native scrolling is kept untouched.
 */
export function initSmoothScroll(): () => void {
  const onAnchorClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const link = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!link) return;
    const id = link.getAttribute('href')!.slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    scrollToSection(id);
  };
  document.addEventListener('click', onAnchorClick);

  if (prefersReducedMotion()) {
    return () => document.removeEventListener('click', onAnchorClick);
  }

  lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    wheelMultiplier: 1,
    autoRaf: false,
  });
  const instance = lenis;

  instance.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    document.removeEventListener('click', onAnchorClick);
    gsap.ticker.remove(tick);
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

/** Smoothly scrolls to a section, leaving room for the fixed navigation. */
export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  // let the little character on the page know where we are going (it falls, hops or flies along)
  window.dispatchEvent(new CustomEvent('buddy-nav', { detail: id }));
  // Land the section's content ~32px below the fixed nav: the section's own top padding
  // is allowed to slide under the (translucent) bar.
  const inner = target.firstElementChild as HTMLElement | null;
  const padTop = inner ? parseFloat(getComputedStyle(inner).paddingTop) || 0 : 0;
  const offset = id === 'hero' ? 0 : -navOffset() - 32 + padTop;

  if (lenis) {
    lenis.scrollTo(id === 'hero' ? 0 : target, { offset, duration: 1.2 });
    return;
  }
  const top = id === 'hero' ? 0 : target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}
