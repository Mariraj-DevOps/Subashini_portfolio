import React, { useEffect, useRef, useCallback } from 'react';

// NEURAL NETWORK BACKGROUND SYSTEM
// - Interactive Canvas Particle System
// - Simulates Nodes & Connections (SLAM/Graph Theory)
// - Exact replica of the original 2D canvas behavior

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
      this.x += this.vx;
      this.y += this.vy;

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

  const connect = useCallback((ctx: CanvasRenderingContext2D) => {
    let opacity = 1;
    const particles = particlesRef.current;
    for (let a = 0; a < particles.length; a++) {
      for (let b = a; b < particles.length; b++) {
        let dx = particles[a].x - particles[b].x;
        let dy = particles[a].y - particles[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < connectionDistance) {
          opacity = 1 - (distance / connectionDistance);
          ctx.strokeStyle = 'rgba(184, 41, 255, ' + opacity * 0.5 + ')'; // Purple lines
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }

      // Connect to mouse
      if (mouse.current.x !== null && mouse.current.y !== null) {
        let dx = particles[a].x - mouse.current.x;
        let dy = particles[a].y - mouse.current.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouseDistance) {
          opacity = 1 - (distance / mouseDistance);
          ctx.strokeStyle = 'rgba(112, 0, 255, ' + opacity + ')'; // Electric Purple mouse lines
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(mouse.current.x, mouse.current.y);
          ctx.stroke();
        }
      }
    }
  }, []);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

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

    animationRef.current = requestAnimationFrame(animate);
  }, [connect]);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    widthRef.current = window.innerWidth;
    heightRef.current = window.innerHeight;
    canvas.width = widthRef.current;
    canvas.height = heightRef.current;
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
    window.addEventListener('resize', resize);

    // Initialize
    resize();
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('resize', resize);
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
