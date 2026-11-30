"use client";

import { motion } from "framer-motion";
import Header from "./Header";
import HeroGallery from "./HeroGallery";
import HeroHeading from "./HeroHeading";
import HeroReviewContent from "./HeroReviewContent";

export default function HeroSection({
  hero,
  bgScale,
  bgOpacity,
  headerY,
  headerOpacity,
  headingY,
  headingOpacity,
  headingScale,
  galleryX,
  galleryOpacity,
  rightX,
  rightOpacity,
}) {
  const bgDesktop = hero?.bgDesktop || "/images/hero-bg.jpg";
  const bgMobile = hero?.bgMobile || bgDesktop;

  return (
    <div className="relative w-full h-[100dvh] min-h-0 md:min-h-[600px] overflow-hidden bg-[#050508] select-none">
      {/* Background Image Layer with Scroll Transform */}
      <motion.div
        style={{
          scale: bgScale || 1,
          opacity: bgOpacity !== undefined ? bgOpacity : 1,
        }}
        className="absolute inset-0 w-full h-full origin-center pointer-events-none will-change-transform transform-gpu"
      >
        <picture className="w-full h-full">
          <source media="(max-width: 767px)" srcSet={bgMobile} />
          <img
            src={bgDesktop}
            alt="Atmospheric dark gym background with weights and cinematic red lighting"
            className="w-full h-full object-cover object-center filter brightness-[0.88] contrast-[1.08]"
          />
        </picture>

        {/* Cinematic dark and red atmosphere overlays */}
        <div className="absolute inset-0 bg-radial-at-bl from-[var(--brand-primary,#FF1018)]/25 via-transparent to-transparent pointer-events-none mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050508]/85 via-transparent to-[#050508]/60 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050508]/40 via-transparent to-[#050508]/50 pointer-events-none" />
      </motion.div>

      {/* Header Container with Scroll Exit */}
      <motion.div
        style={{
          y: headerY || 0,
          opacity: headerOpacity !== undefined ? headerOpacity : 1,
        }}
        className="relative z-50 w-full"
      >
        <Header />
      </motion.div>

      {/* MOBILE / TABLET LAYOUT (< lg): Unified non-overlapping vertical flow */}
      <div className="relative z-20 w-full h-[calc(100dvh-64px)] flex flex-col justify-end pt-2 sm:pt-4 pb-5 sm:pb-7 px-[5%] sm:px-[7%] lg:hidden pointer-events-none overflow-hidden no-scrollbar">
        {/* 1. First: Scrollable Tile / Gallery */}
        <motion.div
          style={{
            x: galleryX || 0,
            opacity: galleryOpacity !== undefined ? galleryOpacity : 1,
          }}
          className="pointer-events-auto pt-1 pb-1"
        >
          <HeroGallery tiles={hero?.scrollingTiles} />
        </motion.div>

        {/* 2. Second: Main Heading */}
        <motion.div
          style={{
            y: headingY || 0,
            opacity: headingOpacity !== undefined ? headingOpacity : 1,
            scale: headingScale || 1,
          }}
          className="pointer-events-none select-none "
        >
          <HeroHeading heading={hero} />
        </motion.div>

        {/* 3. Third: Reviews & CTA */}
        <motion.div
          style={{
            x: rightX || 0,
            opacity: rightOpacity !== undefined ? rightOpacity : 1,
          }}
          className="pointer-events-auto select-none"
        >
          <HeroReviewContent content={hero} />
        </motion.div>
      </div>

      {/* DESKTOP LAYOUT (lg+): Classic split layout (Gallery + Heading left, Reviews + CTA right) */}
      <div className="hidden lg:block">
        {/* Unified Bottom-Left Stack: Gallery Directly Above Big Heading */}
        <div className="absolute left-[7.5%] bottom-[9%] xl:bottom-[10%] z-20 flex flex-col gap-4.5 max-w-[44vw]">
          {/* Horizontal Scrollable Gallery Strip with Scroll Exit */}
          <motion.div
            style={{
              x: galleryX || 0,
              opacity: galleryOpacity !== undefined ? galleryOpacity : 1,
            }}
            className="pointer-events-auto"
          >
            <HeroGallery tiles={hero?.scrollingTiles} />
          </motion.div>

          {/* Main Heading Container with Scroll Exit */}
          <motion.div
            style={{
              y: headingY || 0,
              opacity: headingOpacity !== undefined ? headingOpacity : 1,
              scale: headingScale || 1,
            }}
            className="pointer-events-none select-none"
          >
            <HeroHeading heading={hero} />
          </motion.div>
        </div>

        {/* Right-side Reviews, Headline & CTA Container with Scroll Exit */}
        <motion.div
          style={{
            x: rightX || 0,
            opacity: rightOpacity !== undefined ? rightOpacity : 1,
          }}
          className="absolute right-[7.5%] bottom-[9%] xl:bottom-[10%] z-20 pointer-events-auto select-none"
        >
          <HeroReviewContent content={hero} />
        </motion.div>
      </div>
    </div>
  );
}
