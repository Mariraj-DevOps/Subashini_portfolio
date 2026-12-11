import React, { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { BrainCircuit, Database, Code2, Wrench, ChevronLeft, ChevronRight } from 'lucide-react';

const Skills: React.FC<{ currentSection: string; setCurrentSection?: (section: string) => void; locomotiveScroll?: any }> = ({ currentSection, setCurrentSection, locomotiveScroll }) => {
  const skillsRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const previousSection = useRef<string>('about');
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const sliderAnimationRef = useRef<gsap.core.Tween | null>(null);
  const chipsAnimatedRef = useRef<boolean>(false);

  const [currentIndex, setCurrentIndex] = useState(0);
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

  // Animate the individual skill chips popping in, staggered per card
  const animateChips = useCallback(() => {
    const cards = gridRef.current ? Array.from(gridRef.current.children) : [];
    cards.forEach((card) => {
      const chips = card.querySelectorAll('.skill-chip');
      gsap.fromTo(
        chips,
        { opacity: 0, y: 8, scale: 0.85 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          stagger: 0.04,
          ease: 'back.out(1.7)',
          delay: 0.15
        }
      );
    });
  }, []);

  // Main animation logic
  useEffect(() => {
    if (animationRef.current) {
      animationRef.current.kill();
    }

    if (currentSection === 'skills') {
      animationRef.current = gsap.timeline({
        defaults: { ease: "power2.out" }
      });

      animationRef.current
        .to(titleRef.current, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.2,
          delay: 0
        })
        .to(gridRef.current ? Array.from(gridRef.current.children) : [], {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: {
            each: 0.05,
            grid: "auto",
            from: "center"
          },
          duration: 0.25
        }, "-=0.1")
        .call(() => {
          if (!chipsAnimatedRef.current) {
            chipsAnimatedRef.current = true;
            animateChips();
          }
        });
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
      chipsAnimatedRef.current = false;
    }

    previousSection.current = currentSection;

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, [currentSection, animateChips]);

  // Function to update slider position
  const updateSliderPosition = useCallback((index: number) => {
    if (!sliderRef.current || !isMobile) return;

    if (sliderAnimationRef.current) {
      sliderAnimationRef.current.kill();
    }

    const container = sliderRef.current.parentElement;
    if (!container) return;

    const containerWidth = container.clientWidth;
    const translateX = -(index * containerWidth);

    sliderAnimationRef.current = gsap.to(sliderRef.current, {
      x: translateX,
      duration: 0.4,
      ease: "power2.out",
      onComplete: () => {
        sliderAnimationRef.current = null;
      }
    });

    // Pop in the chips of the newly visible mobile card
    const card = sliderRef.current.children[index] as HTMLElement | undefined;
    if (card) {
      const chips = card.querySelectorAll('.skill-chip');
      gsap.fromTo(
        chips,
        { opacity: 0, y: 6, scale: 0.85 },
        { opacity: 1, y: 0, scale: 1, duration: 0.35, stagger: 0.03, ease: 'back.out(1.7)' }
      );
    }
  }, [isMobile]);

  // Update slider position when currentIndex changes
  useEffect(() => {
    updateSliderPosition(currentIndex);
  }, [currentIndex, updateSliderPosition]);

  // Navigation handlers
  const nextSlide = useCallback(() => {
    if (currentIndex < skillCategories.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex]);

  const prevSlide = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex]);

  const goToSlide = useCallback((index: number) => {
    if (index !== currentIndex && index >= 0 && index < skillCategories.length) {
      setCurrentIndex(index);
    }
  }, [currentIndex]);

  // Touch handlers for swipe
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = useCallback(() => {
    if (!touchStartX.current || !touchEndX.current) {
      touchStartX.current = null;
      touchEndX.current = null;
      return;
    }

    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (Math.abs(distance) >= minSwipeDistance) {
      if (distance > minSwipeDistance && currentIndex < skillCategories.length - 1) {
        nextSlide();
      } else if (distance < -minSwipeDistance && currentIndex > 0) {
        prevSlide();
      }
    }

    touchStartX.current = null;
    touchEndX.current = null;
  }, [currentIndex, nextSlide, prevSlide]);

  const skillCategories = [
    {
      icon: <BrainCircuit className="w-7 h-7" />,
      title: "AI / ML",
      accent: "from-purple-400 to-fuchsia-500",
      textAccent: "group-hover/chip:text-fuchsia-300",
      borderAccent: "hover:border-fuchsia-400/40",
      glow: "rgba(192,132,252,0.35)",
      skills: ["Python", "NumPy", "Pandas", "Matplotlib", "Power BI", "Tableau", "Data Virtualization", "Data Processing & Modeling"]
    },
    {
      icon: <Database className="w-7 h-7" />,
      title: "Database",
      accent: "from-sky-400 to-blue-500",
      textAccent: "group-hover/chip:text-sky-300",
      borderAccent: "hover:border-sky-400/40",
      glow: "rgba(56,189,248,0.35)",
      skills: ["MySQL", "MongoDB", "PostgreSQL"]
    },
    {
      icon: <Code2 className="w-7 h-7" />,
      title: "Programming & Web",
      accent: "from-emerald-400 to-teal-500",
      textAccent: "group-hover/chip:text-emerald-300",
      borderAccent: "hover:border-emerald-400/40",
      glow: "rgba(52,211,153,0.35)",
      skills: ["Python", "HTML", "CSS", "JavaScript", "React.js", "REST API"]
    },
    {
      icon: <Wrench className="w-7 h-7" />,
      title: "Tools",
      accent: "from-amber-400 to-orange-500",
      textAccent: "group-hover/chip:text-amber-300",
      borderAccent: "hover:border-amber-400/40",
      glow: "rgba(251,191,36,0.35)",
      skills: ["VS Code", "Advanced MS Excel", "MS Office", "Git & GitHub", "Google Colab"]
    }
  ];

  return (
    <div
      ref={skillsRef}
      className="min-h-screen py-20 snap-start overflow-hidden relative"
    >
      {/* Background Glow Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[600px] h-[600px] bg-sky-500/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div
          ref={titleRef}
          className="text-center mb-12 md:mb-16"
          style={{ opacity: 0 }}
        >
          <h2 className="text-4xl md:text-5xl text-white font-serif mb-4">
            My Skills
          </h2>
          <div className="h-1 w-24 bg-gradient-to-r from-purple-400 to-purple-600 mx-auto mb-6 rounded-full" />
          <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto px-4">
            Technologies and tools I work with to build data-driven, full-stack solutions
          </p>
        </div>

        {/* Desktop Grid View */}
        <div
          ref={gridRef}
          className="hidden md:grid md:grid-cols-2 gap-6 max-w-5xl mx-auto items-stretch"
        >
          {skillCategories.map((category, index) => (
            <div
              key={index}
              className="group relative flex flex-col h-full bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-7 hover:bg-white/10 hover:border-white/20 transition-all duration-500 cursor-pointer overflow-hidden"
              style={{ opacity: 0 }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = `0 20px 40px -15px ${category.glow}`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = `0 20px 40px -20px transparent`;
              }}
            >
              {/* Shimmer line on top */}
              <div className={`absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r ${category.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

              {/* Glass reflection effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              {/* Corner decoration */}
              <div className="absolute bottom-2 right-2 w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-full h-full border-b border-r border-white/40 rounded-br" />
              </div>

              <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className={`flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br ${category.accent} bg-opacity-20 text-white shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                  {category.icon}
                </div>
                <h3 className="text-lg font-semibold text-white font-serif">
                  {category.title}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2.5 content-start relative z-10">
                {category.skills.map((skill, skillIndex) => (
                  <span
                    key={skillIndex}
                    className={`skill-chip inline-flex items-center px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-gray-300 ${category.textAccent} ${category.borderAccent} hover:bg-white/10 hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap`}
                    style={{ opacity: 0 }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Carousel View */}
        <div className="md:hidden overflow-hidden">
          <div
            ref={sliderRef}
            className="flex items-stretch"
            style={{
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'nowrap'
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {skillCategories.map((category, index) => (
              <div
                key={index}
                className="flex-shrink-0 px-3"
                style={{ width: '100%', flex: '0 0 100%' }}
              >
                <div className="group relative flex flex-col h-full bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-5 transition-all duration-500">
                  {/* Shimmer line */}
                  <div className={`absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r ${category.accent} opacity-60`} />

                  <div className="flex items-center gap-3 mb-5">
                    <div className={`flex items-center justify-center w-11 h-11 rounded-lg bg-gradient-to-br ${category.accent} bg-opacity-20 text-white shrink-0`}>
                      {category.icon}
                    </div>
                    <h3 className="text-lg font-semibold text-white font-serif">
                      {category.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2 content-start">
                    {category.skills.map((skill, skillIndex) => (
                      <span
                        key={skillIndex}
                        className="skill-chip inline-flex items-center px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-gray-300 whitespace-nowrap"
                        style={{ opacity: index === currentIndex ? undefined : 0 }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-center mt-8 gap-6">
            <button
              onClick={prevSlide}
              disabled={currentIndex === 0}
              className={`flex items-center justify-center w-10 h-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-full transition-all active:scale-95 ${currentIndex === 0
                ? 'opacity-30 cursor-not-allowed'
                : 'hover:bg-purple-500/20 hover:border-purple-400/50'
                }`}
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>

            <div className="flex gap-2">
              {skillCategories.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`transition-all duration-300 ${index === currentIndex
                    ? 'w-6 h-2 bg-purple-400 rounded-full'
                    : 'w-2 h-2 bg-white/30 rounded-full hover:bg-white/50'
                    }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={nextSlide}
              disabled={currentIndex === skillCategories.length - 1}
              className={`flex items-center justify-center w-10 h-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-full transition-all active:scale-95 ${currentIndex === skillCategories.length - 1
                ? 'opacity-30 cursor-not-allowed'
                : 'hover:bg-purple-500/20 hover:border-purple-400/50'
                }`}
              aria-label="Next slide"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Skills;