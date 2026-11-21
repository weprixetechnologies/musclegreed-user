"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";

const HERO_IMAGES = [
  {
    id: 1,
    src: "/images/hero-card-1-hd.jpg",
    alt: "Athlete performing dumbbell row",
  },
  {
    id: 2,
    src: "/images/hero-card-2-hd.jpg",
    alt: "Modern gym facility with overhead circular lighting",
  },
  {
    id: 3,
    src: "/images/hero-card-3-hd.jpg",
    alt: "Gym barbell strength workout",
  },
  {
    id: 4,
    src: "/images/hero-card-4.jpg",
    alt: "Functional fitness training",
  },
  {
    id: 5,
    src: "/images/hero-card-5.jpg",
    alt: "Weightlifting area",
  },
];

export default function HeroGallery({ tiles }) {
  const images = tiles && tiles.length > 0 ? tiles : HERO_IMAGES;
  const constraintsRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <div className="w-full sm:w-[65vw] md:w-[46vw] lg:w-[42vw] max-w-full lg:max-w-[425px]">
      {/* Clipped container boundary with right fade & transparent blend on mobile */}
      <div
        ref={constraintsRef}
        style={
          !isDesktop
            ? {
                maskImage:
                  "linear-gradient(to right, black 0%, black 72%, rgba(0,0,0,0.65) 84%, rgba(0,0,0,0.2) 93%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, black 0%, black 72%, rgba(0,0,0,0.65) 84%, rgba(0,0,0,0.2) 93%, transparent 100%)",
              }
            : undefined
        }
        className="overflow-x-auto lg:overflow-hidden relative rounded-[10px] py-1 pl-0.5 no-scrollbar"
      >
        <motion.div
          drag="x"
          dragConstraints={{ left: -320, right: 0 }}
          dragElastic={0.12}
          dragMomentum={true}
          whileTap={{ cursor: "grabbing" }}
          className="flex items-center gap-[10px] sm:gap-[13px] cursor-grab select-none w-max"
        >
          {images.map((img, index) => (
            <motion.div
              key={img.id}
              initial={{ opacity: 0, scale: 0.92, x: 30 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.25 + index * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ scale: 1.03 }}
              className="relative flex-shrink-0 w-[calc((90vw-20px)/2.75)] sm:w-[124px] md:w-[130px] h-[92px] sm:h-[114px] md:h-[120px] rounded-[8px] overflow-hidden shadow-lg border border-white/10 bg-black/40"
            >
              <img
                src={img.src}
                alt={img.alt}
                draggable={false}
                className="w-full h-full object-cover pointer-events-none select-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

              {/* Indicator arrow on third card visible within 75% width */}
              {index === 2 && (
                <div className="absolute left-[52%] sm:left-auto sm:right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/95 text-black flex items-center justify-center shadow-md pointer-events-none z-10">
                  <svg
                    className="w-3 h-3 text-black"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
