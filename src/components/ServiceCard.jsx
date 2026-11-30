"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function ServiceCard({
  title,
  imageSrc,
  staggeredOffset = false,
  cardX,
  cardOpacity,
  cardScale,
  isMasonry = false,
}) {
  if (isMasonry) {
    return (
      <div className="w-full flex flex-col select-none">
        {/* Card Visual Container */}
        <div className="relative w-full aspect-[4/5] max-h-[195px] rounded-[11px] shadow-xl">
          <Link
            href="/services"
            className="block w-full h-full rounded-[11px] overflow-hidden bg-black/60 border border-white/10 group cursor-pointer"
          >
            <img
              src={imageSrc}
              alt={title}
              draggable={false}
              className="w-full h-full object-cover select-none transition-transform duration-500 ease-out group-hover:scale-105"
            />
            {/* Subtle gradient vignette */}
            <div className="absolute inset-0 rounded-[11px] bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
          </Link>

          {/* Circular White Arrow Button Overlapping Bottom-Right */}
          <Link href="/services">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              aria-label={`View ${title} course`}
              className="absolute -bottom-2 -right-2 w-[34px] h-[34px] rounded-full bg-white flex items-center justify-center border-[2.5px] border-[#0c0c0f] shadow-lg z-20 cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </motion.div>
          </Link>
        </div>

        {/* Category Name Below Image */}
        <div className="mt-1.5 sm:mt-2">
          <Link href="/services">
            <h3 className="text-white font-extrabold uppercase text-[12px] sm:text-[13px] tracking-[-0.05em] hover:text-[var(--brand-primary,#FF1018)] transition-colors cursor-pointer leading-tight">
              {title}
            </h3>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      style={{
        x: cardX || 0,
        opacity: cardOpacity !== undefined ? cardOpacity : 1,
        scale: cardScale || 1,
      }}
      className={`flex-shrink-0 flex flex-col ${
        staggeredOffset ? "mt-4 sm:mt-8 md:mt-14" : "mt-0"
      }`}
    >
      {/* Card Visual Container with Floating Button */}
      <div className="relative w-[248px] md:w-[262px] h-[315px] md:h-[348px] rounded-[13px] shadow-2xl">
        {/* Cropped Photo Container */}
        <Link
          href="/services"
          className="block w-full h-full rounded-[13px] overflow-hidden bg-black/60 border border-white/10 group cursor-pointer"
        >
          <img
            src={imageSrc}
            alt={title}
            draggable={false}
            className="w-full h-full object-cover select-none transition-transform duration-500 ease-out group-hover:scale-105"
          />
          {/* Subtle gradient vignette */}
          <div className="absolute inset-0 rounded-[13px] bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
        </Link>

        {/* Circular White Arrow Button Overlapping Bottom-Right */}
        <Link href="/services">
          <motion.div
            whileHover="hover"
            initial="initial"
            aria-label={`View ${title} course`}
            className="absolute -bottom-3 -right-3 sm:-bottom-4 sm:-right-4 w-[42px] h-[42px] sm:w-[56px] sm:h-[56px] md:w-[60px] md:h-[60px] rounded-full bg-white flex items-center justify-center border-[3px] sm:border-[3.5px] border-[#0c0c0f] shadow-xl z-20 cursor-pointer"
            variants={{
              initial: { scale: 1 },
              hover: { scale: 1.1 },
            }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
          >
            <motion.svg
              className="w-4 h-4 sm:w-6 sm:h-6 text-[var(--brand-primary,#FF1018)]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              variants={{
                initial: { x: 0 },
                hover: { x: 4 },
              }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </motion.svg>
          </motion.div>
        </Link>
      </div>

      {/* Category Name Below Image */}
      <div className="mt-2.5 sm:mt-4">
        <Link href="/services">
          <h3 className="text-white font-extrabold uppercase text-[14px] sm:text-[17px] md:text-[19px] tracking-[-0.06em] hover:text-[var(--brand-primary,#FF1018)] transition-colors cursor-pointer">
            {title}
          </h3>
        </Link>
      </div>
    </motion.div>
  );
}
