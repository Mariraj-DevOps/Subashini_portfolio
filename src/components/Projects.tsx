import React, { useEffect, useRef, useState } from 'react';
import RevealHeading from './RevealHeading';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useBlurReveal } from '../hooks/useBlurReveal';
import { ExternalLink, Github, Images, X, ChevronLeft, ChevronRight, ArrowUpRight, LayoutList } from 'lucide-react';
import { COMPANY_PROJECTS, CANDRIX_URL } from '../data/company';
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


// Every project in one stack, in a sheet over the page
const ProjectList: React.FC<{
  kind: 'company' | 'personal';
  personal: Project[];
  onOpenGallery: (index: number) => void;
  galleryOpen: boolean;
  onClose: () => void;
}> = ({ kind, personal, onOpenGallery, galleryOpen, onClose }) => {
  const galleryRef = useRef(galleryOpen);
  galleryRef.current = galleryOpen;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !galleryRef.current) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    document.body.classList.add('modal-open', 'sheet-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open', 'sheet-open');
    };
  }, [onClose]);

  const company = kind === 'company';
  const btn = 'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blush';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-lenis-prevent
      className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center sm:p-6 bg-night/85 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={company ? 'Company projects' : 'Personal projects'}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', duration: 0.5, bounce: 0.15 }}
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto overscroll-contain rounded-t-2xl sm:rounded-2xl border border-white/10 bg-plum hide-scrollbar-mobile"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-plum/95 px-5 sm:px-8 py-4 backdrop-blur">
          <div>
            <p className="text-xs text-star">{company ? 'Candrix' : 'On my own'}</p>
            <h3 className="font-serif text-2xl text-mist">{company ? 'Company projects' : 'Personal projects'}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 items-center justify-center rounded-full text-haze transition-colors hover:bg-white/10 hover:text-mist"
          >
            <X size={22} />
          </button>
        </div>

        <ul className="divide-y divide-white/10">
          {(company ? COMPANY_PROJECTS : personal).map((p, i) => {
            const cp = company ? (p as (typeof COMPANY_PROJECTS)[number]) : null;
            const pp = company ? null : (p as Project);
            const cover = cp ? cp.images[0] : pp!.image;
            const shots = cp ? cp.images.length : (pp!.images || [pp!.image]).length;
            return (
              <li key={p.title} className="grid sm:grid-cols-[220px_1fr] gap-5 sm:gap-7 px-5 sm:px-8 py-7">
                <button
                  type="button"
                  onClick={() => (cp ? window.open(cp.link, '_blank', 'noopener,noreferrer') : onOpenGallery(i))}
                  className="group relative block aspect-[16/10] overflow-hidden rounded-lg border border-white/10 bg-night"
                  aria-label={cp ? `Read the ${p.title} case study` : `See screenshots of ${p.title}`}
                >
                  <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-night/80 px-2.5 py-1 text-[11px] text-mist">
                    {cp ? 'Case study' : `${shots} screenshots`}
                  </span>
                </button>
                <div>
                  <p className="text-sm text-star">{p.category}, {p.year}</p>
                  <h4 className="mt-1 font-serif text-2xl leading-snug text-mist">{p.title}</h4>
                  {cp ? (
                    // the short case: problem, what we built, result
                    <dl className="mt-3 space-y-2.5 text-[15px] leading-relaxed">
                      {([['The problem', cp.story.problem], ['What we built', cp.story.built], ['The result', cp.story.result]] as const).map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-xs uppercase tracking-wider text-star">{k}</dt>
                          <dd className="text-haze">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="mt-3 text-[15px] leading-relaxed text-haze">{p.description}</p>
                  )}
                  <p className="mt-3 text-sm text-mist/80">
                    <span className="text-haze">{cp ? 'What we delivered ' : 'Built with '}</span>
                    {(cp ? cp.delivered : pp!.technologies).join(', ')}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {cp && (
                      <a href={cp.link} target="_blank" rel="noopener noreferrer" className={`${btn} btn-royal bg-blush font-medium text-night hover:bg-[#f7bdd5]`}>
                        Read the case study <ArrowUpRight size={15} />
                      </a>
                    )}
                    {pp && (
                      <button type="button" onClick={() => onOpenGallery(i)} className={`${btn} btn-royal bg-blush font-medium text-night hover:bg-[#f7bdd5]`}>
                        <Images size={15} /> View screenshots
                      </button>
                    )}
                    {pp?.githubLink && (
                      <a href={pp.githubLink} target="_blank" rel="noopener noreferrer" className={`${btn} btn-gold-line border border-white/15 text-mist`}>
                        <Github size={15} /> Code on GitHub
                      </a>
                    )}
                    {pp?.liveLink && (
                      <a href={pp.liveLink} target="_blank" rel="noopener noreferrer" className={`${btn} btn-gold-line border border-white/15 text-mist`}>
                        <ExternalLink size={15} /> Open the app
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {company && (
          <p className="border-t border-white/10 px-5 sm:px-8 py-5 text-sm text-haze">
            More of our work is on the{' '}
            <a href={CANDRIX_URL} target="_blank" rel="noopener noreferrer" className="text-mist underline decoration-white/25 underline-offset-4 hover:text-blush">
              Candrix website
            </a>
            .
          </p>
        )}
      </motion.div>
    </motion.div>
  );
};

const Projects: React.FC<{ currentSection: string }> = () => {
  const projectsRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [openList, setOpenList] = useState<'company' | 'personal' | null>(null);



  // Soft blur-in as the title and each project card come onto the screen
  useBlurReveal(() => [titleRef.current, ...(gridRef.current ? Array.from(gridRef.current.querySelectorAll('[data-reveal]')) : [])]);

  // While scrolling: each pile of screenshots deals itself out into a fan, and the words drift
  // a little slower than the pictures (a soft depth effect). Tied to the scroll, so it plays back too.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    gsap.registerPlugin(ScrollTrigger);
    const fans = Array.from(grid.querySelectorAll<HTMLElement>('.shot-fan'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fans.forEach((f) => f.style.setProperty('--fan', '1'));
      return;
    }
    const ctx = gsap.context(() => {
      fans.forEach((fan) => {
        gsap.fromTo(fan, { '--fan': 0 }, {
          '--fan': 1,
          ease: 'none',
          scrollTrigger: { trigger: fan, start: 'top 92%', end: 'center 58%', scrub: 0.6 },
        });
      });
      grid.querySelectorAll<HTMLElement>('[data-drift]').forEach((col) => {
        gsap.fromTo(col, { y: 46 }, {
          y: -26,
          ease: 'none',
          scrollTrigger: { trigger: col.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        });
      });
    }, grid);
    return () => ctx.revert();
  }, []);

  // the screenshot pile leans towards the pointer
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--ry', '0deg');
    e.currentTarget.style.setProperty('--rx', '0deg');
  };

  const projects: Project[] = [
    {
      title: 'Taskflow',
      description:
        'A mobile app for teams to plan and track work. Tasks run through a distributed queue (pg-boss); workspaces and projects have role-based access, and members can message each other.',
      image: taskflow1,
      images: [taskflow1, taskflow2],
      year: '2026',
      category: 'Mobile app',
      technologies: ['React Native', 'Node.js', 'Supabase', 'Expo Go'],
      githubLink: 'https://github.com/Gnana-Subashini/Taskflow_MobileApp.git',
    },
    {
      title: 'ERP Attendance System',
      description:
        'An ERP system that keeps student records, staff details and daily attendance in one place, with role-based logins and email notifications, built on a REST API.',
      image: erp1,
      images: [erp1, erp2, erp3, erp4, erp5, erp6, erp7, erp8, erp9, erp10, erp11, erp12],
      year: '2026',
      category: 'Web app',
      technologies: ['React.js', 'TypeScript', 'PostgreSQL', 'Node.js', 'JWT', 'Express.js', 'bcrypt'],
      githubLink: 'https://github.com/Gnana-Subashini/ERP_Attendance.git',
    },
    
    {
      title: 'AI Image Sketch Generator',
      description:
        'Upload a photo and turn it into a sketch in the style you pick: anime, cartoon, oil painting and more. Uses the Gemini API with OpenCV and Pillow.',
      image: aiml1,
      images: [aiml1, aiml2, aiml3],
      year: '2025',
      category: 'AI web app',
      technologies: ['Python', 'Flask', 'OpenCV', 'Pillow', 'HTML'],
      githubLink: 'https://github.com/Gnana-Subashini/AI-ML-project.git',
    },
  ];

  const stacks = [
    {
      kind: 'company' as const,
      eyebrow: 'Candrix',
      title: 'Company projects',
      covers: COMPANY_PROJECTS.map((p) => p.images[0]),
      items: COMPANY_PROJECTS.map((p) => p.title),
    },
    {
      kind: 'personal' as const,
      eyebrow: 'On my own',
      title: 'Personal projects',
      covers: projects.map((p) => p.image),
      items: projects.map((p) => p.title),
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
        if (!document.body.classList.contains('sheet-open')) {
          document.body.style.overflow = '';
          document.body.classList.remove('modal-open');
        }
      };
    }, []);

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        data-lenis-prevent
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-night/85 backdrop-blur-md hide-scrollbar-mobile"
        onClick={handleBackdropClick}
        style={{ cursor: 'pointer', touchAction: 'none' }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="bg-plum border border-white/10 rounded-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
          style={{ cursor: 'default', touchAction: 'auto' }}
        >
          <div className="flex justify-between items-center p-4 sm:p-6 border-b border-white/10 shrink-0 sticky top-0 z-30 bg-plum/95 backdrop-blur-sm">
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
                          ? 'bg-blush w-6'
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
                  <span className="px-3 py-1 bg-blush/15 text-blush rounded-full text-sm">
                    {project.category}
                  </span>
                </div>

                <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
                  {project.description}
                </p>

                <div>
                  <h4 className="text-mist font-semibold mb-3">Built with</h4>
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
                      <span>Code on GitHub</span>
                    </a>
                  )}
                  {project.liveLink && (
                    <a
                      href={project.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-6 py-3 bg-blush hover:bg-[#f7bdd5] rounded-lg transition-colors duration-200 text-night font-medium flex-1 justify-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={20} />
                      <span>Open the app</span>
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
    <div ref={projectsRef} id="projects" className="md:min-h-screen py-24 md:py-28">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div ref={titleRef} className="max-w-xl mb-14 md:mb-20">
          <p className="eyebrow mb-4">III · Projects</p>
          <RevealHeading text="Selected *projects*" className="font-serif text-4xl sm:text-5xl md:text-6xl text-mist leading-[1.08]" />
          <div className="crest mt-5" aria-hidden="true"><img src="/brand/candrix-icon-reversed.svg" alt="" /></div>
          <p className="mt-5 text-haze text-base md:text-lg leading-relaxed">
            Client work we deliver at Candrix, and the apps I build on my own. Open a stack to see every project.
          </p>
        </div>

        <div ref={gridRef} className="grid md:grid-cols-2 gap-16 md:gap-12 lg:gap-16">
          {stacks.map((st) => (
            <article key={st.kind} data-reveal className="min-w-0">
              {/* the projects piled like prints; scrolling deals them out, hover spreads them, click opens the list */}
              <button
                type="button"
                onClick={() => setOpenList(st.kind)}
                onPointerMove={tilt}
                onPointerLeave={untilt}
                aria-label={`Open ${st.title.toLowerCase()}`}
                className="shot-fan group relative block w-[90%] mx-auto md:w-full aspect-[16/11] rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-blush"
              >
                {st.covers
                  .map((src, k) => ({ src, k }))
                  .reverse()
                  .map(({ src, k }) => (
                    <img
                      key={k}
                      src={src}
                      alt=""
                      loading="lazy"
                      draggable={false}
                      className={`shot shot-${k} absolute inset-0 w-full h-full object-cover object-top rounded-xl border border-white/10 bg-plum`}
                    />
                  ))}
                <span className="absolute top-4 right-4 z-10 rounded-full bg-night/80 backdrop-blur px-3 py-1 text-xs text-mist">
                  {st.items.length} projects
                </span>
              </button>

              <div className="mt-10">
                <p className="text-sm text-star">{st.eyebrow}</p>
                <h3 className="mt-1.5 font-serif text-3xl md:text-[34px] leading-tight text-mist">{st.title}</h3>
                <ul className="mt-5 border-t border-white/10">
                  {st.items.map((name) => (
                    <li key={name} className="flex items-center gap-3 border-b border-white/10 py-3 text-[15px] text-mist/85">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-star" aria-hidden="true" />
                      <span className="truncate">{name}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setOpenList(st.kind)}
                  className="btn-royal mt-7 inline-flex items-center gap-2 rounded-full bg-blush px-5 py-2.5 text-sm font-medium text-night transition-colors hover:bg-[#f7bdd5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blush"
                >
                  <LayoutList size={16} />
                  View all {st.items.length}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {openList && (
              <ProjectList
                kind={openList}
                personal={projects}
                onOpenGallery={(i) => setSelectedProject(i)}
                galleryOpen={selectedProject !== null}
                onClose={() => setOpenList(null)}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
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
