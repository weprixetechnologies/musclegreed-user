"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ServicesHeading from "./ServicesHeading";
import ServiceGallery from "./ServiceGallery";
import InfiniteMarquee from "./InfiniteMarquee";

export default function ServicesSection({
  services,
  servicesY,
  servicesScale,
  servicesOpacity,
  // Section 2 element entrance props
  titleOpacity,
  titleY,
  strokeOpacity,
  lineWidth,
  verticalTextOpacity,
  verticalTextY,
  cardAnimations,
  // Section 2 element exit animation props (when scrolling towards Section 3)
  servicesHeaderY,
  servicesHeaderOpacity,
  servicesCardsX,
  servicesCardsOpacity,
  servicesMarqueeY,
  servicesMarqueeOpacity,
}) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <motion.section
      id="services"
      style={{
        y: servicesY || 0,
        scale: isMobile ? 1 : (servicesScale || 1),
        opacity: isMobile ? 1 : (servicesOpacity !== undefined ? servicesOpacity : 1),
      }}
      className="absolute inset-0 w-full h-[100dvh] min-h-0 md:min-h-[600px] bg-[#060608] z-30 overflow-hidden flex flex-col justify-between shadow-[0_-25px_50px_rgba(0,0,0,0.9)] origin-center will-change-transform transform-gpu"
    >
      {/* High-Performance GPU-Accelerated Red and Black Animated Gradient Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Base dark to red animated flow gradient */}
        <div className="absolute inset-0 bg-animated-red-black will-change-auto" />

        {/* Ambient Top & Bottom Vignettes for text clarity */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050508]/85 via-transparent to-[#050508]/85 z-[2]" />

        {/* Floating Animated Gradient Orb 1 (Crimson Red Ambient - Upper Right) */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1.08, 1],
            x: [0, -50, 30, 0],
            y: [0, 35, -25, 0],
            opacity: [0.65, 0.85, 0.7, 0.65],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            background:
              "radial-gradient(circle closest-side, rgba(255, 16, 24, 0.52) 0%, rgba(185, 0, 0, 0.28) 35%, rgba(90, 0, 6, 0.12) 65%, transparent 100%)",
          }}
          className="absolute -top-[10%] -right-[10%] w-[580px] h-[580px] rounded-full blur-xl pointer-events-none will-change-transform transform-gpu"
        />

        {/* Floating Animated Gradient Orb 2 (Deep Blood Red - Bottom Left) */}
        <motion.div
          animate={{
            scale: [1, 1.25, 1.1, 1],
            x: [0, 60, -40, 0],
            y: [0, -35, 25, 0],
            opacity: [0.6, 0.8, 0.65, 0.6],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            background:
              "radial-gradient(circle closest-side, rgba(220, 10, 20, 0.48) 0%, rgba(140, 0, 0, 0.25) 35%, rgba(60, 0, 4, 0.1) 65%, transparent 100%)",
          }}
          className="absolute -bottom-[10%] -left-[10%] w-[620px] h-[620px] rounded-full blur-xl pointer-events-none will-change-transform transform-gpu"
        />

        {/* Center Pulsing Ruby Glow directly behind cards */}
        <motion.div
          animate={{
            scale: [1, 1.25, 1],
            opacity: [0.4, 0.65, 0.4],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            background:
              "radial-gradient(circle closest-side, rgba(255, 16, 24, 0.42) 0%, rgba(160, 0, 0, 0.18) 35%, rgba(40, 0, 2, 0.06) 65%, transparent 100%)",
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-lg pointer-events-none will-change-transform transform-gpu"
        />

        {/* Ambient Top Red Glow & Subtle Vignette */}
        <div
          style={{
            background:
              "radial-gradient(ellipse 70% 35% at 50% -10%, rgba(255, 16, 24, 0.32), transparent 70%)",
          }}
          className="absolute inset-0 pointer-events-none"
        />
      </div>

      {/* Content wrapper */}
      <div className="relative z-10 w-full h-full flex flex-col justify-between py-1.5 sm:py-3 md:py-0 overflow-y-auto md:overflow-visible no-scrollbar">
        {/* Section Header with Entrance AND Exit Animation */}
        <motion.div
          style={{
            y: isMobile ? 0 : (servicesHeaderY || 0),
            opacity: isMobile ? 1 : (servicesHeaderOpacity !== undefined ? servicesHeaderOpacity : 1),
          }}
          className="w-full"
        >
          <ServicesHeading
            titleOpacity={titleOpacity}
            titleY={titleY}
            strokeOpacity={strokeOpacity}
            lineWidth={lineWidth}
            verticalTextOpacity={verticalTextOpacity}
            verticalTextY={verticalTextY}
          />
        </motion.div>

        {/* Staggered Services Cards Strip with Entrance AND Exit Animation */}
        <motion.div
          style={{
            x: isMobile ? 0 : (servicesCardsX || 0),
            opacity: isMobile ? 1 : (servicesCardsOpacity !== undefined ? servicesCardsOpacity : 1),
          }}
          className="w-full flex-1 flex items-center my-auto min-h-0"
        >
          <ServiceGallery services={services} cardAnimations={cardAnimations} />
        </motion.div>

        {/* Infinite Marquee with Exit Animation */}
        <motion.div
          style={{
            y: isMobile ? 0 : (servicesMarqueeY || 0),
            opacity: isMobile ? 1 : (servicesMarqueeOpacity !== undefined ? servicesMarqueeOpacity : 1),
          }}
          className="w-full pb-2 sm:pb-3"
        >
          <InfiniteMarquee />
        </motion.div>
      </div>
    </motion.section>
  );
}
