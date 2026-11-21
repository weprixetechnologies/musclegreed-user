"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import CultureCard from "./CultureCard";

const CULTURE_ITEMS = [
  {
    id: "card-1",
    type: "image",
    src: "/images/culture-card-1-hd.jpg",
    title: "Lat Pulldown Workout",
    hasSlash: true,
  },
  {
    id: "card-2",
    type: "image",
    src: "/images/culture-card-2-hd.jpg",
    title: "Core Conditioning",
    hasSlash: false,
  },
  {
    id: "card-3",
    type: "image",
    src: "/images/culture-card-3-hd.jpg",
    title: "Sunlight Strength Focus",
    hasSlash: false,
  },
  {
    id: "card-4",
    type: "video",
    src: "/videos/workout-loop.mp4",
    poster: "/images/culture-card-2-hd.jpg",
    title: "Workout Motion Capture",
    hasSlash: false,
  },
  {
    id: "card-5",
    type: "image",
    src: "/images/culture-card-4-hd.jpg",
    title: "Back Dumbbell Rows",
    hasSlash: false,
  },
];

export default function CultureGallery({ cardAnimations, culture }) {
  const containerRef = useRef(null);
  const items = culture && culture.length > 0 ? culture : CULTURE_ITEMS;

  return (
    <div
      ref={containerRef}
      className="w-full overflow-x-auto no-scrollbar py-3 sm:py-6 pl-4 sm:pl-[6%] md:pl-[7.5%] pr-4 cursor-grab active:cursor-grabbing select-none"
    >
      <motion.div
        drag="x"
        dragConstraints={{ left: -520, right: 0 }}
        dragElastic={0.15}
        dragMomentum={true}
        className="flex items-center gap-3.5 sm:gap-7 md:gap-9 w-max pb-2"
      >
        {items.map((item, index) => {
          const anim = cardAnimations ? cardAnimations[index] : null;

          return (
            <CultureCard
              key={item.id}
              type={item.type}
              src={item.src}
              poster={item.poster}
              title={item.title}
              hasSlash={item.hasSlash}
              cardX={anim ? anim.x : 0}
              cardOpacity={anim ? anim.opacity : 1}
              cardScale={anim ? anim.scale : 1}
            />
          );
        })}
      </motion.div>
    </div>
  );
}
