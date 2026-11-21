"use client";

import { useRef, useState, useEffect } from "react";
import { useScroll, useTransform } from "framer-motion";
import HeroSection from "./HeroSection";
import ServicesSection from "./ServicesSection";

export default function ScrollTransition({ hero, services }) {
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Monitor scroll progress across the transition scene
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // On mobile, skip scroll-driven hero exit transforms entirely —
  // hero content stays fully visible at all times. Only animate
  // the services slide-up with broader scroll ranges so the
  // shortened 180dvh container still provides enough scroll travel.

  // -------------------------------------------------------------
  // SECTION 1 (HERO) SCROLL EXIT TRANSFORMS
  // Mobile: disabled (content always at full opacity / position)
  // Desktop: Progress 0.0 -> 0.42
  // -------------------------------------------------------------
  const bgScale = useTransform(scrollYProgress, [0, 0.42], [1, isMobile ? 1 : 1.08]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.42], [1, isMobile ? 1 : 0.7]);

  const headerY = useTransform(scrollYProgress, [0, 0.28], [0, isMobile ? 0 : -30]);
  const headerOpacity = useTransform(scrollYProgress, [0, 0.25], [1, isMobile ? 1 : 0]);

  const headingY = useTransform(scrollYProgress, [0, 0.35], [0, isMobile ? 0 : -50]);
  const headingOpacity = useTransform(scrollYProgress, [0, 0.32], [1, isMobile ? 1 : 0]);
  const headingScale = useTransform(scrollYProgress, [0, 0.35], [1, isMobile ? 1 : 0.94]);

  const galleryX = useTransform(scrollYProgress, [0, 0.35], [0, isMobile ? 0 : -60]);
  const galleryOpacity = useTransform(scrollYProgress, [0, 0.32], [1, isMobile ? 1 : 0]);

  const rightX = useTransform(scrollYProgress, [0, 0.35], [0, isMobile ? 0 : 60]);
  const rightOpacity = useTransform(scrollYProgress, [0, 0.32], [1, isMobile ? 1 : 0]);

  // -------------------------------------------------------------
  // SECTION 2 (SERVICES) OVERLAY SLIDE-UP
  // Mobile: Progress 0.0 -> 0.6 (broader range, slides from bottom over hero)
  // Desktop: Progress 0.06 -> 0.46
  // -------------------------------------------------------------
  const servicesY = useTransform(
    scrollYProgress,
    isMobile ? [0.0, 0.6] : [0.06, 0.46],
    ["100%", "0%"]
  );

  // Services header entrance
  const titleOpacity = useTransform(
    scrollYProgress,
    isMobile ? [0.15, 0.5] : [0.18, 0.42],
    [0, 1]
  );
  const titleY = useTransform(
    scrollYProgress,
    isMobile ? [0.15, 0.5] : [0.18, 0.42],
    [30, 0]
  );
  const strokeOpacity = useTransform(
    scrollYProgress,
    isMobile ? [0.2, 0.55] : [0.22, 0.46],
    [0, 1]
  );
  const lineWidth = useTransform(
    scrollYProgress,
    isMobile ? [0.22, 0.58] : [0.24, 0.48],
    ["0%", "100%"]
  );
  const verticalTextOpacity = useTransform(
    scrollYProgress,
    isMobile ? [0.18, 0.55] : [0.2, 0.46],
    [0, 1]
  );
  const verticalTextY = useTransform(
    scrollYProgress,
    isMobile ? [0.18, 0.55] : [0.2, 0.46],
    [-30, 0]
  );

  // Services cards entrance (right to left staggered)
  const card0X = useTransform(scrollYProgress, isMobile ? [0.2, 0.5] : [0.22, 0.42], [130, 0]);
  const card0Opacity = useTransform(scrollYProgress, isMobile ? [0.2, 0.45] : [0.22, 0.38], [0, 1]);
  const card0Scale = useTransform(scrollYProgress, isMobile ? [0.2, 0.5] : [0.22, 0.42], [0.94, 1]);

  const card1X = useTransform(scrollYProgress, isMobile ? [0.25, 0.55] : [0.26, 0.46], [130, 0]);
  const card1Opacity = useTransform(scrollYProgress, isMobile ? [0.25, 0.5] : [0.26, 0.42], [0, 1]);
  const card1Scale = useTransform(scrollYProgress, isMobile ? [0.25, 0.55] : [0.26, 0.46], [0.94, 1]);

  const card2X = useTransform(scrollYProgress, isMobile ? [0.3, 0.6] : [0.3, 0.5], [130, 0]);
  const card2Opacity = useTransform(scrollYProgress, isMobile ? [0.3, 0.55] : [0.3, 0.46], [0, 1]);
  const card2Scale = useTransform(scrollYProgress, isMobile ? [0.3, 0.6] : [0.3, 0.5], [0.94, 1]);

  const card3X = useTransform(scrollYProgress, isMobile ? [0.35, 0.65] : [0.34, 0.54], [130, 0]);
  const card3Opacity = useTransform(scrollYProgress, isMobile ? [0.35, 0.6] : [0.34, 0.5], [0, 1]);
  const card3Scale = useTransform(scrollYProgress, isMobile ? [0.35, 0.65] : [0.34, 0.54], [0.94, 1]);

  const serviceCardAnimations = [
    { x: card0X, opacity: card0Opacity, scale: card0Scale },
    { x: card1X, opacity: card1Opacity, scale: card1Scale },
    { x: card2X, opacity: card2Opacity, scale: card2Scale },
    { x: card3X, opacity: card3Opacity, scale: card3Scale },
  ];

  // -------------------------------------------------------------
  // SECTION 2 (SERVICES) SCROLL EXIT TRANSFORMS
  // Mobile: disabled (services stay visible — natural scroll takes over)
  // Desktop: Progress 0.52 -> 0.88
  // -------------------------------------------------------------
  const servicesHeaderY = useTransform(scrollYProgress, [0.52, 0.82], [0, isMobile ? 0 : -60]);
  const servicesHeaderOpacity = useTransform(scrollYProgress, [0.52, 0.78], [1, isMobile ? 1 : 0]);

  const servicesCardsX = useTransform(scrollYProgress, [0.52, 0.85], [0, isMobile ? 0 : -100]);
  const servicesCardsOpacity = useTransform(scrollYProgress, [0.52, 0.78], [1, isMobile ? 1 : 0]);

  const servicesMarqueeY = useTransform(scrollYProgress, [0.52, 0.82], [0, isMobile ? 0 : 60]);
  const servicesMarqueeOpacity = useTransform(scrollYProgress, [0.52, 0.78], [1, isMobile ? 1 : 0]);

  const servicesScale = useTransform(scrollYProgress, [0.52, 0.88], [1, isMobile ? 1 : 0.94]);
  const servicesOpacity = useTransform(scrollYProgress, [0.52, 0.88], [1, isMobile ? 1 : 0.3]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[180dvh] md:h-[300dvh] bg-[#050508]"
    >
      {/* Sticky viewport frame: remains pinned for the duration of both transitions */}
      <div className="sticky top-0 w-full h-[100dvh] min-h-0 md:min-h-[600px] overflow-hidden will-change-transform transform-gpu">
        {/* Layer 1: Pinned Hero Section (z-10) */}
        <div className="absolute inset-0 z-10 w-full h-full will-change-transform transform-gpu">
          <HeroSection
            hero={hero}
            bgScale={bgScale}
            bgOpacity={bgOpacity}
            headerY={headerY}
            headerOpacity={headerOpacity}
            headingY={headingY}
            headingOpacity={headingOpacity}
            headingScale={headingScale}
            galleryX={galleryX}
            galleryOpacity={galleryOpacity}
            rightX={rightX}
            rightOpacity={rightOpacity}
          />
        </div>

        {/* Layer 2: Services Section Overlay (z-30) */}
        <ServicesSection
          services={services}
          servicesY={servicesY}
          servicesScale={servicesScale}
          servicesOpacity={servicesOpacity}
          titleOpacity={titleOpacity}
          titleY={titleY}
          strokeOpacity={strokeOpacity}
          lineWidth={lineWidth}
          verticalTextOpacity={verticalTextOpacity}
          verticalTextY={verticalTextY}
          cardAnimations={serviceCardAnimations}
          servicesHeaderY={servicesHeaderY}
          servicesHeaderOpacity={servicesHeaderOpacity}
          servicesCardsX={servicesCardsX}
          servicesCardsOpacity={servicesCardsOpacity}
          servicesMarqueeY={servicesMarqueeY}
          servicesMarqueeOpacity={servicesMarqueeOpacity}
        />
      </div>
    </div>
  );
}
