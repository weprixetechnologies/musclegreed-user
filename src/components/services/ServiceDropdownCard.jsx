"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Check,
  Dumbbell,
  Sparkles,
  ArrowRight,
  DollarSign,
  Tag,
} from "lucide-react";

export default function ServiceDropdownCard({
  service,
  isOpen,
  onToggle,
  onEnroll,
}) {
  const curriculumList = service.curriculum || service.modules || [];
  const includedList = service.included || service.features || [];
  const priceList =
    service.prices && service.prices.length > 0
      ? service.prices
      : service.price
      ? [
          {
            plan: "Standard Access",
            price: service.price + (service.period ? `/${service.period}` : ""),
            desc: "Full discipline training access",
          },
        ]
      : [];

  const startingPrice =
    priceList[0]?.price || service.price || "₹2,500";

  return (
    <div
      className={`w-full rounded-[14px] transition-all duration-300 border ${
        isOpen
          ? "bg-[#0d0d12] border-[var(--brand-primary,#FF1018)]/50 shadow-[0_15px_45px_rgba(255,16,24,0.12)]"
          : "bg-[#0a0a0d] border-white/10 hover:border-white/20 hover:bg-[#0e0e13]"
      } overflow-hidden select-none`}
    >
      {/* ================= HEADER / TRIGGER BAR ================= */}
      <div
        onClick={onToggle}
        className="p-4 sm:p-5 md:p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
      >
        {/* Left: Number + Thumbnail + Title + Tags */}
        <div className="flex items-center gap-3.5 sm:gap-5 flex-1 min-w-0">
          {/* Index Number */}
          <span className="font-mono text-base sm:text-lg font-black text-[var(--brand-primary,#FF1018)]/80 shrink-0">
            {service.number || "01"}
          </span>

          {/* Thumbnail */}
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-[8px] overflow-hidden bg-black/60 shrink-0 border border-white/10">
            <img
              src={service.image}
              alt={service.title}
              draggable={false}
              className="w-full h-full object-cover select-none transition-transform duration-500 hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Title & Short Tagline */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-white font-black text-sm sm:text-base md:text-lg tracking-[-0.04em] uppercase truncate">
                {service.title}
              </span>

              {/* Tag / Badge */}
              {service.badge && (
                <span
                  className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                    service.badgeColor === "red"
                      ? "bg-[var(--brand-primary,#FF1018)]/15 text-[var(--brand-primary,#FF1018)] border border-[var(--brand-primary,#FF1018)]/30"
                      : service.badgeColor === "amber"
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      : "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                  }`}
                >
                  {service.badge}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-[13px] text-white/60 line-clamp-1 leading-relaxed hidden sm:block">
              {service.tagline}
            </p>

            {/* Quick Meta Pills (Curriculum Count & Features Count) */}
            <div className="flex items-center gap-3 mt-1.5 text-[11px] text-white/50">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[var(--brand-primary,#FF1018)]" />
                {curriculumList.length} Core Modules
              </span>
              <span className="hidden sm:inline-block">•</span>
              <span className="hidden sm:flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-400" />
                {includedList.length} Included Features
              </span>
            </div>
          </div>
        </div>

        {/* Right: Pricing + Dedicated ENROL NOW Button + Dropdown Toggle */}
        <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-white/5">
          {/* Price */}
          <div className="text-left md:text-right">
            <div className="text-[10px] text-white/40 uppercase font-bold tracking-wider">
              Starts at
            </div>
            <div className="flex items-baseline md:justify-end gap-1">
              <span className="text-lg sm:text-xl font-black text-white">
                {startingPrice}
              </span>
            </div>
          </div>

          {/* Individual ENROL NOW Button on Header for Quick Conversion */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEnroll(service);
            }}
            className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-[6px] bg-[var(--brand-primary,#FF1018)] hover:bg-[#ff262e] active:scale-95 text-white font-extrabold text-[11px] sm:text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_4px_15px_rgba(255,16,24,0.35)] cursor-pointer transition-all shrink-0"
          >
            <span>ENROL NOW</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>

          {/* Dropdown Chevron Toggle */}
          <button
            type="button"
            aria-label={`Toggle details for ${service.title}`}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
              isOpen
                ? "bg-white text-black border-white"
                : "bg-white/5 text-white/70 border-white/10 hover:text-white hover:border-white/20"
            }`}
          >
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <ChevronDown className="w-4 h-4 stroke-[2.5]" />
            </motion.div>
          </button>
        </div>
      </div>

      {/* ================= EXPANDED DROPDOWN SERVICE BOX ================= */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            {/* Divider Line */}
            <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />

            <div className="p-5 sm:p-7 md:p-8 bg-[#09090d]/90">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
                {/* Column 1: Visual Showcase & Service Price List Items (5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-5">
                  {/* High-res Image with Overlay Badges */}
                  <div className="relative w-full aspect-[4/3] rounded-[10px] overflow-hidden border border-white/10 bg-black/60 shadow-xl group">
                    <img
                      src={service.image}
                      alt={service.title}
                      draggable={false}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                    {/* Status Pill Badge */}
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-[5px] bg-black/70 backdrop-blur-md border border-white/20 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      ACTIVE SLOTS OPEN
                    </div>

                    {/* Lead Coach Overlay (if available) */}
                    {service.trainer && (
                      <div className="absolute bottom-3 left-3 right-3 text-left">
                        <div className="text-[10px] uppercase font-bold text-[var(--brand-primary,#FF1018)] tracking-wider">
                          Head Discipline Coach
                        </div>
                        <div className="text-sm font-extrabold text-white">
                          {service.trainer}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SERVICE PRICE AS LIST ITEMS */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 text-white/70 text-xs font-black uppercase tracking-wider">
                      <Tag className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]" />
                      <span>Service Pricing Options</span>
                    </div>

                    <div className="space-y-2">
                      {priceList.map((tier, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-[8px] bg-[#141419] border border-white/10 flex items-center justify-between gap-3 hover:border-[var(--brand-primary,#FF1018)]/40 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-black text-white truncate uppercase">
                              {tier.plan}
                            </div>
                            {tier.desc && (
                              <div className="text-[11px] text-white/50 line-clamp-1 mt-0.5">
                                {tier.desc}
                              </div>
                            )}
                          </div>
                          <div className="text-sm font-black text-[var(--brand-primary,#FF1018)] shrink-0 font-mono">
                            {tier.price}
                          </div>
                        </div>
                      ))}
                      {priceList.length === 0 && (
                        <div className="p-3 rounded-[8px] bg-[#141419] border border-white/10 text-xs text-white/50 italic">
                          Contact desk for custom membership pricing
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Equipment / Hardware Note (if present) */}
                  {service.equipment && (
                    <div className="p-3 rounded-[8px] bg-[#121217] border border-white/5 flex items-start gap-2.5">
                      <Dumbbell className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                      <div className="text-[11px] text-white/70 leading-relaxed">
                        <strong className="text-white">Hardware:</strong> {service.equipment}
                      </div>
                    </div>
                  )}
                </div>

                {/* Column 2: Program Syllabus, Features & Conversion CTA (7 cols) */}
                <div className="lg:col-span-7 flex flex-col justify-between h-full">
                  <div>
                    {/* Tagline / Overview */}
                    {service.overview ? (
                      <div className="mb-5">
                        <h4 className="text-xs uppercase font-extrabold text-[var(--brand-primary,#FF1018)] tracking-widest mb-1.5">
                          PROGRAM OVERVIEW
                        </h4>
                        <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                          {service.overview}
                        </p>
                      </div>
                    ) : service.tagline ? (
                      <div className="mb-5">
                        <h4 className="text-xs uppercase font-extrabold text-[var(--brand-primary,#FF1018)] tracking-widest mb-1.5">
                          DISCIPLINE OBJECTIVE
                        </h4>
                        <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                          {service.tagline}
                        </p>
                      </div>
                    ) : null}

                    {/* CORE CURRICULUM AS LIST ITEMS */}
                    <div className="mb-6">
                      <h4 className="text-xs uppercase font-extrabold text-white/90 tracking-wider mb-2.5 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]" />
                        Core Curriculum
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {curriculumList.map((mod, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-[6px] bg-[#121216] border border-white/5 flex items-center gap-2 text-xs text-white/90"
                          >
                            <span className="w-5 h-5 rounded-full bg-white/10 text-[var(--brand-primary,#FF1018)] font-bold text-[10px] flex items-center justify-center shrink-0">
                              0{idx + 1}
                            </span>
                            <span className="font-medium text-[11px] sm:text-xs leading-snug">
                              {mod}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* WHATS INCLUDED IN THIS SERVICE AS LIST ITEMS */}
                    <div className="mb-6">
                      <h4 className="text-xs uppercase font-extrabold text-white/90 tracking-wider mb-2.5">
                        What&apos;s Included In This Service
                      </h4>
                      <ul className="space-y-2">
                        {includedList.map((feat, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-xs text-white/80"
                          >
                            <div className="w-4 h-4 rounded-full bg-[var(--brand-primary,#FF1018)]/20 flex items-center justify-center text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </div>
                            <span className="leading-tight">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* High-Conversion Bottom Box */}
                  <div className="mt-4 p-4 sm:p-5 rounded-[10px] bg-gradient-to-r from-[#14141a] via-[#111116] to-[#14141a] border border-white/15 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-center sm:text-left">
                      <div className="text-[10px] text-white/50 uppercase font-extrabold tracking-wider">
                        ENROLLMENT PASS
                      </div>
                      <div className="flex items-baseline gap-1.5 justify-center sm:justify-start">
                        <span className="text-2xl sm:text-3xl font-black text-white font-mono">
                          {startingPrice}
                        </span>
                        <span className="ml-2 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-[4px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          100% Risk Free
                        </span>
                      </div>
                      <p className="text-[10px] text-white/40 mt-0.5">
                        Includes Free 1-on-1 Induction Pass &amp; Locker Access
                      </p>
                    </div>

                    {/* Main ENROL NOW Button */}
                    <button
                      type="button"
                      onClick={() => onEnroll(service)}
                      className="w-full sm:w-auto px-7 py-3 rounded-[6px] bg-[var(--brand-primary,#FF1018)] hover:bg-[#ff252d] active:scale-95 text-white font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(255,16,24,0.45)] transition-all cursor-pointer group shrink-0"
                    >
                      <span>ENROL NOW</span>
                      <ArrowRight className="w-4 h-4 stroke-[3] transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
