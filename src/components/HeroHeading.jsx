"use client";

import { motion } from "framer-motion";

export default function HeroHeading({ heading }) {
  const line1 = heading?.headingLine1 || "REACH YOUR";
  const highlight = heading?.headingHighlight || "FITNESS";
  const suffix = heading?.headingLine2Suffix || "GOALS";

  return (
    <div className="flex flex-col select-none">
      {/* Line 1 */}
      <motion.h1
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="text-white font-black uppercase text-[40px] sm:text-[50px] md:text-[56px] lg:text-[64px] xl:text-[72px] leading-[0.98] tracking-[-0.06em]"
      >
        {line1}
      </motion.h1>

      {/* Line 2 with red highlight */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="text-white font-black uppercase text-[40px] sm:text-[50px] md:text-[56px] lg:text-[64px] xl:text-[72px] leading-[0.98] tracking-[-0.06em] flex items-center gap-[0.22em] mt-0.5 sm:mt-1"
      >
        <span className="text-brand-primary drop-shadow-[0_0_24px_var(--brand-primary-glow)]">
          {highlight}
        </span>
        {suffix && <span>{suffix}</span>}
      </motion.div>
    </div>
  );
}
