import React, { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Code, Palette, Smartphone, Server, Database, Cpu, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRevealOnce } from '../lib/useRevealOnce';
import { useCarouselPosition, useIsMobile, useSwipe } from '../lib/carousel';

const Skills: React.FC<{ currentSection: string }> = ({ currentSection }) => {
  const titleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const isMobile = useIsMobile();
  const swipe = useSwipe(
    () => setCurrentIndex((prev) => Math.min(prev + 1, skillCategories.length - 1)),
    () => setCurrentIndex((prev) => Math.max(prev - 1, 0))
  );

  // Initial hidden state
  useLayoutEffect(() => {
    gsap.set([titleRef.current, ...Array.from(gridRef.current?.children || [])], {
      opacity: 0,
      y: 30,
      scale: 0.95,
    });
  }, []);

  // Entrance animation (plays once, content then stays visible)
  useRevealOnce(currentSection === 'skills', () =>
    gsap
      .timeline({ defaults: { ease: 'sine.out' } })
      .to(titleRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.4, delay: 0.2 })
      .to(
        gridRef.current?.children || [],
        { opacity: 1, y: 0, scale: 1, stagger: { each: 0.1, grid: 'auto', from: 'center' }, duration: 0.7 },
        '-=0.3'
      )
  );

  // Slide the mobile carousel
  useCarouselPosition(sliderRef, currentIndex, isMobile);

  // Navigation handlers
  const nextSlide = () => setCurrentIndex((prev) => Math.min(prev + 1, skillCategories.length - 1));
  const prevSlide = () => setCurrentIndex((prev) => Math.max(prev - 1, 0));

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
    <div className="section-padding min-h-screen overflow-hidden">
      <div className="section-container">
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
          className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {skillCategories.map((category, index) => (
            <div
              key={index}
              className="card-hover group bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8"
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
            className="flex gap-4 touch-pan-y"
            {...swipe}
          >
            {skillCategories.map((category, index) => (
              <div
                key={index}
                className="w-full flex-shrink-0"
                aria-hidden={index !== currentIndex}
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
              className="flex items-center justify-center w-12 h-12 bg-white/10 border border-white/20 rounded-full disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/20 transition-[background-color,transform,opacity] duration-300 active:scale-95"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>

            {/* Pagination Dots */}
            <div className="flex items-center gap-1">
              {skillCategories.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  aria-current={index === currentIndex ? 'true' : undefined}
                  aria-label={`Go to slide ${index + 1}`}
                  className="group flex h-8 items-center px-1"
                >
                  <span
                    className={`block h-2 rounded-full transition-[width,background-color] duration-300 ${index === currentIndex ? 'w-8 bg-pink-400' : 'w-2 bg-white/30 group-hover:bg-white/50'}`}
                  />
                </button>
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={nextSlide}
              disabled={currentIndex === skillCategories.length - 1}
              className="flex items-center justify-center w-12 h-12 bg-white/10 border border-white/20 rounded-full disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/20 transition-[background-color,transform,opacity] duration-300 active:scale-95"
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