import React, { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { User, Briefcase, GraduationCap, Heart } from "lucide-react";

// ✅ VITE-SAFE IMAGE IMPORT (NO 404 ON VERCEL)
import aboutPic from "../assets/img/aboutpic1.png";
import { useRevealOnce } from "../lib/useRevealOnce";

interface AboutProps {
  currentSection: string;
}

const About: React.FC<AboutProps> = ({ currentSection }) => {
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  // Initial hidden state
  useLayoutEffect(() => {
    gsap.set(
      [imageRef.current, contentRef.current, ...(cardsRef.current ? Array.from(cardsRef.current.children) : [])],
      { opacity: 0, y: 30, scale: 0.95 }
    );
  }, []);

  // Entrance animation (plays once, content then stays visible)
  useRevealOnce(currentSection === "about", () =>
    gsap
      .timeline({ defaults: { ease: "sine.out", duration: 0.8 } })
      .to(imageRef.current, { opacity: 1, y: 0, scale: 1, delay: 0.2 })
      .to(contentRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.6 }, "-=0.4")
      .to(
        cardsRef.current ? Array.from(cardsRef.current.children) : [],
        { opacity: 1, y: 0, scale: 1, stagger: 0.15, duration: 0.5 },
        "-=0.3"
      )
  );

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
    <div className="section-padding flex min-h-screen items-center">
      <div className="section-container">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* IMAGE */}
          <div ref={imageRef} className="relative overflow-hidden rounded-3xl shadow-2xl shadow-black/40 ring-1 ring-white/10">
            <img
              src={aboutPic}
              alt="About Me"
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              className="h-64 w-full object-cover sm:h-80 lg:h-[420px] transition-transform duration-700 ease-out hover:scale-[1.03]"
            />
          </div>

          {/* CONTENT */}
          <div ref={contentRef} className="space-y-8">
            <div>
              <h2 className="text-4xl md:text-5xl font-serif text-white mb-4">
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
                  className="card-hover bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6"
                >
                  <div className="mb-3">{card.icon}</div>
                  <h3 className="text-white font-semibold mb-2">
                    {card.title}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <a
                href="/resume.pdf"
                download
                className="rounded-full bg-gradient-to-r from-pink-500 to-purple-500 px-8 py-3 text-center font-medium text-white shadow-md shadow-pink-500/10 transition-[transform,box-shadow] duration-300 hover:scale-105 hover:shadow-lg hover:shadow-pink-500/30"
              >
                Download Resume
              </a>
              <a
                href="#contact"
                className="rounded-full border border-white/20 bg-white/10 px-8 py-3 text-center font-medium text-white transition-colors duration-300 hover:border-pink-400/40 hover:bg-white/20"
              >
                Work With Me
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
