import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ExternalLink, Github, Eye, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import zoomxImg from '../assets/img/zoomx.png';
import taskflow1 from '../assets/project/taskflow1.jpeg';
import taskflow2 from '../assets/project/taskflow2.jpeg';
import erp1 from '../assets/project/erp1.webp';
import erp2 from '../assets/project/erp2.webp';
import erp3 from '../assets/project/erp3.webp';
import erp4 from '../assets/project/erp4.webp';
import erp5 from '../assets/project/erp5.webp';
import erp6 from '../assets/project/erp6.webp';
import erp7 from '../assets/project/erp7.webp';
import erp8 from '../assets/project/erp8.webp';
import erp9 from '../assets/project/erp9.webp';
import erp10 from '../assets/project/erp10.webp';
import erp11 from '../assets/project/erp11.webp';
import erp12 from '../assets/project/erp12.webp';
import ration1 from '../assets/project/ration1.webp';
import ration2 from '../assets/project/ration2.webp';
import ration3 from '../assets/project/ration3.webp';
import ration4 from '../assets/project/ration4.webp';
import ration5 from '../assets/project/ration5.webp';
import ration6 from '../assets/project/ration6.webp';
import hotel from '../assets/project/hotel.webp';
import hotel0 from '../assets/project/hotel0.webp';
import hotel1 from '../assets/project/hotel1.webp';
import hotel2 from '../assets/project/hotel2.png';
import hotel3 from '../assets/project/hotel3.png';
import hotel4 from '../assets/project/hotel4.png';
import aiml1 from '../assets/project/aiml1.webp';
import aiml2 from '../assets/project/aiml2.webp';
import aiml3 from '../assets/project/aiml3.webp';

interface Project {
  title: string;
  description: string;
  image: string;
  year: string;
  category: string;
  technologies: string[];
  githubLink?: string;
  liveLink?: string;
  images?: string[];
}

const ZOOMX_INDEX = 2;

const ProjectCarousel: React.FC<{ projects: Project[]; onProjectClick: (index: number) => void }> = ({
  projects,
  onProjectClick,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentProject = projects[currentIndex];

  const nextProject = () => {
    setCurrentIndex((prev) => (prev + 1) % projects.length);
  };

  const prevProject = () => {
    setCurrentIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };

  const handleCardClick = () => {
    onProjectClick(currentIndex);
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      <div
        className="group bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden cursor-pointer hover:bg-white/10 transition-all duration-300"
        onClick={handleCardClick}
      >
        <div className="relative h-48 overflow-hidden">
          <img
            src={currentProject.image}
            alt={currentProject.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full">
            <span className="text-white text-xs">{currentProject.year}</span>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
            <Eye className="text-white w-8 h-8" />
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-white group-hover:text-pink-300 transition-colors font-serif">
              {currentProject.title}
            </h3>
            <span className="px-2 py-1 bg-pink-500/20 text-pink-400 rounded text-xs">
              {currentProject.category}
            </span>
          </div>

          <p className="text-gray-400 text-sm leading-relaxed line-clamp-3">
            {currentProject.description}
          </p>

          <div className="flex flex-wrap gap-1">
            {currentProject.technologies.slice(0, 3).map((tech, techIndex) => (
              <span
                key={techIndex}
                className="px-2 py-1 bg-white/5 border border-white/10 rounded text-xs text-gray-400"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            {currentProject.githubLink && (
              <a
                href={currentProject.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-200 text-white text-sm flex-1 justify-center border border-white/20"
                onClick={(e) => e.stopPropagation()}
              >
                <Github size={16} />
                <span>Code</span>
              </a>
            )}
            {currentProject.liveLink && (
              <a
                href={currentProject.liveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 rounded-lg transition-all duration-200 text-white text-sm flex-1 justify-center border border-pink-400"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink size={16} />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-6">
        <button
          onClick={(e) => {
            e.stopPropagation();
            prevProject();
          }}
          className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-all duration-200 backdrop-blur-sm border border-white/20"
          aria-label="Previous project"
          type="button"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="flex gap-2">
          {projects.map((_, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(index);
              }}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${
                index === currentIndex ? 'bg-pink-400 scale-125' : 'bg-white/30 hover:bg-white/50'
              }`}
              aria-label={`Go to project ${index + 1}`}
              type="button"
            />
          ))}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            nextProject();
          }}
          className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition-all duration-200 backdrop-blur-sm border border-white/20"
          aria-label="Next project"
          type="button"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};

const Projects: React.FC<{ currentSection: string }> = ({ currentSection }) => {
  const projectsRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const previousSection = useRef<string>('skills');
  const animationRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    gsap.set([titleRef.current, gridRef.current?.children], {
      opacity: 0,
      y: 50,
      rotationY: 15,
    });
  }, []);

  useEffect(() => {
    if (animationRef.current) {
      animationRef.current.kill();
    }

    if (currentSection === 'projects') {
      animationRef.current = gsap.timeline({
        defaults: { ease: 'back.out(1.7)' },
      });

      animationRef.current
        .to(titleRef.current, {
          opacity: 1,
          y: 0,
          rotationY: 0,
          duration: 1,
          delay: previousSection.current === 'skills' ? 0.4 : 0.2,
        })
        .to(
          gridRef.current?.children,
          {
            opacity: 1,
            y: 0,
            rotationY: 0,
            stagger: {
              each: 0.15,
              grid: 'auto',
              from: 'center',
            },
            duration: 0.8,
          },
          '-=0.5'
        );
    } else if (previousSection.current === 'projects') {
      animationRef.current = gsap.timeline();
      animationRef.current.to([titleRef.current, gridRef.current?.children], {
        opacity: 0,
        y: -50,
        rotationY: -15,
        duration: 0.6,
        stagger: 0.05,
        ease: 'power1.in',
      });
    }

    previousSection.current = currentSection;

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, [currentSection]);

  const projects: Project[] = [
    {
      title: 'Task-flow Mobile App',
      description:
        'Developed a Mobile-App based Distributed Task Queue System (Taskflow) with (Pgboss) queue processing. With RBAC based Workspace and project creation with messaging features',
      image: taskflow1,
      images: [taskflow1, taskflow2],
      year: '2026',
      category: 'Mobile Application',
      technologies: ['React Native', 'Nodejs', 'Supabase', 'Expogo'],
      githubLink: 'https://github.com/Gnana-Subashini/Taskflow_MobileApp.git',
    },
    {
      title: 'ERP Based Attendance System',
      description:
        "Developed a ERP system to manage student records and staff information with ERP based Attendance System with React.js , Node.js and PostgreSQL and REST API's. With RBAC login & Mail services.",
      image: erp1,
      images: [erp1, erp2, erp3, erp4, erp5, erp6, erp7, erp8, erp9, erp10, erp11, erp12],
      year: '2026',
      category: 'Web Application',
      technologies: ['React.js', 'TypeScript', 'PostgreSQL', 'Node.js', 'JWT', 'Express.js', 'bcrypt'],
      githubLink: 'https://github.com/Gnana-Subashini/ERP_Attendance.git',
    },
    
    {
      title: 'AI/ML Image Sketch generator ',
      description:
        'AI/ML based Image Sketch generator with different styles like anime, cartoon, oil painting,etc using gemini API key.',
      image: aiml1,
      images: [aiml1, aiml2, aiml3],
      year: '2025',
      category: 'Website',
      technologies: ['Html', 'python flask', 'pillow', 'opencv'],
      githubLink: 'https://github.com/Gnana-Subashini/AI-ML-project.git',
    },
  ];

  const handleProjectClick = (index: number) => {
    if (index === ZOOMX_INDEX && projects[ZOOMX_INDEX].liveLink) {
      window.open(projects[ZOOMX_INDEX].liveLink, '_blank', 'noopener,noreferrer');
    } else {
      setSelectedProject(index);
    }
  };

  const ProjectModal = ({ project, onClose }: { project: Project; onClose: () => void }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const images = project.images || [project.image];
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    const nextImage = () => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = () => {
      setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const goToImage = (index: number) => {
      setCurrentIndex(index);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
      if (!touchStartRef.current) return;

      const deltaX = e.changedTouches[0].clientX - touchStartRef.current.x;
      const deltaY = e.changedTouches[0].clientY - touchStartRef.current.y;

      if (Math.abs(deltaX) > 50 && Math.abs(deltaY) < 100) {
        if (deltaX > 0) {
          prevImage();
        } else {
          nextImage();
        }
      }

      touchStartRef.current = null;
    };

    const handleCloseModal = () => {
      onClose();
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        handleCloseModal();
      }
    };

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') handleCloseModal();
        if (e.key === 'ArrowLeft') prevImage();
        if (e.key === 'ArrowRight') nextImage();
      };

      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      document.body.classList.add('modal-open');

      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
        document.body.classList.remove('modal-open');
      };
    }, []);

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md hide-scrollbar-mobile"
        onClick={handleBackdropClick}
        style={{ cursor: 'pointer', touchAction: 'none' }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="bg-black/90 border border-white/20 rounded-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
          style={{ cursor: 'default', touchAction: 'auto' }}
        >
          <div className="flex justify-between items-center p-4 sm:p-6 border-b border-white/10 shrink-0 sticky top-0 z-30 bg-black/95 backdrop-blur-sm">
            <h3 className="text-xl sm:text-2xl font-bold text-white pr-4 line-clamp-2 font-serif">
              {project.title}
            </h3>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleCloseModal();
              }}
              className="text-gray-400 hover:text-white active:text-white transition-colors p-2 rounded-lg hover:bg-white/10 active:bg-white/20 min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 relative z-40 touch-manipulation"
              aria-label="Close modal"
              type="button"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-y-auto lg:overflow-hidden hide-scrollbar-mobile">
            <div
              className="lg:w-2/3 p-6 flex flex-col"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="relative flex-1 bg-black/50 rounded-xl overflow-hidden min-h-[240px]">
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, x: 100 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full flex items-center justify-center p-4"
                >
                  <img
                    src={images[currentIndex]}
                    alt={`${project.title} - Image ${currentIndex + 1}`}
                    className="max-w-full max-h-full object-contain rounded-lg"
                    draggable={false}
                  />
                </motion.div>

                {images.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 active:bg-black/70 text-white p-3 rounded-full transition-all duration-200 backdrop-blur-sm border border-white/20 hidden sm:flex touch-manipulation"
                      aria-label="Previous image"
                      type="button"
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 active:bg-black/70 text-white p-3 rounded-full transition-all duration-200 backdrop-blur-sm border border-white/20 hidden sm:flex touch-manipulation"
                      aria-label="Next image"
                      type="button"
                    >
                      <ChevronRight size={24} />
                    </button>
                  </>
                )}

                {images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-1 sm:hidden">
                    <span className="text-white/60 text-xs">← Swipe →</span>
                  </div>
                )}

                <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm backdrop-blur-sm border border-white/20">
                  {currentIndex + 1} / {images.length}
                </div>
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 mt-4 justify-center overflow-x-auto pb-2 px-2 hide-scrollbar-mobile">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      onClick={(e) => {
                        e.stopPropagation();
                        goToImage(index);
                      }}
                      className={`min-w-[8px] h-2 rounded-full transition-all duration-200 touch-manipulation ${
                        index === currentIndex
                          ? 'bg-pink-400 w-6'
                          : 'bg-white/30 hover:bg-white/50 w-2'
                      }`}
                      aria-label={`Go to image ${index + 1}`}
                      type="button"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="lg:w-1/3 p-6 border-l border-white/10 overflow-y-auto hide-scrollbar-mobile">
              <div className="space-y-6">
                <div className="flex gap-2 flex-wrap">
                  <span className="px-3 py-1 bg-white/10 text-white rounded-full text-sm">
                    {project.year}
                  </span>
                  <span className="px-3 py-1 bg-pink-500/20 text-pink-400 rounded-full text-sm">
                    {project.category}
                  </span>
                </div>

                <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
                  {project.description}
                </p>

                <div>
                  <h4 className="text-white font-semibold mb-3">Technologies Used</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech, index) => (
                      <span
                        key={index}
                        className="px-3 py-2 bg-white/10 text-white rounded-lg text-sm border border-white/10 hover:bg-white/20 transition-colors"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-4 flex-col sm:flex-row">
                  {project.githubLink && (
                    <a
                      href={project.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 active:bg-white/30 rounded-lg transition-all duration-200 text-white flex-1 justify-center border border-white/20 hover:border-white/40"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Github size={20} />
                      <span>View Code</span>
                    </a>
                  )}
                  {project.liveLink && (
                    <a
                      href={project.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-3 bg-pink-500 hover:bg-pink-600 active:bg-pink-700 rounded-lg transition-all duration-200 text-white flex-1 justify-center border border-pink-400 hover:border-pink-300"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={20} />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div
      ref={projectsRef}
      id="projects"
      className="min-h-screen py-20 snap-start"
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div className="container mx-auto px-4 sm:px-6">
        <div
          ref={titleRef}
          data-animate
          className="text-center mb-16"
          style={{ transform: 'translateZ(60px)' }}
        >
          <h2
            className="text-4xl sm:text-5xl font-serif text-white mb-4"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            My Projects
          </h2>
          <div
            className="h-1 w-24 bg-gradient-to-r from-pink-400 to-purple-400 mx-auto mb-6 rounded-full"
            style={{ transform: 'translateZ(40px)' }}
          />
          <p
            className="text-gray-400 text-lg max-w-2xl mx-auto px-4"
            style={{ transform: 'translateZ(20px)' }}
          >
            A collection of my creative work and solutions
          </p>
        </div>

        {isMobile ? (
          <div className="px-4">
            <ProjectCarousel projects={projects} onProjectClick={handleProjectClick} />
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 px-4"
            style={{ perspective: '1200px' }}
          >
            {projects.map((project, index) => (
              <div
                key={index}
                data-animate
                className="project-card group bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all duration-500 cursor-pointer"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `translateZ(${index % 2 === 0 ? 20 : 40}px)`,
                  transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                onClick={() => handleProjectClick(index)}
              >
                <div className="relative overflow-hidden" style={{ transformStyle: 'preserve-3d' }}>
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-700"
                    style={{ transform: 'translateZ(30px)' }}
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center"
                    style={{ transform: 'translateZ(20px)' }}
                  >
                    <Eye className="text-white w-8 h-8" />
                  </div>
                  <div
                    className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full"
                    style={{ transform: 'translateZ(50px)' }}
                  >
                    <span className="text-white text-xs">{project.year}</span>
                  </div>
                </div>

                <div className="p-6 space-y-4" style={{ transform: 'translateZ(30px)' }}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-white group-hover:text-pink-300 transition-colors font-serif">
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
                        className="px-2 py-1 bg-white/5 border border-white/10 rounded text-xs text-gray-400 hover:bg-pink-500/20 hover:text-pink-300 transition-colors"
                        style={{
                          transform: `translateZ(${techIndex * 5}px)`,
                          transition: 'transform 0.3s ease',
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedProject !== null && (
              <ProjectModal
                project={projects[selectedProject]}
                onClose={() => setSelectedProject(null)}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};

export default Projects;
