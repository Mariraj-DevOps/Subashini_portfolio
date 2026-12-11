import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { User, Briefcase, GraduationCap, Heart } from "lucide-react";

// ✅ VITE-SAFE IMAGE IMPORT (NO 404 ON VERCEL)
import aboutPic from "../assets/img/aboutpic1.png";

interface AboutProps {
  currentSection: string;
}

const About: React.FC<AboutProps> = ({ currentSection }) => {
  const aboutRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const previousSection = useRef<string>("hero");
  const animationRef = useRef<gsap.core.Timeline | null>(null);

  // Initial hidden state
  useEffect(() => {
    gsap.set(
      [
        imageRef.current,
        contentRef.current,
        ...(cardsRef.current?.children
          ? Array.from(cardsRef.current.children)
          : []),
      ],
      {
        opacity: 0,
        y: 30,
        scale: 0.95,
      }
    );
  }, []);

  // Section animation control
  useEffect(() => {
    if (animationRef.current) {
      animationRef.current.kill();
    }

    const cards = cardsRef.current
      ? Array.from(cardsRef.current.children)
      : [];

    if (currentSection === "about") {
      animationRef.current = gsap.timeline({
        defaults: {
          ease: "sine.out",
          duration: 0.8,
        },
      });

      animationRef.current.to(imageRef.current, {
        opacity: 1,
        y: 0,
        scale: 1,
        delay: previousSection.current === "hero" ? 0.5 : 0.2,
      });

      animationRef.current.to(
        contentRef.current,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
        },
        "-=0.4"
      );

      animationRef.current.to(
        cards,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: 0.15,
          duration: 0.5,
        },
        "-=0.3"
      );
    } else if (previousSection.current === "about") {
      animationRef.current = gsap.timeline();
      animationRef.current.to(
        [imageRef.current, contentRef.current, ...cards],
        {
          opacity: 0,
          y: -30,
          scale: 0.95,
          duration: 0.6,
          stagger: 0.05,
          ease: "sine.in",
        }
      );
    }

    previousSection.current = currentSection;

    return () => {
      animationRef.current?.kill();
    };
  }, [currentSection]);

  const aboutCards = [
    {
      icon: <User className="w-6 h-6 text-pink-400" />,
      title: "Personal",
      description:
        "Passionate developer with a creative eye for beautiful, functional designs.",
    },
    {
      icon: <Briefcase className="w-6 h-6 text-purple-400" />,
      title: "Professional",
      description:
        "Specialized in building intuitive user experiences using modern technologies.",
    },
    {
      icon: <GraduationCap className="w-6 h-6 text-blue-400" />,
      title: "Education",
      description:
        "Computer Science graduate with a strong foundation in design and development.",
    },
    {
      icon: <Heart className="w-6 h-6 text-red-400" />,
      title: "Passion",
      description:
        "I love crafting digital experiences that feel smooth, magical, and meaningful.",
    },
  ];

  return (
    <section
      ref={aboutRef}
      className="min-h-screen flex items-center py-20 snap-start"
    >
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* IMAGE */}
          <div ref={imageRef} className="relative">
            <img
              src={aboutPic}
              alt="About Me"
              className="w-full h-[420px] object-cover rounded-3xl shadow-2xl transition-transform duration-500 hover:scale-[1.02]"
            />
          </div>

          {/* CONTENT */}
          <div ref={contentRef} className="space-y-8">
            <div>
              <h2 className="text-5xl font-serif text-white mb-3">
                About Me
              </h2>
              <div className="h-1 w-16 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full" />
            </div>

            <p className="text-gray-300 text-lg leading-relaxed">
              I’m a creative developer who believes technology should feel as
              beautiful as it functions. I combine technical skills with visual
              creativity to build immersive digital experiences.
            </p>

            <div
              ref={cardsRef}
              className="grid sm:grid-cols-2 gap-4"
            >
              {aboutCards.map((card, index) => (
                <div
                  key={index}
                  className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6 transition-all duration-300 hover:bg-white/10"
                >
                  <div className="mb-3">{card.icon}</div>
                  <h3 className="text-white font-semibold mb-2">
                    {card.title}
                  </h3>
                  <p className="text-gray-400 text-sm">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <a
                href="/resume.pdf"
                download
                className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-3 rounded-full font-medium text-center transition hover:scale-105"
              >
                Download Resume
              </a>
              <a
                href="#contact"
                className="bg-white/10 border border-white/20 text-white px-8 py-3 rounded-full font-medium text-center transition hover:bg-white/20"
              >
                Work With Me
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
