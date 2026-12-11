import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Download, Mail, FolderKanban } from 'lucide-react';
import heroPic from "../assets/img/heropic2.png";

const Hero: React.FC<{ currentSection: string }> = ({ currentSection }) => {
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
    gsap.set([imageRef.current, textRef.current, ...Array.from(ctaRef.current?.children || [])], {
      opacity: 0,
      y: 40,
      rotationX: 10
    });
  }, []);

  // 3D Effect on Mouse Move
  useEffect(() => {
    if (!imageContainerRef.current) return;

    const container = imageContainerRef.current;
    const image = imageRef.current?.querySelector('img');

    const handleMouseMove = (e: MouseEvent) => {
      if (!container || !image) return;

      const { left, top, width, height } = container.getBoundingClientRect();
      const x = (e.clientX - left) / width;
      const y = (e.clientY - top) / height;
      
      // Calculate rotation values (limited to 15 degrees)
      const rotateY = (x - 0.5) * 30; // -15 to 15 degrees
      const rotateX = (0.5 - y) * 15; // -7.5 to 7.5 degrees
      
      // Calculate slight position shift for parallax effect
      const translateX = (x - 0.5) * 20;
      const translateY = (y - 0.5) * 20;
      
      // Apply the transformations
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
    // Clean up any existing animations
    if (animationRef.current) {
      animationRef.current.kill();
    }

    const elements = [
      imageRef.current,
      textRef.current,
      ...Array.from(ctaRef.current?.children || [])
    ].filter(Boolean);

    if (currentSection === 'hero') {
      // Create entrance animation timeline
      animationRef.current = gsap.timeline({
        defaults: {
          ease: "back.out(1.7)",
          duration: 0.8
        }
      });

      // Image animation (only if loaded)
      if (imageLoaded) {
        animationRef.current.to(imageRef.current, {
          opacity: 1,
          y: 0,
          rotationX: 0,
          duration: 1
        });
      }

      // Text content animation
      animationRef.current.to(textRef.current, {
        opacity: 1,
        y: 0,
        rotationX: 0,
        duration: 0.8
      }, imageLoaded ? "-=0.6" : "+=0.2");

      // CTA buttons animation with stagger
      animationRef.current.to(ctaRef.current?.children, {
        opacity: 1,
        y: 0,
        rotationX: 0,
        stagger: 0.15,
        duration: 0.6
      }, "-=0.4");

    } else if (previousSection.current === 'hero') {
      // Exit animation
      animationRef.current = gsap.timeline();
      animationRef.current.to(elements, {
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
      className="relative min-h-screen flex items-center pt-20 snap-start"
    >
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-3 gap-12 items-center">
          
          {/* Profile Image with 3D Container */}
          <div
            ref={imageContainerRef}
            className="flex justify-center lg:justify-start"
          >
            <div ref={imageRef} className="transform-style-preserve-3d">
              <img
                src={heroPic}   // ✅ FIXED
                alt="Subashini"
                onLoad={() => setImageLoaded(true)}
                className="w-48 sm:w-64 md:w-80 lg:w-96 object-contain transition-opacity duration-500"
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
            className="text-center lg:text-left space-y-6"
            style={{ opacity: 0 }} // Initial state for animation
          >
            <div className="space-y-4">
              <p className="text-2xl text-pink-200 font-serif">
                Hello, I'm
              </p>
              <h1 className="text-6xl md:text-9xl font-bold text-white font-cursive">
                Subashini
              </h1>
              <div className="h-1 w-24 bg-gradient-to-r from-pink-400 to-purple-400 mx-auto lg:mx-0 rounded-full" />
            </div>

            <div className="space-y-4">
              <h4 className="text-4xl text-white font-serif">
                Creative Developer
              </h4>
              <p className="text-xl text-pink-100 leading-relaxed max-w-lg">
                Crafting beautiful digital experiences with a touch of magic ✨
              </p>
            </div>

            {/* CTA Buttons */}
            <div 
              ref={ctaRef}
              className="flex flex-col sm:flex-row gap-4 pt-6"
            >
              <button 
                className="group bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-full font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-pink-500/30 flex items-center gap-2"

                style={{ opacity: 0 }}
                onClick={() => {
                  document.getElementById('projects')?.scrollIntoView({ 
                    behavior: 'smooth' 
                  });
                }}
              >
                <FolderKanban size={18} className="group-hover:animate-pulse" />
                See My Projects
              </button>
              <button 
                className="group border-2 border-purple-500/30 text-pink-400 px-6 py-3 rounded-full font-medium transition-all duration-300 hover:bg-purple-500/10 hover:scale-[1.03] flex items-center gap-2 font-cinzeln animate-bounce"
                style={{ opacity: 0 }}
                onClick={() => {
                  document.getElementById('contact')?.scrollIntoView({ 
                    behavior: 'smooth' 
                  });
                }}
              >
                <Mail size={18} className="group-hover:animate-pulse"/>
                Let's Talk
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;