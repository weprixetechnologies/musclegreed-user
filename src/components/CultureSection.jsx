"use client";

import { motion } from "framer-motion";
import CultureMarquee from "./CultureMarquee";
import CultureGallery from "./CultureGallery";

export default function CultureSection({
  culture,
  marqueeOpacity,
  marqueeY,
  cardAnimations,
}) {
  return (
    <section
      id="culture"
      className="relative w-full h-auto bg-[#050507] overflow-hidden flex flex-col justify-center py-6 sm:py-8 select-none"
    >
      {/* Animated Gradients Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Base dark to red animated flow gradient */}
        <div className="absolute inset-0 bg-animated-red-black" />

        {/* Floating Animated Gradient Orb 1 (Crimson Red Ambient - Upper Left) */}
        <motion.div
          animate={{
            scale: [1, 1.25, 1.1, 1],
            x: [0, 80, -40, 0],
            y: [0, -30, 40, 0],
            opacity: [0.65, 0.85, 0.7, 0.65],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            background:
              "radial-gradient(circle, rgba(255, 16, 24, 0.55) 0%, rgba(185, 0, 0, 0.28) 45%, rgba(10, 0, 2, 0) 70%)",
          }}
          className="absolute -top-[20%] -left-[10%] w-[650px] h-[650px] rounded-full blur-[70px]"
        />

        {/* Floating Animated Gradient Orb 2 (Deep Blood Red / Scarlet - Bottom Right) */}
        <motion.div
          animate={{
            scale: [1, 1.3, 1.15, 1],
            x: [0, -70, 50, 0],
            y: [0, 40, -30, 0],
            opacity: [0.6, 0.8, 0.65, 0.6],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            background:
              "radial-gradient(circle, rgba(220, 10, 20, 0.5) 0%, rgba(140, 0, 0, 0.3) 45%, rgba(5, 0, 2, 0) 70%)",
          }}
          className="absolute -bottom-[20%] -right-[10%] w-[700px] h-[700px] rounded-full blur-[80px]"
        />

        {/* Floating Center Gradient Glow (Pulsing Ruby Core behind cards) */}
        <motion.div
          animate={{
            scale: [1, 1.35, 1],
            opacity: [0.45, 0.7, 0.45],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            background:
              "radial-gradient(circle, rgba(255, 16, 24, 0.45) 0%, rgba(180, 0, 0, 0.2) 40%, rgba(5, 5, 8, 0) 70%)",
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[65px]"
        />

        {/* Subtle cinematic top and bottom vignette to blend seamlessly */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050508]/80 via-transparent to-[#050508]/80" />
      </div>

      {/* Content Container: Tightly Grouped with MINIMAL vertical gaps */}
      <div className="relative z-10 w-full flex flex-col gap-2.5 sm:gap-3">
        {/* Top Infinite Marquee */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full"
        >
          <CultureMarquee />
        </motion.div>

        {/* Horizontally Scrollable Cards Strip - immediately below marquee */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
          className="w-full"
        >
          <CultureGallery culture={culture} cardAnimations={cardAnimations} />
        </motion.div>

        {/* Bottom subtle indicator line */}
        <div className="w-full px-[6%] sm:px-[7.5%] flex items-center justify-between text-white/30 text-xs uppercase tracking-widest select-none mt-1">
          <span>Muscle Greed Culture</span>
          <span>Scroll &amp; Drag to Explore</span>
        </div>
      </div>
    </section>
  );
}
