import React, { useEffect, useRef, useCallback } from 'react';

// NEURAL NETWORK BACKGROUND SYSTEM
// - Interactive Canvas Particle System
// - Simulates Nodes & Connections (SLAM/Graph Theory)
// - Exact replica of the original 2D canvas behavior

// phones draw the background 30 times a second (the dots move twice as far each time, same speed)
const IS_PHONE =
  typeof window !== 'undefined' &&
  (window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches);
// visitors who asked for less motion or less data get a still background
const STILL =
  typeof window !== 'undefined' &&
  (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData));
const STEP = IS_PHONE ? 2 : 1;

const NeuralBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  const widthRef = useRef(0);
  const heightRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const connectionDistance = 150;
  const mouseDistance = 200;

  // Mouse State
  const mouse = useRef({ x: null as number | null, y: null as number | null });

  class Particle {
    x: number = 0;
    y: number = 0;
    vx: number = 0;
    vy: number = 0;
    size: number = 0;
    color: string = '#B829FF';

    constructor() {
      this.x = Math.random() * widthRef.current;
      this.y = Math.random() * heightRef.current;
      this.vx = (Math.random() - 0.5) * 1.5;
      this.vy = (Math.random() - 0.5) * 1.5;
      this.size = Math.random() * 2 + 1;
      this.color = '#B829FF';
    }

    update() {
      this.x += this.vx * STEP;
      this.y += this.vy * STEP;

      // Bounce off edges
      if (this.x < 0 || this.x > widthRef.current) this.vx *= -1;
      if (this.y < 0 || this.y > heightRef.current) this.vy *= -1;

      // Mouse Interaction (Attraction)
      if (mouse.current.x !== null && mouse.current.y !== null) {
        let dx = mouse.current.x - this.x;
        let dy = mouse.current.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouseDistance) {
          const forceDirectionX = dx / distance;
          const forceDirectionY = dy / distance;
          const force = (mouseDistance - distance) / mouseDistance;

          // Slight attraction
          if (distance > 50) {
            this.vx += forceDirectionX * force * 0.05;
            this.vy += forceDirectionY * force * 0.05;
          }
        }
      }
    }

    draw(ctx: CanvasRenderingContext2D) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  const initParticles = useCallback(() => {
    particlesRef.current = [];
    // Adjust count based on screen size - more conservative for performance
    const isMobile = window.innerWidth < 768;
    let count = (widthRef.current * heightRef.current) / 15000;
    if (isMobile) {
      count = Math.min(count, 40); // Max 40 particles on mobile
    } else {
      count = Math.min(count, 120); // Max 120 on desktop
    }
    if (count < 30) count = 30; // Min 30

    for (let i = 0; i < count; i++) {
      particlesRef.current.push(new Particle());
    }
  }, []);

  // Lines are grouped into a few strength levels and each level is drawn as one path,
  // instead of a separate stroke per pair (hundreds per frame before).
  const LEVELS = 5;
  const connect = useCallback((ctx: CanvasRenderingContext2D) => {
    const particles = particlesRef.current;
    const maxD2 = connectionDistance * connectionDistance;
    const buckets: number[][] = Array.from({ length: LEVELS }, () => []);
    for (let a = 0; a < particles.length; a++) {
      const pa = particles[a];
      for (let b = a + 1; b < particles.length; b++) {
        const pb = particles[b];
        const dx = pa.x - pb.x;
        const dy = pa.y - pb.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < maxD2) {
          const strength = 1 - Math.sqrt(d2) / connectionDistance;
          const lvl = Math.min(LEVELS - 1, Math.floor(strength * LEVELS));
          buckets[lvl].push(pa.x, pa.y, pb.x, pb.y);
        }
      }
    }
    ctx.lineWidth = 1;
    for (let lvl = 0; lvl < LEVELS; lvl++) {
      const list = buckets[lvl];
      if (!list.length) continue;
      ctx.strokeStyle = `rgba(184, 41, 255, ${(((lvl + 0.5) / LEVELS) * 0.5).toFixed(3)})`; // purple lines
      ctx.beginPath();
      for (let i = 0; i < list.length; i += 4) {
        ctx.moveTo(list[i], list[i + 1]);
        ctx.lineTo(list[i + 2], list[i + 3]);
      }
      ctx.stroke();
    }

    // lines to the mouse
    const mx = mouse.current.x;
    const my = mouse.current.y;
    if (mx !== null && my !== null) {
      ctx.lineWidth = 1.5;
      for (let a = 0; a < particles.length; a++) {
        const dx = particles[a].x - mx;
        const dy = particles[a].y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < mouseDistance * mouseDistance) {
          ctx.strokeStyle = `rgba(112, 0, 255, ${1 - Math.sqrt(d2) / mouseDistance})`; // electric purple
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
      }
    }
  }, []);

  const lastDrawRef = useRef(0);
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (IS_PHONE && !STILL) {
      const now = performance.now();
      if (now - lastDrawRef.current < 1000 / 30 - 2) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      lastDrawRef.current = now;
    }

    const ctx = canvas.getContext('2d', { alpha: false }); // Optimization: set alpha to false if background is solid
    if (!ctx) return;

    // We can use a slightly darker clear to avoid flash
    ctx.fillStyle = '#070014';
    ctx.fillRect(0, 0, widthRef.current, heightRef.current);

    const particles = particlesRef.current;
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw(ctx);
    }
    connect(ctx);

    if (!STILL) animationRef.current = requestAnimationFrame(animate);
  }, [connect]);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    // On phones the address bar showing / hiding while scrolling changes only the height:
    // keep the particles (and avoid rebuilding everything mid-scroll) unless the width changed
    // or the height grew a lot.
    const widthChanged = w !== widthRef.current;
    if (!widthChanged && canvas.width && Math.abs(h - heightRef.current) < 160) {
      if (h > heightRef.current) {
        heightRef.current = h;
        canvas.height = h;
        canvas.style.height = `${h}px`;
      }
      return;
    }
    widthRef.current = w;
    heightRef.current = h;
    canvas.width = w;
    canvas.height = h;
    canvas.style.height = `${h}px`; // drawn 1:1, never stretched when the visible height changes
    initParticles();
  }, [initParticles]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Mouse event handlers
    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };

    const handleMouseOut = () => {
      mouse.current.x = null;
      mouse.current.y = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseout', handleMouseOut);
    // a still background is drawn again after a resize (changing the canvas size clears it)
    const onResize = () => {
      resize();
      if (STILL) animate();
    };
    window.addEventListener('resize', onResize);

    // Initialize
    resize();
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('resize', onResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [resize, animate]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        zIndex: 0,
        pointerEvents: 'none' // Changed to 'none' to allow clicking through
      }}
    />
  );
};

interface ThreeBackgroundProps {
  currentSection?: string;
  isSplashComplete?: boolean;
}

const ThreeBackground: React.FC<ThreeBackgroundProps> = ({ currentSection: _currentSection, isSplashComplete: _isSplashComplete }) => {
  return (
    <>
      {/* Neural Network Canvas Background - Fixed position ensures it stays during scroll */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
          backgroundColor: '#070014' // Deep dark purple base
        }}
      >
        {/* Purple glow behind canvas */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '100vw',
            height: '100vh',
            background: 'radial-gradient(circle, rgba(112, 0, 255, 0.15) 0%, rgba(112, 0, 255, 0) 60%)',
            zIndex: -1,
          }}
        />
        <NeuralBackground />
      </div>

      {/* Subtle gradient overlay for depth - Also fixed */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(10, 0, 20, 0.85) 100%)',
          zIndex: 1,
          pointerEvents: 'none'
        }}
      />
    </>
  );
};

export default ThreeBackground;
