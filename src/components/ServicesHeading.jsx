"use client";

import { motion } from "framer-motion";

export default function ServicesHeading({
  titleOpacity,
  titleY,
  strokeOpacity,
  lineWidth,
  verticalTextOpacity,
  verticalTextY,
}) {
  return (
    <div className="relative w-full pt-4 sm:pt-7 md:pt-10 px-[5%] sm:px-[7.5%] flex items-center justify-between select-none">
      {/* Title & Horizontal Divider Container */}
      <div className="flex items-center w-full pr-4 sm:pr-10 md:pr-20">
        {/* Two-line Title */}
        <motion.div
          style={{
            opacity: titleOpacity !== undefined ? titleOpacity : 1,
            y: titleY || 0,
          }}
          className="flex flex-col flex-shrink-0"
        >
          <span className="text-white font-bold text-[20px] sm:text-[24px] md:text-[28px] lg:text-[32px] tracking-[-0.06em] leading-tight">
            Services Designed
          </span>
          <motion.span
            style={{
              opacity: strokeOpacity !== undefined ? strokeOpacity : 1,
            }}
            className="stroke-red-outline font-black uppercase text-[42px] sm:text-[54px] md:text-[64px] lg:text-[72px] leading-none mt-1 sm:mt-1.5"
          >
            FOR YOU
          </motion.span>
        </motion.div>

        {/* Horizontal thin grey rule extending to the right */}
        <div className="flex-1 ml-4 sm:ml-8 md:ml-10 overflow-hidden hidden sm:block">
          <motion.div
            style={{
              width: lineWidth || "100%",
            }}
            className="h-[1px] bg-white/20 origin-left"
          />
        </div>
      </div>

      {/* Vertical VIEW COURSES label on the right edge */}
      <motion.div
        style={{
          opacity: verticalTextOpacity !== undefined ? verticalTextOpacity : 1,
          y: verticalTextY || 0,
        }}
        className="absolute right-[3%] sm:right-[4%] md:right-[5%] top-6 sm:top-8 md:top-10 z-20 hidden md:block"
      >
        <span
          className="text-white font-extrabold uppercase text-[15px] sm:text-[17px] md:text-[18px] tracking-[-0.06em] whitespace-nowrap inline-block"
          style={{
            writingMode: "vertical-rl",
            textOrientation: "mixed",
          }}
        >
          VIEW COURSES
        </span>
      </motion.div>
    </div>
  );
}
