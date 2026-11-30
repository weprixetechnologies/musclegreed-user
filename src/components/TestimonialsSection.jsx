"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TESTIMONIALS = [
  {
    id: 1,
    avatar: "/images/avatar-1.jpg",
    quote:
      '"The training atmosphere at MUSCLEGREED is just the best. Period. The energy here transforms you."',
    author: "- Fernando, Pro Physique Competitor",
  },
  {
    id: 2,
    avatar: "/images/avatar-2.jpg",
    quote:
      '"I switched to MUSCLEGREED 3 years ago and never looked back. The intensity and coaching are world-class."',
    author: "- Andy, Strength & Conditioning Coach",
  },
  {
    id: 3,
    avatar: "/images/avatar-3.jpg",
    quote:
      "\"I've been searching for a training environment like MUSCLEGREED for YEARS. So glad I finally found one!\"",
    author: "- Pete, National Powerlifting Competitor",
  },
  {
    id: 4,
    avatar: "/images/avatar-1.jpg",
    quote:
      "\"MUSCLEGREED's coaching and community are unparalleled. They push you past what you thought was your absolute limit.\"",
    author: "- Olivia, Elite Endurance & Functional Athlete",
  },
  {
    id: 5,
    avatar: "/images/avatar-2.jpg",
    quote:
      '"Every session at MUSCLEGREED challenges you to evolve. The culture and iron brotherhood are unmatched."',
    author: "- Marcus, Heavyweight Athlete",
  },
];

export default function TestimonialsSection({ testimonials }) {
  const list = testimonials && testimonials.length > 0 ? testimonials : TESTIMONIALS;
  const [activeIndex, setActiveIndex] = useState(2); // Start at Pete (center card)
  const [stepOffset, setStepOffset] = useState(240);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const updateOffset = () => {
      const w = window.innerWidth;
      setIsMobile(w < 640);
      // On small mobile screens, use tighter spacing so cards don't clip
      if (w < 400) {
        setStepOffset(80);
      } else if (w < 640) {
        setStepOffset(100);
      } else {
        setStepOffset(240);
      }
    };
    updateOffset();
    window.addEventListener("resize", updateOffset);
    return () => window.removeEventListener("resize", updateOffset);
  }, []);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : list.length - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev < list.length - 1 ? prev + 1 : 0));
  };

  return (
    <section
      id="testimonials"
      className="relative w-full py-16 sm:py-20 md:py-24 bg-[#0a0a0c] overflow-hidden flex flex-col items-center justify-center select-none"
    >
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-radial from-[var(--brand-primary,#FF1018)]/5 via-transparent to-transparent pointer-events-none blur-3xl" />
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Header */}
      <div className="text-center mb-8 sm:mb-12 z-10 px-4">
        <span className="text-[var(--brand-primary,#FF1018)] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase mb-2 inline-block">
          Testimonials
        </span>
        <h2 className="text-white font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-[-0.06em] uppercase">
          Voices of the Iron Breed
        </h2>
      </div>

      {/* Cards Carousel Container */}
      <div
        className="relative w-full max-w-[1240px] h-[340px] sm:h-[390px] md:h-[420px] flex items-center justify-center overflow-visible sm:overflow-hidden z-10 touch-pan-y"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          e.currentTarget._touchStartX = touch.clientX;
          e.currentTarget._touchStartY = touch.clientY;
        }}
        onTouchEnd={(e) => {
          const startX = e.currentTarget._touchStartX;
          const startY = e.currentTarget._touchStartY;
          if (startX === undefined) return;
          const touch = e.changedTouches[0];
          const deltaX = touch.clientX - startX;
          const deltaY = touch.clientY - startY;
          // Only trigger swipe if horizontal movement > vertical
          if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX < 0) handleNext();
            else handlePrev();
          }
        }}
      >
        <div className="relative w-full h-full flex items-center justify-center">
          {list.map((item, index) => {
            const offset = index - activeIndex;
            const isActive = offset === 0;

            // On mobile, only show nearest 1 on each side; on larger screens show 2
            const maxVisible = isMobile ? 1 : 2;
            if (Math.abs(offset) > maxVisible) return null;

            // Compute dynamic positions, rotations, and scales for the fan layout
            const xOffset = offset * stepOffset; // horizontal separation
            const rotation = offset * (isMobile ? 2.5 : 3.5); // slight angle fan
            const scale = isActive ? 1.05 : (isMobile ? 0.88 : 0.92);
            const zIndex = 30 - Math.abs(offset) * 10;
            const opacity = isActive ? 1 : (isMobile ? 0.5 : 0.65);

            return (
              <motion.div
                key={item.id}
                onClick={() => setActiveIndex(index)}
                animate={{
                  x: xOffset,
                  rotate: rotation,
                  scale: scale,
                  opacity: opacity,
                  zIndex: zIndex,
                }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 28,
                }}
                style={{
                  // Angled cut-off corner at upper right matching reference
                  clipPath:
                    "polygon(0 0, calc(100% - 32px) 0, 100% 32px, 100% 100%, 0 100%)",
                }}
                className={`absolute w-[220px] sm:w-[285px] md:w-[310px] h-[275px] sm:h-[335px] md:h-[360px] p-5 sm:p-7 flex flex-col justify-between cursor-pointer transition-shadow shadow-2xl ${
                  isActive
                    ? "bg-[#e5e5e7] text-[#111113] shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
                    : "bg-[#141417] text-white border border-white/10 hover:opacity-90"
                }`}
              >
                {/* Top Avatar */}
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[6px] overflow-hidden bg-black/40 border border-black/10">
                  <img
                    src={item.avatar}
                    alt={item.author}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Quote */}
                <p
                  className={`text-[15px] sm:text-[16px] md:text-[17px] font-bold leading-[1.35] tracking-[-0.04em] ${
                    isActive ? "text-[#111113]" : "text-white/95"
                  }`}
                >
                  {item.quote}
                </p>

                {/* Author Attribution */}
                <div
                  className={`text-xs sm:text-[13px] font-medium tracking-tight italic ${
                    isActive ? "text-[#555555]" : "text-[#888888]"
                  }`}
                >
                  {item.author}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons (< and >) */}
      <div className="flex items-center gap-2 mt-6 sm:mt-8 z-20">
        <button
          onClick={handlePrev}
          aria-label="Previous testimonial"
          className="w-11 h-11 rounded-[4px] bg-[#121216] hover:bg-[#1b1b22] active:scale-95 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer shadow-md"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <button
          onClick={handleNext}
          aria-label="Next testimonial"
          className="w-11 h-11 rounded-[4px] bg-[#121216] hover:bg-[#1b1b22] active:scale-95 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer shadow-md"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </section>
  );
}
