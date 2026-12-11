import React, { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { Code, Palette, Smartphone, Server, Database, Cpu, ChevronLeft, ChevronRight } from 'lucide-react';

const Skills: React.FC<{ currentSection: string }> = ({ currentSection }) => {
  const skillsRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const previousSection = useRef<string>('about');
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Animation setup
  useEffect(() => {
    gsap.set([titleRef.current, gridRef.current?.children], {
      opacity: 0,
      y: 30,
      scale: 0.95
    });
  }, []);

  // Main animation logic
  useEffect(() => {
    if (animationRef.current) {
      animationRef.current.kill();
    }

    if (currentSection === 'skills') {
      animationRef.current = gsap.timeline({
        defaults: { ease: "sine.out" }
      });
      
      animationRef.current
        .to(titleRef.current, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.2,
          delay: previousSection.current === 'about' ? 0.4 : 0.2
        })
        .to(gridRef.current?.children, {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: {
            each: 0.15,
            grid: "auto",
            from: "center"
          },
          duration: 0.8
        }, "-=0.5");
    } 
    else if (previousSection.current === 'skills') {
      animationRef.current = gsap.timeline();
      animationRef.current.to([titleRef.current, gridRef.current?.children], {
        opacity: 0,
        y: 30,
        scale: 0.95,
        duration: 0.6,
        stagger: 0.05,
        ease: "sine.in"
      });
    }

    previousSection.current = currentSection;

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, [currentSection]);

  // Update slider position when currentIndex changes
  useEffect(() => {
    if (sliderRef.current && isMobile) {
      const cardWidth = sliderRef.current.children[0]?.clientWidth || 0;
      const gap = 32; // 8 * 4 (gap-8 = 32px)
      const translateX = -(currentIndex * (cardWidth + gap));
      
      gsap.to(sliderRef.current, {
        x: translateX,
        duration: 0.5,
        ease: "power3.out"
      });
    }
  }, [currentIndex, isMobile]);

  // Touch handlers for swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return;
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isMobile) return;
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd || !isMobile) return;
    
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;
    
    if (Math.abs(distance) < minSwipeDistance) return;
    
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe) {
      setCurrentIndex(prev => Math.min(prev + 1, skillCategories.length - 1));
    }
    
    if (isRightSwipe) {
      setCurrentIndex(prev => Math.max(prev - 1, 0));
    }
    
    setTouchStart(null);
    setTouchEnd(null);
  }, [touchStart, touchEnd, isMobile]);

  // Navigation handlers
  const nextSlide = () => {
    setCurrentIndex(prev => Math.min(prev + 1, skillCategories.length - 1));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  };

  const skillCategories = [
    {
      icon: <Code className="w-8 h-8 text-pink-400" />,
      title: "Frontend",
      skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "GSAP", "Framer Motion"]
    },
    {
      icon: <Server className="w-8 h-8 text-purple-400" />,
      title: "Backend",
      skills: ["Node.js", "Express", "GraphQL", "REST APIs", "Python", "Django"]
    },
    {
      icon: <Database className="w-8 h-8 text-blue-400" />,
      title: "Database",
      skills: ["MongoDB", "PostgreSQL", "Firebase", "Prisma", "TypeORM"]
    },
    {
      icon: <Smartphone className="w-8 h-8 text-green-400" />,
      title: "Mobile",
      skills: ["React Native", "Flutter", "Swift", "Kotlin", "Expo"]
    },
    {
      icon: <Cpu className="w-8 h-8 text-yellow-400" />,
      title: "DevOps",
      skills: ["Docker", "AWS", "CI/CD", "GitHub Actions", "NGINX"]
    },
    {
      icon: <Palette className="w-8 h-8 text-red-400" />,
      title: "Design",
      skills: ["Figma", "Adobe XD", "UI/UX", "Motion Design", "Prototyping"]
    }
  ];

  return (
    <div 
      ref={skillsRef} 
      className="min-h-screen py-20 snap-start overflow-hidden"
    >
      <div className="container mx-auto px-6">
        <div 
          ref={titleRef}
          className="text-center mb-12 md:mb-16"
          style={{ opacity: 0 }}
        >
          <h2 className="text-4xl md:text-5xl text-white font-serif mb-4">
            My Skills
          </h2>
          <div className="h-1 w-24 bg-gradient-to-r from-pink-400 to-purple-400 mx-auto mb-6 rounded-full" />
          <p className="text-gray-400 text-base md:text-lg max-w-2xl mx-auto px-4">
            Technologies and tools I work with to create magical experiences
          </p>
        </div>

        {/* Desktop Grid View */}
        <div 
          ref={gridRef}
          className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {skillCategories.map((category, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-500 group cursor-pointer"
              style={{ opacity: 0 }}
            >
              <div className="text-pink-400 mb-4 group-hover:scale-110 transition-transform duration-300">
                {category.icon}
              </div>
              <h3 className="text-xl font-semibold text-white mb-4 font-serif">
                {category.title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill, skillIndex) => (
                  <span
                    key={skillIndex}
                    className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-sm text-gray-300 hover:bg-pink-500/20 hover:text-pink-300 transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Carousel View */}
        <div className="md:hidden">
          <div 
            ref={sliderRef}
            className="flex gap-8 transition-transform duration-500 ease-out cursor-grab active:cursor-grabbing"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ 
              transform: `translateX(-${currentIndex * 100}%)`,
              width: `${skillCategories.length * 100}%`
            }}
          >
            {skillCategories.map((category, index) => (
              <div
                key={index}
                className="w-full flex-shrink-0 px-4"
                style={{ width: 'calc(100vw - 3rem)' }}
              >
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 h-full">
                  <div className="text-pink-400 mb-4">
                    {category.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-4 font-serif">
                    {category.title}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill, skillIndex) => (
                      <span
                        key={skillIndex}
                        className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-sm text-gray-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Controls (Moved to bottom) */}
          <div className="flex items-center justify-center mt-8 gap-6">
            {/* Previous Button */}
            <button
              onClick={prevSlide}
              disabled={currentIndex === 0}
              className="flex items-center justify-center w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-full disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/20 transition-all active:scale-95"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>

            {/* Pagination Dots */}
            <div className="flex gap-3">
              {skillCategories.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`transition-all ${index === currentIndex ? 'w-8 h-2 bg-pink-400 rounded-full' : 'w-2 h-2 bg-white/30 rounded-full hover:bg-white/50'}`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={nextSlide}
              disabled={currentIndex === skillCategories.length - 1}
              className="flex items-center justify-center w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-full disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/20 transition-all active:scale-95"
              aria-label="Next slide"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Skills;