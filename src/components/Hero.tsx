import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Mail, FolderKanban } from 'lucide-react';
import heroPic from '../assets/img/heropic2.png';
import { scrollToSection } from '../lib/smoothScroll';
import { useRevealOnce } from '../lib/useRevealOnce';

const Hero: React.FC<{ currentSection: string }> = ({ currentSection }) => {
  const imageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Initial (hidden) animation state
  useLayoutEffect(() => {
    gsap.set([imageRef.current, textRef.current, ...Array.from(ctaRef.current?.children || [])], {
      opacity: 0,
      y: 40,
      rotationX: 10,
    });
    // Cached images can finish loading before React attaches onLoad.
    if (imgRef.current?.complete) setImageLoaded(true);
  }, []);

  // 3D tilt on mouse move (quickTo re-uses one tween instead of creating one per event)
  useEffect(() => {
    const container = imageContainerRef.current;
    const image = imgRef.current;
    if (!container || !image || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    gsap.set(image, { transformPerspective: 1000 });
    const opts = { duration: 0.5, ease: 'power1.out' };
    const toRotY = gsap.quickTo(image, 'rotationY', opts);
    const toRotX = gsap.quickTo(image, 'rotationX', opts);
    const toX = gsap.quickTo(image, 'x', opts);
    const toY = gsap.quickTo(image, 'y', opts);

    let rect: DOMRect | null = null;
    const handleMouseEnter = () => {
      rect = container.getBoundingClientRect();
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (!rect) rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      toRotY((x - 0.5) * 30); // -15 to 15 degrees
      toRotX((0.5 - y) * 15); // -7.5 to 7.5 degrees
      toX((x - 0.5) * 20);
      toY((y - 0.5) * 20);
    };
    const handleMouseLeave = () => {
      rect = null;
      gsap.to(image, {
        rotationY: 0,
        rotationX: 0,
        x: 0,
        y: 0,
        duration: 1,
        ease: 'elastic.out(1, 0.5)',
        overwrite: 'auto',
      });
    };

    container.addEventListener('mouseenter', handleMouseEnter);
    container.addEventListener('mousemove', handleMouseMove, { passive: true });
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // Text + buttons entrance
  useRevealOnce(currentSection === 'hero', () =>
    gsap
      .timeline({ defaults: { ease: 'back.out(1.7)', duration: 0.8 } })
      .to(textRef.current, { opacity: 1, y: 0, rotationX: 0, duration: 0.8 }, 0.2)
      .to(ctaRef.current?.children || [], { opacity: 1, y: 0, rotationX: 0, stagger: 0.15, duration: 0.6 }, '-=0.4')
  );

  // Picture entrance once it has loaded
  useRevealOnce(currentSection === 'hero' && imageLoaded, () =>
    gsap.to(imageRef.current, { opacity: 1, y: 0, rotationX: 0, duration: 1, ease: 'back.out(1.7)' })
  );

  return (
    <div className="relative flex min-h-screen min-h-[100svh] items-center pt-24 pb-16 md:pt-28">
      <div className="section-container relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-5 lg:gap-12">
          {/* Profile Image with 3D Container */}
          <div ref={imageContainerRef} className="flex justify-center lg:col-span-2 lg:justify-start">
            <div ref={imageRef}>
              <img
                ref={imgRef}
                src={heroPic}
                alt="Subashini"
                width={800}
                height={1600}
                decoding="async"
                onLoad={() => setImageLoaded(true)}
                className="h-auto w-44 sm:w-60 md:w-72 lg:w-80 xl:w-96 object-contain drop-shadow-[0_25px_40px_rgba(124,58,237,0.25)]"
                style={{ willChange: 'transform' }}
              />
            </div>
          </div>

          {/* Hero Text */}
          <div ref={textRef} className="text-center lg:col-span-3 lg:text-left space-y-6" style={{ opacity: 0 }}>
            <div className="space-y-4">
              <p className="text-xl md:text-2xl text-pink-200 font-serif">Hello, I'm</p>
              <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl leading-[1.1] font-bold text-white font-cursive">
                Subashini
              </h1>
              <div className="h-1 w-24 bg-gradient-to-r from-pink-400 to-purple-400 mx-auto lg:mx-0 rounded-full" />
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl text-white font-serif">Creative Developer</h2>
              <p className="text-lg md:text-xl text-pink-100/90 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Crafting beautiful digital experiences with a touch of magic ✨
              </p>
            </div>

            {/* CTA Buttons */}
            <div ref={ctaRef} className="flex flex-col items-center gap-4 pt-4 sm:flex-row sm:justify-center lg:justify-start">
              <button
                type="button"
                className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 px-6 py-3 font-medium text-white shadow-md shadow-pink-500/10 transition-[transform,box-shadow] duration-300 hover:scale-105 hover:shadow-lg hover:shadow-pink-500/30 active:scale-100"
                style={{ opacity: 0 }}
                onClick={() => scrollToSection('projects')}
              >
                <FolderKanban size={18} className="group-hover:animate-pulse" aria-hidden="true" />
                See My Projects
              </button>
              <button
                type="button"
                className="group flex items-center gap-2 rounded-full border-2 border-purple-500/30 px-6 py-3 font-medium text-pink-400 transition-[transform,background-color,border-color] duration-300 hover:scale-[1.03] hover:border-purple-400/50 hover:bg-purple-500/10 animate-bounce"
                style={{ opacity: 0 }}
                onClick={() => scrollToSection('contact')}
              >
                <Mail size={18} className="group-hover:animate-pulse" aria-hidden="true" />
                Let's Talk
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
