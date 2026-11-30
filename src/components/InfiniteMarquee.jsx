"use client";

import { motion } from "framer-motion";

export default function InfiniteMarquee() {
  const marqueeItems = [
    { white: "TRAIN LIKE NEVER BEFORE", red: "BECOME MORE EFFICIENT" },
    { white: "TRAIN LIKE NEVER BEFORE", red: "BECOME MORE EFFICIENT" },
    { white: "TRAIN LIKE NEVER BEFORE", red: "BECOME MORE EFFICIENT" },
    { white: "TRAIN LIKE NEVER BEFORE", red: "BECOME MORE EFFICIENT" },
  ];

  return (
    <div className="relative w-full overflow-hidden pt-3 sm:pt-4 pb-7 sm:pb-9 md:pb-11 border-t border-white/10 bg-[#060608]/92 select-none z-20">
      <motion.div
        className="flex w-max will-change-transform transform-gpu"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 28,
        }}
      >
        {/* Track 1 + Track 2 for seamless infinite loop */}
        {[...marqueeItems, ...marqueeItems].map((item, idx) => (
          <div
            key={idx}
            className="flex items-center whitespace-nowrap text-[40px] sm:text-[52px] md:text-[62px] lg:text-[70px] font-black uppercase tracking-[-0.06em] leading-none px-4 sm:px-6"
          >
            <span className="text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              {item.white}
            </span>
            <span className="mx-4 sm:mx-6 text-white/20 font-light">•</span>
            <span className="text-[var(--brand-primary,#FF1018)] drop-shadow-[0_0_20px_rgba(255,16,24,0.35)]">
              {item.red}
            </span>
            <span className="mx-4 sm:mx-6 text-white/20 font-light">•</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
