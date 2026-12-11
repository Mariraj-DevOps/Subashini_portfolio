import React, { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ExternalLink, Github, Eye, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import zoomxImg from "../assets/img/zoomx.png";
import comingSoonImg from "../assets/img/comingsoon.jpg";

interface Project {
  title: string;
  description: string;
  image: string;
  year: string;
  category: string;
  technologies: string[];
  githubLink?: string;
  liveLink?: string;
}

const Projects: React.FC<{ currentSection: string }> = ({ currentSection }) => {
  const projectsRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const previousSection = useRef<string>('skills');
  const animationRef = useRef<gsap.core.Timeline | null>(null);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    gsap.set([titleRef.current, gridRef.current?.children], {
      opacity: 0,
      y: 30,
      scale: 0.95
    });
  }, []);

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

  useEffect(() => {
    if (animationRef.current) {
      animationRef.current.kill();
    }

    if (currentSection === 'projects') {
      animationRef.current = gsap.timeline({
        defaults: { ease: "sine.out" }
      });
      
      animationRef.current
        .to(titleRef.current, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          delay: previousSection.current === 'skills' ? 0.4 : 0.2
        })
        .to(gridRef.current?.children, {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: {
            each: 0.10,
            grid: "auto",
            from: "center"
          },
          duration: 0.4
        }, "-=0.6");
    } 
    else if (previousSection.current === 'projects') {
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
      setCurrentIndex(prev => Math.min(prev + 1, projects.length - 1));
    }
    
    if (isRightSwipe) {
      setCurrentIndex(prev => Math.max(prev - 1, 0));
    }
    
    setTouchStart(null);
    setTouchEnd(null);
  }, [touchStart, touchEnd, isMobile]);

  // Navigation handlers
  const nextSlide = () => {
    setCurrentIndex(prev => Math.min(prev + 1, projects.length - 1));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  };

  const projects: Project[] = [
    {
      title: "Zoomx Digital marketing",
      description:
        "A Digital marketing platform with AR try-on features and personalized recommendations.",
      image: zoomxImg,
      year: "2023",
      category: "Web Application",
      technologies: ["React", "Node.js", "Firebase"],
      liveLink: "https://www.zoomx.org",
    },
    {
      title: "Luna Diary",
      description:
        "A mood-tracking journal app with analytics and mindfulness exercises.",
      image: comingSoonImg,
      year: "2023",
      category: "Web App",
      technologies: ["Next.js", "TypeScript", "MongoDB"],
      githubLink: "#",
    },
    {
      title: "Floral Design System",
      description:
        "Design system and component library for consistent UI across products.",
      image: comingSoonImg,
      year: "2022",
      category: "Design System",
      technologies: ["React", "Storybook", "Figma"],
    },
    {
      title: "Petal E-commerce",
      description:
        "Sustainable flower delivery service with subscription model.",
      image: comingSoonImg,
      year: "2022",
      category: "Web Application",
      technologies: ["React", "Stripe", "MongoDB"],
    },
    {
      title: "Mindful Moments",
      description:
        "Meditation and wellness app with custom audio journeys.",
      image: comingSoonImg,
      year: "2021",
      category: "Mobile App",
      technologies: ["Flutter", "Firebase"],
    },
    {
      title: "Creative Portfolio",
      description:
        "Interactive portfolio for a fashion photographer.",
      image: comingSoonImg,
      year: "2021",
      category: "Website",
      technologies: ["GSAP", "Three.js", "React"],
    },
  ];

  const ProjectModal = ({ project, onClose }: { project: Project; onClose: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-gradient-to-br from-purple-900/80 to-pink-900/80 border border-white/20 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <h3 className="text-2xl font-bold text-white font-serif">{project.title}</h3>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-white text-2xl"
            >
              &times;
            </button>
          </div>
          
          <div className="relative rounded-xl overflow-hidden mb-6 h-64">
            <img 
              src={project.image} 
              alt={project.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
          
          <div className="flex gap-2 mb-4">
            <span className="px-3 py-1 bg-white/10 text-white rounded-full text-sm">
              {project.year}
            </span>
            <span className="px-3 py-1 bg-pink-500/20 text-pink-400 rounded-full text-sm">
              {project.category}
            </span>
          </div>
          
          <p className="text-gray-300 mb-6">{project.description}</p>
          
          <div className="flex flex-wrap gap-2 mb-8">
            {project.technologies.map((tech, index) => (
              <span key={index} className="px-3 py-1 bg-white/10 text-white rounded-full text-sm">
                {tech}
              </span>
            ))}
          </div>
          
          <div className="flex gap-4">
            {project.githubLink && project.githubLink !== '#' && (
              <a 
                href={project.githubLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              >
                <Github size={18} /> View Code
              </a>
            )}
            {project.liveLink && project.liveLink !== '#' && (
              <a 
                href={project.liveLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 rounded-lg transition-colors"
              >
                <ExternalLink size={18} /> Live Demo
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div 
      ref={projectsRef} 
      id="projects"
      className="min-h-screen py-20 snap-start overflow-hidden"
    >
      <div className="container mx-auto px-6">
        <div 
          ref={titleRef}
          className="text-center mb-12 md:mb-16"
          style={{ opacity: 0 }}
        >
          <h2 className="text-4xl md:text-5xl text-white font-serif mb-4">
            My Projects
          </h2>
          <div className="h-1 w-24 bg-gradient-to-r from-pink-400 to-purple-400 mx-auto mb-6 rounded-full" />
          <p className="text-gray-400 text-base md:text-lg max-w-2xl mx-auto px-4">
            A collection of my creative work and solutions
          </p>
        </div>

        {/* Desktop Grid View */}
        <div 
          ref={gridRef}
          className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {projects.map((project, index) => (
            <div
              key={index}
              className="group bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all duration-500 cursor-pointer"
              style={{ opacity: 0 }}
              onClick={() => {
                // Special handling only for Zoomx project
                if (project.title === "Zoomx Digital marketing") {
                  window.open("https://www.zoomx.org", "_blank", "noopener,noreferrer");
                } else {
                  setSelectedProject(index);
                }
              }}
            >
              <div className="relative overflow-hidden h-48">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                  <Sparkles className="absolute text-yellow-200 animate-pulse" size={20} />
                </div>
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full">
                  <span className="text-white text-xs">{project.year}</span>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-white group-hover:text-pink-300 transition-colors font-serif">
                    {project.title}
                  </h3>
                  <span className="px-2 py-1 bg-pink-500/20 text-pink-400 rounded text-xs">
                    {project.category}
                  </span>
                </div>
                
                <p className="text-gray-400 text-sm leading-relaxed">
                  {project.description}
                </p>
                
                <div className="flex flex-wrap gap-1">
                  {project.technologies.slice(0, 3).map((tech, techIndex) => (
                    <span
                      key={techIndex}
                      className="px-2 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-300 hover:bg-pink-500/20 hover:text-pink-300 transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Carousel View */}
                {/* Mobile Carousel View */}
        <div className="md:hidden">
          <div 
            ref={sliderRef}
            className="flex gap-8 transition-transform duration-500 ease-out cursor-grab active:cursor-grabbing px-2"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ 
              transform: `translateX(-${currentIndex * 100}%)`,
              width: `${projects.length * 100}%`
            }}
          >
            {projects.map((project, index) => (
              <div
                key={index}
                className="w-full flex-shrink-0 px-2"
                style={{ width: 'calc(100vw - 2rem)' }}
                onClick={() => {
                  // Special handling only for Zoomx project
                  if (project.title === "Zoomx Digital marketing") {
                    window.open("https://www.zoomx.org", "_blank", "noopener,noreferrer");
                  } else {
                    setSelectedProject(index);
                  }
                }}
              >
                <div className="group bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all duration-500 cursor-pointer h-full">
                  <div className="relative overflow-hidden h-48">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                      <Sparkles className="absolute text-yellow-200 animate-pulse" size={20} />
                    </div>
                    <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full">
                      <span className="text-white text-xs">{project.year}</span>
                    </div>
                  </div>
                  
                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-white group-hover:text-pink-300 transition-colors font-serif">
                        {project.title}
                      </h3>
                      <span className="px-2 py-1 bg-pink-500/20 text-pink-400 rounded text-xs">
                        {project.category}
                      </span>
                    </div>
                    
                    <p className="text-gray-400 text-sm leading-relaxed line-clamp-3">
                      {project.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-1">
                      {project.technologies.slice(0, 3).map((tech, techIndex) => (
                        <span
                          key={techIndex}
                          className="px-2 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Controls */}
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
              {projects.map((_, index) => (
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
              disabled={currentIndex === projects.length - 1}
              className="flex items-center justify-center w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-full disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/20 transition-all active:scale-95"
              aria-label="Next slide"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </div>

      {selectedProject !== null && (
        <ProjectModal 
          project={projects[selectedProject]} 
          onClose={() => setSelectedProject(null)} 
        />
      )}
    </div>
  );
};

export default Projects;