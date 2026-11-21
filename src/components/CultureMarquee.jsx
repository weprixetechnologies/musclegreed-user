"use client";

import { motion } from "framer-motion";

export default function CultureMarquee() {
  const phrase = "culture at muscle greed ★";
  const items = Array(8).fill(phrase);

  return (
    <div className="relative w-full overflow-hidden py-3 sm:py-4 select-none z-20">
      <motion.div
        className="flex w-max"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 25,
        }}
      >
        {/* Track 1 + Track 2 for seamless infinite loop */}
        {[...items, ...items].map((text, idx) => (
          <div
            key={idx}
            className="flex items-center whitespace-nowrap text-[42px] sm:text-[54px] md:text-[64px] lg:text-[72px] font-black tracking-[-0.06em] leading-none px-4 sm:px-6"
          >
            <span className="text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              culture at muscle greed
            </span>
            <span className="mx-4 sm:mx-6 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">
              ★
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
