"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import ServiceCard from "./ServiceCard";

const DEFAULT_SERVICES = [
  {
    id: "hip-hop",
    title: "HIP-HOP DANCE",
    imageSrc: "/images/service-hiphop-hd.jpg",
  },
  {
    id: "muscle-training",
    title: "MUSCLE TRAINING",
    imageSrc: "/images/service-muscle-hd.jpg",
  },
  {
    id: "arm-wrestling",
    title: "ARM WRESTLING",
    imageSrc: "/images/service-armwrestle-hd.jpg",
  },
  {
    id: "swimming",
    title: "SWIMMING",
    imageSrc: "/images/service-swimming-hd.jpg",
  },
];

export default function ServiceGallery({ cardAnimations, services }) {
  const containerRef = useRef(null);
  const items = services && services.length > 0 ? services : DEFAULT_SERVICES;

  // Split into 2 columns for mobile masonry
  const leftCol = items.filter((_, i) => i % 2 === 0);
  const rightCol = items.filter((_, i) => i % 2 !== 0);

  return (
    <div className="w-full">
      {/* MOBILE: 2-Column Staggered Masonry Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 w-full px-[4.5%] sm:px-[6%] py-1 md:hidden select-none">
        {/* Left Column */}
        <div className="flex flex-col gap-2.5 sm:gap-3.5">
          {leftCol.map((service) => (
            <ServiceCard
              key={service.id}
              title={service.title}
              imageSrc={service.imageSrc}
              isMasonry={true}
            />
          ))}
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-2.5 sm:gap-3.5 pt-4 sm:pt-6">
          {rightCol.map((service) => (
            <ServiceCard
              key={service.id}
              title={service.title}
              imageSrc={service.imageSrc}
              isMasonry={true}
            />
          ))}
        </div>
      </div>

      {/* DESKTOP: Horizontal Scrollable & Draggable Track */}
      <div
        ref={containerRef}
        className="hidden md:block w-full overflow-x-auto no-scrollbar py-6 md:py-8 pl-[6%] md:pl-[7.5%] pr-4 cursor-grab active:cursor-grabbing select-none"
      >
        <motion.div
          drag="x"
          dragConstraints={{ left: -500, right: 0 }}
          dragElastic={0.15}
          dragMomentum={true}
          className="flex items-start gap-7 md:gap-11 w-max pb-3 sm:pb-6"
        >
          {items.map((service, index) => {
            const anim = cardAnimations ? cardAnimations[index] : null;

            return (
              <ServiceCard
                key={service.id || index}
                index={index}
                title={service.title}
                imageSrc={service.imageSrc}
                staggeredOffset={index % 2 !== 0}
                cardX={anim ? anim.x : 0}
                cardOpacity={anim ? anim.opacity : 1}
                cardScale={anim ? anim.scale : 1}
                isMasonry={false}
              />
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
