import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import ThreeBackground from './ThreeBackground';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const splashRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const [isBackgroundVisible, setIsBackgroundVisible] = useState(false);

  useEffect(() => {
    // Set black background immediately on body
    document.body.style.backgroundColor = '#0f0e17';
    document.body.style.overflow = 'hidden';

    const tl = gsap.timeline({
      onComplete: () => {
        setIsBackgroundVisible(true);
        setTimeout(() => {
          document.body.style.overflow = 'auto';
          onComplete();
        }, 300);
      }
    });

    // Start with everything hidden
    gsap.set(splashRef.current, { opacity: 0 });
    gsap.set(nameRef.current, { 
      scale: 0.5, 
      opacity: 0,
      filter: 'blur(8px)'
    });

    // Smooth animation sequence
    tl.to(splashRef.current, { 
      opacity: 1,
      duration: 0.3,
      ease: 'power1.in'
    })
    // Name animation - smooth entrance
    .to(nameRef.current, {
      scale: 1,
      opacity: 1,
      filter: 'blur(0px)',
      duration: 1.2,
      ease: 'back.out(1.7)',
    })
    // Pause for a moment
    .to({}, { duration: 0.5 })
    // Smooth zoom out with fade
    .to(nameRef.current, {
      scale: 20,
      opacity: 0,
      duration: 1.2,
      ease: 'power2.inOut',
    })
    // Background fade
    .to(splashRef.current, {
      opacity: 0,
      duration: 0.4,
      ease: 'power1.inOut',
    });

    // Cleanup
    return () => {
      tl.kill();
      document.body.style.overflow = 'auto';
    };
  }, [onComplete]);

  return (
    <>
      <ThreeBackground isSplashComplete={isBackgroundVisible} />
      
      <div
        ref={splashRef}
        className="fixed inset-0 z-50 bg-gradient-to-br from-purple-900 via-black to-pink-900 flex items-center justify-center"
      >
        <div className="relative">
          <div
            ref={nameRef}
            className="text-6xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-200 via-purple-200 to-cyan-200 font-cursive"
            style={{
              textShadow: '0 0 30px rgba(255, 105, 180, 0.5)'
            }}
          >
            Subashini
          </div>
        </div>
      </div>
    </>
  );
};

export default SplashScreen;