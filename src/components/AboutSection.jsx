"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Target,
  Compass,
  CheckCircle2,
  ArrowRight,
  Flame,
} from "lucide-react";

const DEFAULT_STATS = [
  { value: "18,000", label: "Sq Ft Iron Floor", highlight: false },
  { value: "40,000+", label: "Lbs Calibrated Steel", highlight: true },
  { value: "2,400+", label: "Active Athletes", highlight: false },
  { value: "24/7/365", label: "Keycard Access", highlight: false },
];

export default function AboutSection({ about, mission, goals, stats: statsProp }) {
  const statsList = statsProp && statsProp.length > 0 ? statsProp : DEFAULT_STATS;

  const aboutBadge = about?.badge || "ABOUT MUSCLEGREED";
  const aboutLine1 = about?.headingLine1 || "BUILT FOR ATHLETES WHO";
  const aboutOutline = about?.headingOutline || "REFUSE";
  const aboutHighlight = about?.headingHighlight || "MEDIOCRITY";
  const aboutSubText =
    about?.subText ||
    "Founded in 2019 as the unapologetic antidote to soft commercial fitness chains. We merged sports biomechanics, calibrated competition steel, and an unbreakable culture to create a sanctuary where serious lifters thrive.";

  const missionBadge = mission?.badge || "CORE PURPOSE";
  const missionTitle = mission?.title || "OUR MISSION";
  const missionTagline = mission?.tagline || "Dismantle Complacency. Forge Real Strength.";
  const missionDesc =
    mission?.description ||
    "Our mission is to provide an uncompromising training ground free of commercial distractions, fitness fads, and performative vanity. We equip athletes with calibrated competition hardware, rigorous progressive overload principles, and direct guidance to shatter plateaus and build lifelong physical sovereignty.";
  const missionItems = mission?.items || [
    { title: "Uncut Calibrated Iron:", text: "Eleiko competition racks, solid oak platforms, and calibrated plates." },
    { title: "Biomechanical Rigor:", text: "Every rep is governed by joint safety and motor unit recruitment." },
    { title: "High-Standard Community:", text: "An iron brotherhood of lifters who hold you to your highest standard." }
  ];

  const goalsBadge = goals?.badge || "PERFORMANCE BENCHMARKS";
  const goalsTitle = goals?.title || "OUR GOALS";
  const goalsTagline = goals?.tagline || "Quantifiable Milestones. Zero Casualties.";
  const goalsDesc =
    goals?.description ||
    "Our goal is to redefine athletic training by merging raw power with longevity. We aim to empower every member to achieve verifiable PRs while maintaining resilient tendons, mobile joints, and an ironclad mindset that transfers into every facet of life.";
  const goalsItems = goals?.items || [
    { title: "100% Measurable Progress:", text: "Data-driven programming designed around progressive overload metrics." },
    { title: "Injury-Proof Durability:", text: "Structural tendon conditioning and balanced multi-planar training." },
    { title: "Universal Inclusivity for Grit:", text: "Welcoming anyone with relentless hunger, from beginner to world champion." }
  ];

  return (
    <section
      id="about"
      className="relative w-full py-20 sm:py-24 md:py-32 bg-[#060609] overflow-hidden select-none border-t border-white/5"
    >
      {/* Background ambient red glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-radial from-[var(--brand-primary,#FF1018)]/10 via-transparent to-transparent pointer-events-none blur-3xl" />
      <div className="absolute -bottom-10 right-0 w-[450px] h-[450px] bg-radial from-[var(--brand-primary,#FF1018)]/5 via-transparent to-transparent pointer-events-none blur-2xl" />

      <div className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 md:px-10">
        {/* Section Heading */}
        <div className="text-center max-w-[850px] mx-auto mb-14 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 text-[var(--brand-primary,#FF1018)] text-[11px] sm:text-xs font-black uppercase tracking-widest mb-3.5"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--brand-primary,#FF1018)] animate-pulse" />
            <span>{aboutBadge}</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black uppercase text-white tracking-[-0.05em] leading-[0.98] mb-4"
          >
            {aboutLine1}
            <br />
            {aboutOutline && <span className="stroke-red-outline">{aboutOutline} </span>}
            <span className="text-[var(--brand-primary,#FF1018)]">{aboutHighlight}</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/70 text-sm sm:text-base md:text-lg leading-relaxed max-w-[700px] mx-auto"
          >
            {aboutSubText}
          </motion.p>
        </div>

        {/* Mission & Goals Dual Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-16 sm:mb-20">
          {/* Card 1: Our Mission */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative p-7 sm:p-9 md:p-10 rounded-[18px] bg-[#0c0c11] border border-white/10 hover:border-[var(--brand-primary,#FF1018)]/40 transition-all shadow-2xl flex flex-col justify-between group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent pointer-events-none blur-2xl group-hover:scale-125 transition-transform duration-700" />

            <div>
              {/* Badge + Icon */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-[10px] bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 flex items-center justify-center text-[var(--brand-primary,#FF1018)] shadow-md">
                    <Compass className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-black uppercase text-[var(--brand-primary,#FF1018)] tracking-widest block">
                      {missionBadge}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black uppercase text-white tracking-[-0.04em]">
                      {missionTitle}
                    </h3>
                  </div>
                </div>

                <span className="text-3xl font-black text-white/10 group-hover:text-[var(--brand-primary,#FF1018)]/20 transition-colors">
                  01
                </span>
              </div>

              {/* Tagline */}
              <div className="text-white font-extrabold uppercase text-sm sm:text-base tracking-[-0.03em] mb-3 text-[var(--brand-primary,#FF1018)]">
                {missionTagline}
              </div>

              <p className="text-white/70 text-xs sm:text-sm leading-relaxed mb-6">
                {missionDesc}
              </p>

              {/* Pillars list */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                {missionItems.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary,#FF1018)] mt-0.5 flex-shrink-0" />
                    <span className="text-xs sm:text-sm text-white/80 font-medium leading-snug">
                      <strong className="text-white font-bold">{item.title} </strong>
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Card 2: Our Goals */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative p-7 sm:p-9 md:p-10 rounded-[18px] bg-[#0c0c11] border border-white/10 hover:border-[var(--brand-primary,#FF1018)]/40 transition-all shadow-2xl flex flex-col justify-between group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent pointer-events-none blur-2xl group-hover:scale-125 transition-transform duration-700" />

            <div>
              {/* Badge + Icon */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-[10px] bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 flex items-center justify-center text-[var(--brand-primary,#FF1018)] shadow-md">
                    <Target className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-black uppercase text-[var(--brand-primary,#FF1018)] tracking-widest block">
                      {goalsBadge}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black uppercase text-white tracking-[-0.04em]">
                      {goalsTitle}
                    </h3>
                  </div>
                </div>

                <span className="text-3xl font-black text-white/10 group-hover:text-[var(--brand-primary,#FF1018)]/20 transition-colors">
                  02
                </span>
              </div>

              {/* Tagline */}
              <div className="text-white font-extrabold uppercase text-sm sm:text-base tracking-[-0.03em] mb-3 text-[var(--brand-primary,#FF1018)]">
                {goalsTagline}
              </div>

              <p className="text-white/70 text-xs sm:text-sm leading-relaxed mb-6">
                {goalsDesc}
              </p>

              {/* Pillars list */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                {goalsItems.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--brand-primary,#FF1018)] mt-0.5 flex-shrink-0" />
                    <span className="text-xs sm:text-sm text-white/80 font-medium leading-snug">
                      <strong className="text-white font-bold">{item.title} </strong>
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Metric Stats Banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 rounded-[16px] bg-[#0c0c11] border border-white/10 shadow-2xl mb-12 sm:mb-16"
        >
          {statsList.map((stat, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-[12px] bg-[#08080c] border border-white/5 text-center flex flex-col justify-center items-center hover:border-white/20 transition-all"
            >
              <div
                className={`text-2xl sm:text-3xl md:text-4xl font-black tracking-[-0.04em] ${
                  stat.highlight ? "text-[var(--brand-primary,#FF1018)]" : "text-white"
                }`}
              >
                {stat.value}
              </div>
              <div className="text-[10px] sm:text-xs font-bold uppercase text-white/50 tracking-wider mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Action Banner / Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative p-8 sm:p-12 md:p-14 rounded-[20px] bg-gradient-to-r from-[#12121a] via-[#0d0d12] to-[#12121a] border border-[var(--brand-primary,#FF1018)]/30 shadow-2xl text-center flex flex-col items-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent pointer-events-none blur-3xl" />

          <span className="text-[var(--brand-primary,#FF1018)] text-xs font-black uppercase tracking-widest mb-3 flex items-center gap-2">
            <Flame className="w-4 h-4 fill-current" />
            STEP INTO THE IRON BREED
          </span>

          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black uppercase text-white tracking-[-0.04em] mb-4 max-w-[700px]">
            STOP POSTPONING YOUR POTENTIAL.
          </h2>

          <p className="text-white/60 text-xs sm:text-sm md:text-base max-w-[550px] mb-8 leading-relaxed">
            Day one or one day. Join MuscleGreed today and claim 1 free trial session with one of our certified strength coaches.
          </p>

          <Link href="/subscriptions">
            <motion.button
              whileHover={{ scale: 1.04, backgroundColor: "#ff262e" }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-3.5 rounded-[10px] bg-[var(--brand-primary,#FF1018)] text-white font-extrabold uppercase text-xs sm:text-sm tracking-widest shadow-xl shadow-[var(--brand-primary,#FF1018)]/25 flex items-center gap-2 cursor-pointer transition-all"
            >
              <span>CLAIM YOUR PASS</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
