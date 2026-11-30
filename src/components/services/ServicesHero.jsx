"use client";

import { motion } from "framer-motion";
import { Sparkles, Trophy, Users, ShieldCheck, Flame } from "lucide-react";

export default function ServicesHero({ onEnrollClick }) {
  return (
    <div className="relative w-full pt-28 sm:pt-32 md:pt-36 pb-12 sm:pb-16 text-center flex flex-col items-center">
      {/* Category Pill */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 text-[var(--brand-primary,#FF1018)] text-[10px] sm:text-xs font-black uppercase tracking-widest mb-4"
      >
        <span className="w-2 h-2 rounded-full bg-[var(--brand-primary,#FF1018)] animate-pulse" />
        <span>FLAGSHIP DISCIPLINES &amp; PROGRAMS</span>
      </motion.div>

      {/* Main Punchy Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-[-0.05em] leading-[0.95] max-w-[900px] mb-4 text-white"
      >
        FORGE YOUR <span className="stroke-red-outline">DISCIPLINE</span>.
        <br />
        MAXIMIZE <span className="text-[var(--brand-primary,#FF1018)]">RESULTS</span>.
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="text-xs sm:text-sm md:text-base text-white/70 max-w-[620px] mb-8 leading-relaxed px-4"
      >
        Every discipline at MUSCLEGREED is built on periodized progressive overload, biomechanical precision, and elite coaching. Expand each service box below to explore curriculums and claim your Day 1 induction pass.
      </motion.p>

      {/* Conversion Metric Badges */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-[840px] w-full px-2 mb-4"
      >
        <div className="p-3 sm:p-4 rounded-[10px] bg-[#0c0c11] border border-white/10 flex flex-col items-center text-center">
          <div className="text-xl sm:text-2xl font-black text-white">2,400+</div>
          <div className="text-[10px] sm:text-[11px] font-bold text-white/50 uppercase mt-0.5">Enrolled Lifters</div>
        </div>

        <div className="p-3 sm:p-4 rounded-[10px] bg-[#0c0c11] border border-white/10 flex flex-col items-center text-center">
          <div className="text-xl sm:text-2xl font-black text-[var(--brand-primary,#FF1018)]">99.2%</div>
          <div className="text-[10px] sm:text-[11px] font-bold text-white/50 uppercase mt-0.5">Goal Success Rate</div>
        </div>

        <div className="p-3 sm:p-4 rounded-[10px] bg-[#0c0c11] border border-white/10 flex flex-col items-center text-center">
          <div className="text-xl sm:text-2xl font-black text-white">1:4 Max</div>
          <div className="text-[10px] sm:text-[11px] font-bold text-white/50 uppercase mt-0.5">Coach Ratio</div>
        </div>

        <div className="p-3 sm:p-4 rounded-[10px] bg-[#0c0c11] border border-white/10 flex flex-col items-center text-center">
          <div className="text-xl sm:text-2xl font-black text-emerald-400">14-Day</div>
          <div className="text-[10px] sm:text-[11px] font-bold text-white/50 uppercase mt-0.5">Risk-Free Guarantee</div>
        </div>
      </motion.div>
    </div>
  );
}
