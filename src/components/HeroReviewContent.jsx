"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function HeroReviewContent({ content }) {
  const avatars =
    content?.reviewAvatars && content.reviewAvatars.length > 0
      ? content.reviewAvatars
      : ["/images/avatar-1.jpg", "/images/avatar-2.jpg", "/images/avatar-3.jpg"];

  const reviewCount = content?.reviewCount || "95+";
  const reviewLabel = content?.reviewLabel || "Reviews";
  const subText =
    content?.subText ||
    "REDEFINE YOUR LIFE WITH\nTHE BEST GUIDANCE & TRUE\nSPIRIT GAIN";
  const ctaText = content?.ctaText || "Connect Now";
  const ctaLink = content?.ctaLink || "/contact";

  return (
    <div className="flex flex-col items-start lg:items-end text-left lg:text-right w-full lg:max-w-[340px] select-none">
      {/* Review info bar */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-start lg:justify-end gap-2.5 mb-2.5 sm:mb-3.5"
      >
        {/* Avatars */}
        <div className="flex items-center -space-x-2">
          {avatars.map((av, idx) => (
            <img
              key={idx}
              src={av}
              alt="User review avatar"
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover border-2 border-black"
            />
          ))}
        </div>

        {/* Dynamic Reviews Count & Label */}
        <div className="text-[14px] sm:text-[16px] lg:text-[17px] font-bold tracking-[-0.06em]">
          <span className="text-[#FF1018]">{reviewCount} </span>
          <span className="text-[#F1C40F]">{reviewLabel}</span>
        </div>
      </motion.div>

      {/* Supporting heading */}
      <motion.h2
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
        className="text-white font-bold uppercase text-[14px] sm:text-[16px] md:text-[17px] lg:text-[18px] leading-[1.2] tracking-[-0.06em] text-left lg:text-right w-full max-w-[320px] lg:max-w-[310px] mb-3 sm:mb-4 whitespace-pre-line"
      >
        {subText}
      </motion.h2>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full flex justify-start lg:justify-end"
      >
        <Link href={ctaLink} className="w-full sm:w-auto">
          <motion.button
            whileHover={{
              scale: 1.03,
              backgroundColor: "#ff262e",
              boxShadow: "0 6px 20px rgba(255, 16, 24, 0.4)",
            }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="w-full sm:w-[255px] h-[42px] sm:h-[44px] bg-[#FF1018] text-white font-bold text-[15px] sm:text-[16px] rounded-[8px] flex items-center justify-center transition-all cursor-pointer tracking-[-0.06em] shadow-lg"
          >
            {ctaText}
          </motion.button>
        </Link>
      </motion.div>
    </div>
  );
}
