import React, { useEffect, useState, useRef } from 'react';
import './AnimatedBackground.css';

// Using polished inline SVGs or clean shapes for the premium feel
const SVGS = {
  stethoscope: (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M50 85C69.33 85 85 69.33 85 50C85 30.67 69.33 15 50 15C30.67 15 15 30.67 15 50" stroke="#7567F8" strokeWidth="4" strokeLinecap="round" opacity="0.4"/>
      <circle cx="25" cy="50" r="10" stroke="#4FC5B5" strokeWidth="4" opacity="0.5"/>
      <circle cx="75" cy="50" r="10" stroke="#4FC5B5" strokeWidth="4" opacity="0.5"/>
      <path d="M50 85V95" stroke="#7567F8" strokeWidth="4" strokeLinecap="round" opacity="0.4"/>
      <circle cx="50" cy="95" r="5" fill="#FF8B8B" opacity="0.6"/>
    </svg>
  ),
  dna: (
    <svg viewBox="0 0 50 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 10C30 40 30 60 10 90C-10 120 -10 140 10 170" stroke="#4FC5B5" strokeWidth="3" strokeLinecap="round" opacity="0.5"/>
      <path d="M40 10C20 40 20 60 40 90C60 120 60 140 40 170" stroke="#7567F8" strokeWidth="3" strokeLinecap="round" opacity="0.5"/>
      <line x1="15" y1="30" x2="35" y2="30" stroke="#FF8B8B" strokeWidth="2" opacity="0.4"/>
      <line x1="20" y1="50" x2="30" y2="50" stroke="#FFC857" strokeWidth="2" opacity="0.4"/>
      <line x1="20" y1="110" x2="30" y2="110" stroke="#FFC857" strokeWidth="2" opacity="0.4"/>
      <line x1="15" y1="130" x2="35" y2="130" stroke="#FF8B8B" strokeWidth="2" opacity="0.4"/>
    </svg>
  ),
  capsule: (
    <svg viewBox="0 0 60 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="30" height="30" rx="15" fill="#7567F8" opacity="0.4"/>
      <rect x="30" y="0" width="30" height="30" rx="15" fill="#FF8B8B" opacity="0.4"/>
    </svg>
  ),
  ecg: (
    <svg viewBox="0 0 200 50" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 25H40L50 5L60 45L75 10L90 40L100 25H200" stroke="#4FC5B5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.3" className="ecg-line"/>
    </svg>
  ),
  microscope: (
    <svg viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M30 110H70V100H30V110Z" fill="#737383" opacity="0.3"/>
      <path d="M40 100C40 60 60 40 80 40" stroke="#7567F8" strokeWidth="6" strokeLinecap="round" opacity="0.2"/>
      <rect x="70" y="20" width="20" height="50" rx="10" transform="rotate(30 70 20)" fill="#4FC5B5" opacity="0.3"/>
      <circle cx="50" cy="80" r="10" fill="#FFC857" opacity="0.3"/>
    </svg>
  )
};

const AnimatedBackground = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      // Normalize mouse position from -1 to 1
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMousePos({ x, y });
    };

    const handleKeyDown = (e) => {
      // If typing in an input or textarea
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        setIsTyping(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 500);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  // Parallax calculation function based on layer depth
  const getParallaxStyle = (depthMultiplier) => {
    return {
      transform: `translate(${mousePos.x * depthMultiplier}px, ${mousePos.y * depthMultiplier}px)`
    };
  };

  const typingClass = isTyping ? 'is-typing' : '';

  return (
    <div className="bg-medical-container">
      {/* Far Background Particles */}
      <div className={`med-layer far-layer ${typingClass}`} style={getParallaxStyle(2)}>
        {Array.from({ length: 15 }).map((_, i) => (
          <div 
            key={i} 
            className="med-particle" 
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`,
              animationDelay: `${Math.random() * 5}s`
            }}
          />
        ))}
      </div>

      {/* Middle Layer */}
      <div className="med-layer mid-layer" style={getParallaxStyle(5)}>
        {/* ECG behind analytics (center-ish) */}
        <div className={`med-anchor ecg-anchor ${typingClass}`}>
          {SVGS.ecg}
        </div>
        
        {/* Microscope on one side */}
        <div className="med-anchor microscope-anchor">
          {SVGS.microscope}
        </div>
      </div>

      {/* Near Layer */}
      <div className={`med-layer near-layer ${typingClass}`} style={getParallaxStyle(8)}>
        {/* Top Right: Stethoscope */}
        <div className="med-anchor stethoscope-anchor">
          {SVGS.stethoscope}
        </div>

        {/* Bottom Right: DNA */}
        <div className="med-anchor dna-anchor">
          {SVGS.dna}
        </div>

        {/* Bottom Left: Capsules */}
        <div className="med-anchor capsule-anchor">
          {SVGS.capsule}
          <div style={{ transform: 'translate(40px, -20px) rotate(45deg) scale(0.7)'}}>
            {SVGS.capsule}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedBackground;
