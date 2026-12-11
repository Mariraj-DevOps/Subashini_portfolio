import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './smoothScroll';

type Anim = { kill: () => void; progress: (value: number) => unknown } | void | null | undefined;

/**
 * Plays a section's entrance animation the first time the section becomes active,
 * and leaves the content visible afterwards (no fade-out when scrolling away, so
 * partly visible sections never turn into empty space).
 * With prefers-reduced-motion the animation jumps straight to its end state.
 */
export function useRevealOnce(active: boolean, play: () => Anim) {
  const done = useRef(false);
  const anim = useRef<Anim>(null);
  const playRef = useRef(play);
  playRef.current = play;

  useEffect(() => {
    if (!active || done.current) return;
    done.current = true;
    anim.current = playRef.current();
    if (anim.current && prefersReducedMotion()) anim.current.progress(1);
  }, [active]);

  // Only stop the animation on unmount (also keeps React StrictMode's double mount working).
  useEffect(
    () => () => {
      anim.current?.kill();
      anim.current = null;
      done.current = false;
    },
    []
  );
}
