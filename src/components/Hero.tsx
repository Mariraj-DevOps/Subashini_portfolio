import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, FolderKanban } from 'lucide-react';
import heroPic from "../assets/img/heropic2.webp";
import { scrollToElement } from '../utils/smoothScroll';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Magnet Component (Integrated)
interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  disabled?: boolean;
  magnetStrength?: number;
  activeTransition?: string;
  inactiveTransition?: string;
  wrapperClassName?: string;
  innerClassName?: string;
}

const Magnet: React.FC<MagnetProps> = ({
  children,
  padding = 100,
  disabled = false,
  magnetStrength = 2,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.5s ease-in-out',
  wrapperClassName = '',
  innerClassName = '',
}) => {
  const [isActive, setIsActive] = useState<boolean>(false);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const magnetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (disabled) {
      setPosition({ x: 0, y: 0 });
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!magnetRef.current) return;

      const { left, top, width, height } = magnetRef.current.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;

      const distX = Math.abs(centerX - e.clientX);
      const distY = Math.abs(centerY - e.clientY);

      if (distX < width / 2 + padding && distY < height / 2 + padding) {
        setIsActive(true);
        const offsetX = (e.clientX - centerX) / magnetStrength;
        const offsetY = (e.clientY - centerY) / magnetStrength;
        setPosition({ x: offsetX, y: offsetY });
      } else {
        setIsActive(false);
        setPosition({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [padding, disabled, magnetStrength]);

  const transitionStyle = isActive ? activeTransition : inactiveTransition;

  return (
    <div
      ref={magnetRef}
      className={wrapperClassName}
      style={{ position: 'relative', display: 'inline-block' }}
    >
      <div
        className={innerClassName}
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
          transition: transitionStyle,
          willChange: 'transform'
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Shine Text Component with animation
const ShinyText: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  return (
    <span
      className={`inline-block ${className}`}
      style={{
        background: "linear-gradient(135deg, #fe6ad9 0%, #f755b4 30%, #ffffff 50%, #f3e8ff 70%, #f9a8d4 100%)",
        backgroundSize: "200% auto",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        textShadow: "2px 2px 4px rgba(0,0,0,0.1)",
        lineHeight: "1.1",
        letterSpacing: "-0.02em",
        animation: "shine 3s linear infinite"
      }}
    >
      {text}
      <style>{`
        @keyframes shine {
          0% {
            background-position: 0% center;
          }
          100% {
            background-position: 200% center;
          }
        }
      `}</style>
    </span>
  );
};

// ScrollFloat Component - Fixed for mobile
const ScrollFloat: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const scrollTriggersRef = useRef<ScrollTrigger[]>([]);

  useEffect(() => {
    setIsMobile(window.innerWidth <= 768);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clear the container
    if (textRef.current) {
      textRef.current.innerHTML = '';
    }

    // Create spans for each character
    const characters = text.split('');
    const charSpans: HTMLSpanElement[] = [];

    characters.forEach((char, index) => {
      const span = document.createElement('span');
      span.textContent = char === ' ' ? '\u00A0' : char;
      span.style.display = 'inline-block';
      span.style.opacity = isMobile ? '1' : '0'; // Show immediately on mobile
      span.style.transform = isMobile ? 'translateY(0) rotateX(0)' : 'translateY(100%) rotateX(-90deg)';
      span.style.transformOrigin = '50% 0%';
      span.style.willChange = 'transform, opacity';
      if (textRef.current) {
        textRef.current.appendChild(span);
      }
      charSpans.push(span);
    });

    // Skip ScrollTrigger animations on mobile for better performance
    if (!isMobile) {
      // Create scroll-triggered animation for each character
      charSpans.forEach((span, index) => {
        const st = ScrollTrigger.create({
          trigger: container,
          start: "top bottom-=20%",
          end: "top center",
          onEnter: () => {
            gsap.to(span, {
              opacity: 1,
              y: 0,
              rotateX: 0,
              duration: 0.6,
              ease: "back.out(1.5)",
              delay: index * 0.03,
            });
          },
          onLeaveBack: () => {
            gsap.to(span, {
              opacity: 0,
              y: 100,
              rotateX: -90,
              duration: 0.4,
              delay: index * 0.02,
            });
          },
          toggleActions: "play reverse play reverse"
        });
        scrollTriggersRef.current.push(st);
      });
    }

    return () => {
      charSpans.forEach(span => span.remove());
      scrollTriggersRef.current.forEach(st => st.kill());
      scrollTriggersRef.current = [];
    };
  }, [text, isMobile]);

  return (
    <div ref={containerRef} className={`overflow-visible ${className}`}>
      <div ref={textRef} className="inline-block" />
    </div>
  );
};

const Hero: React.FC<{ currentSection: string; setCurrentSection?: (section: string) => void; locomotiveScroll?: any }> = ({ currentSection, setCurrentSection, locomotiveScroll }) => {
  const heroRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const previousSection = useRef<string | null>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  // Initialize animation states
  useEffect(() => {
    gsap.set([imageRef.current, textRef.current], {
      opacity: 0,
      y: 40,
      rotationX: 10
    });

    if (ctaRef.current) {
      const buttons = ctaRef.current.querySelectorAll('button');
      gsap.set(buttons, {
        opacity: 0,
        y: 40,
        rotationX: 10
      });
    }
  }, []);

  // 3D Effect on Mouse Move
  useEffect(() => {
    if (!imageContainerRef.current || !imageLoaded) return;

    const container = imageContainerRef.current;
    const image = imageRef.current?.querySelector('img');

    const handleMouseMove = (e: MouseEvent) => {
      if (!container || !image) return;

      const { left, top, width, height } = container.getBoundingClientRect();
      const x = (e.clientX - left) / width;
      const y = (e.clientY - top) / height;

      const rotateY = (x - 0.5) * 30;
      const rotateX = (0.5 - y) * 15;
      const translateX = (x - 0.5) * 20;
      const translateY = (y - 0.5) * 20;

      gsap.to(image, {
        rotationY: rotateY,
        rotationX: rotateX,
        x: translateX,
        y: translateY,
        transformPerspective: 1000,
        ease: "power1.out",
        duration: 0.5
      });
    };

    const handleMouseLeave = () => {
      if (!image) return;
      gsap.to(image, {
        rotationY: 0,
        rotationX: 0,
        x: 0,
        y: 0,
        duration: 1,
        ease: "elastic.out(1, 0.5)"
      });
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [imageLoaded]);

  // Animation effects
  useEffect(() => {
    if (animationRef.current) {
      animationRef.current.kill();
    }

    const buttons = ctaRef.current ? Array.from(ctaRef.current.querySelectorAll('button')) : [];

    if (currentSection === 'hero') {
      animationRef.current = gsap.timeline({
        defaults: {
          ease: "back.out(1.7)",
          duration: 0.8
        }
      });

      if (imageLoaded && imageRef.current) {
        animationRef.current.to(imageRef.current, {
          opacity: 1,
          y: 0,
          rotationX: 0,
          duration: 1
        });
      }

      if (textRef.current) {
        animationRef.current.to(textRef.current, {
          opacity: 1,
          y: 0,
          rotationX: 0,
          duration: 0.8
        }, imageLoaded ? "-=0.6" : "+=0.2");
      }

      if (buttons.length > 0) {
        animationRef.current.to(buttons, {
          opacity: 1,
          y: 0,
          rotationX: 0,
          stagger: 0.15,
          duration: 0.6
        }, "-=0.4");
      }

    } else if (previousSection.current === 'hero') {
      animationRef.current = gsap.timeline();

      const allElements = [imageRef.current, textRef.current, ...buttons].filter(Boolean);

      animationRef.current.to(allElements, {
        opacity: 0,
        y: -40,
        rotationX: -10,
        duration: 0.6,
        stagger: 0.05,
        ease: "power1.in"
      });
    }

    previousSection.current = currentSection;

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, [currentSection, imageLoaded]);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative min-h-screen flex items-center pt-20 snap-start overflow-visible"
    >
      {/* Background gradient removed - no pink overlay */}
      <div className="absolute inset-0 bg-transparent pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">

          {/* Profile Image with 3D Container */}
          <div
            ref={imageContainerRef}
            className="flex justify-center lg:justify-end order-1 lg:order-2"
          >
            <div ref={imageRef} className="transform-style-preserve-3d" data-buddy-perch="0.62,0.28">
              <img
                src={heroPic}
                alt="Subashini"
                onLoad={() => setImageLoaded(true)}
                className="w-48 sm:w-64 md:w-72 lg:w-80 xl:w-96 object-contain mx-auto"
                style={{
                  transformStyle: "preserve-3d",
                  willChange: "transform",
                }}
              />
            </div>
          </div>

          {/* Hero Text */}
          <div
            ref={textRef}
            className="text-center lg:text-left order-2 lg:order-1"
            style={{ opacity: 0 }}
          >
            <div className="space-y-3">
              <p className="text-xl sm:text-2xl text-pink-200 font-serif">
                Hello, I'm
              </p>
              <div className="relative inline-block lg:block" data-buddy-perch-text="0.4">
                {/* ScrollFloat animates each character with the shiny effect applied to each character */}
                <ScrollFloat
                  text="Subashini"
                  className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold font-cursive"
                />
              </div>
              <div className="h-1 w-24 bg-gradient-to-r from-pink-400 to-purple-200 mx-auto lg:mx-0 rounded-full" />
            </div>

            <div className="space-y-3 mt-4">
              <h4 className="text-2xl sm:text-3xl lg:text-4xl text-white font-serif">
                Creative Developer
              </h4>
              <p className="text-base sm:text-lg lg:text-xl text-pink-100 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Crafting beautiful digital experiences with a touch of magic ✨
              </p>
            </div>

            {/* CTA Buttons */}
            <div
              ref={ctaRef}
              className="flex flex-col sm:flex-row gap-4 pt-6 justify-center lg:justify-start"
            >
              <button
                className="group bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center gap-2 relative overflow-hidden"
                style={{
                  boxShadow: '8px 8px 16px rgba(0,0,0,0.2), -4px -4px 12px rgba(255,255,255,0.1), inset 1px 1px 2px rgba(255,255,255,0.3), inset -2px -2px 4px rgba(0,0,0,0.1)'
                }}
                onClick={() => {
                  const element = document.getElementById('projects');
                  if (element) {
                    if (setCurrentSection) {
                      setCurrentSection('projects');
                    }
                    window.dispatchEvent(new CustomEvent('buddy-nav', { detail: element.id })); // the 3D helper follows
                    scrollToElement(element);
                  }
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <FolderKanban size={18} className="relative z-10 group-hover:scale-110 transition-transform duration-300" />
                <span className="relative z-10">See My Projects</span>
              </button>

              <Magnet
                padding={60}
                magnetStrength={3}
                activeTransition="transform 0.2s cubic-bezier(0.2, 0.9, 0.4, 1.1)"
                inactiveTransition="transform 0.5s cubic-bezier(0.2, 0.9, 0.4, 1.1)"
              >
                <button
                  className="group border-2 border-purple-500/30 text-pink-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 hover:scale-105 hover:bg-purple-500/10 hover:border-purple-500/50 flex items-center gap-2 relative overflow-hidden"
                  style={{
                    boxShadow: '8px 8px 16px rgba(0,0,0,0.2), -4px -4px 12px rgba(255,255,255,0.05), inset 1px 1px 2px rgba(255,255,255,0.1), inset -2px -2px 4px rgba(0,0,0,0.1)'
                  }}
                  onClick={() => {
                    const element = document.getElementById('contact');
                    if (element) {
                      if (setCurrentSection) {
                        setCurrentSection('contact');
                      }
                      window.dispatchEvent(new CustomEvent('buddy-nav', { detail: element.id })); // the 3D helper follows
                      scrollToElement(element);
                    }
                  }}
                >
                  <Mail size={18} className="relative z-10 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                  <span className="relative z-10">Let's Talk</span>
                </button>
              </Magnet>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .rounded-2xl {
          border-radius: 1rem;
        }
        
        button {
          backdrop-filter: blur(10px);
          cursor: pointer;
        }
        
        button:active {
          transform: scale(0.98);
        }
        
        /* Style for each character in ScrollFloat */
        .inline-block span {
          display: inline-block;
          background: linear-gradient(135deg, #fe6ad9 0%, #f755b4 30%, #ffffff 50%, #f3e8ff 70%, #f9a8d4 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: shine 3s linear infinite;
        }
        
        @keyframes shine {
          0% {
            background-position: 0% center;
          }
          100% {
            background-position: 200% center;
          }
        }
        
        @media (max-width: 640px) {
          .font-cursive, .text-5xl {
            font-size: 2.5rem !important;
          }
        }
        
        @media (min-width: 641px) and (max-width: 768px) {
          .font-cursive, .text-6xl {
            font-size: 3.5rem !important;
          }
        }
        
        @media (min-width: 769px) and (max-width: 1024px) {
          .font-cursive, .text-7xl {
            font-size: 5rem !important;
          }
        }
      `}</style>
    </section>
  );
};

export default Hero;