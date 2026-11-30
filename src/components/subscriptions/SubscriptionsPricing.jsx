"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  X,
  Sparkles,
  Zap,
  ShieldCheck,
  Flame,
  ArrowRight,
  Layers,
  Calendar,
  Tag,
  RotateCcw,
} from "lucide-react";
import EnrollmentModal from "@/components/services/EnrollmentModal";
import RenewMembershipModal from "@/components/subscriptions/RenewMembershipModal";

// Fallback services if API is unreachable
const FALLBACK_SERVICES = [
  { id: "muscle-training", title: "MUSCLE TRAINING & BODYBUILDING", shortTitle: "Muscle Training" },
  { id: "hip-hop", title: "HIP-HOP DANCE & RHYTHMIC CONDITIONING", shortTitle: "Hip-Hop" },
  { id: "arm-wrestling", title: "ARM WRESTLING & GRIP MASTERY", shortTitle: "Arm Wrestling" },
  { id: "swimming", title: "SWIMMING & AQUATIC ENDURANCE", shortTitle: "Swimming" },
  { id: "combat-mma", title: "COMBAT & MMA STRIKING", shortTitle: "Combat MMA" },
  { id: "powerlifting", title: "POWERLIFTING & MAX STRENGTH", shortTitle: "Powerlifting" },
];

export default function SubscriptionsPricing({ initialSubscriptions, initialServices }) {
  const services =
    initialServices && initialServices.length > 0
      ? initialServices
      : FALLBACK_SERVICES;

  const [selectedServiceId, setSelectedServiceId] = useState(
    services[0]?.id || "muscle-training"
  );
  const [selectedInterval, setSelectedInterval] = useState("ALL"); // ALL | WEEKLY | MONTHLY | YEARLY
  const [selectedPlanForModal, setSelectedPlanForModal] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);

  // Subscriptions data dictionary
  const subscriptionsData = initialSubscriptions || {};

  // Active service object
  const currentService =
    services.find((s) => s.id === selectedServiceId) || services[0];

  // Plans for the selected service
  const servicePlans = subscriptionsData[selectedServiceId] || [];

  // Filter by interval if not "ALL"
  const filteredPlans =
    selectedInterval === "ALL"
      ? servicePlans
      : servicePlans.filter((p) => p.interval === selectedInterval);

  // Available intervals in this service
  const availableIntervals = Array.from(
    new Set(servicePlans.map((p) => p.interval))
  );

  const handleEnrollPlan = (plan) => {
    setSelectedPlanForModal(plan);
    setIsModalOpen(true);
  };

  const modalServiceAdapter = selectedPlanForModal
    ? {
        id: selectedPlanForModal.id,
        serviceId: selectedServiceId,
        serviceTitle: currentService?.title || "SERVICE",
        planId: selectedPlanForModal.id,
        planTitle: selectedPlanForModal.title,
        title: `${currentService?.title || "SERVICE"} - ${selectedPlanForModal.title}`,
        shortTitle: `${selectedPlanForModal.interval} PASS`,
        price: selectedPlanForModal.salePrice,
        period: selectedPlanForModal.interval.toLowerCase(),
        interval: selectedPlanForModal.interval,
      }
    : null;

  return (
    <div className="w-full">
      {/* Quick Action: Renew Member without login */}
      <div className="mb-8 flex items-center justify-center">
        <button
          type="button"
          onClick={() => setIsRenewModalOpen(true)}
          className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 hover:from-zinc-800 hover:to-zinc-700 text-white border border-[var(--brand-primary,#FF1018)]/40 hover:border-[var(--brand-primary,#FF1018)] shadow-[0_4px_25px_rgba(255,16,24,0.2)] transition-all cursor-pointer group"
        >
          <RotateCcw className="w-4 h-4 text-[var(--brand-primary,#FF1018)] group-hover:rotate-180 transition-transform duration-500" />
          <span className="text-xs font-black uppercase tracking-wider">
            RENEW MEMBER (ENTER MEMBERSHIP ID)
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--brand-primary,#FF1018)]/20 text-[var(--brand-primary,#FF1018)] font-bold font-mono">
            INSTANT
          </span>
        </button>
      </div>

      {/* ================= 1. SERVICE SELECTOR TABS ================= */}
      <div className="mb-8">
        <div className="text-center mb-3">
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--brand-primary,#FF1018)]">
            SELECT TRAINING DISCIPLINE
          </span>
        </div>

        <div className="flex items-center justify-center gap-2 flex-wrap max-w-4xl mx-auto px-2">
          {services.map((service) => {
            const isSelected = service.id === selectedServiceId;
            const plansCount = (subscriptionsData[service.id] || []).length;

            return (
              <button
                key={service.id}
                type="button"
                onClick={() => {
                  setSelectedServiceId(service.id);
                  setSelectedInterval("ALL");
                }}
                className={`px-4 py-2.5 rounded-[8px] text-xs font-black uppercase tracking-wider transition-all cursor-pointer border ${
                  isSelected
                    ? "bg-[var(--brand-primary,#FF1018)] text-white border-[var(--brand-primary,#FF1018)] shadow-[0_4px_20px_rgba(255,16,24,0.35)]"
                    : "bg-[#0d0d12] text-white/70 border-white/10 hover:border-white/30 hover:text-white"
                }`}
              >
                <span>{service.shortTitle || service.title}</span>
                {plansCount > 0 && (
                  <span
                    className={`ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono ${
                      isSelected ? "bg-black/30 text-white" : "bg-white/10 text-white/60"
                    }`}
                  >
                    {plansCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= 2. INTERVAL FILTER (IF APPLICABLE) ================= */}
      {availableIntervals.length > 1 && (
        <div className="flex items-center justify-center mb-10">
          <div className="p-1 rounded-[10px] bg-[#0c0c11] border border-white/10 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSelectedInterval("ALL")}
              className={`px-4 py-1.5 rounded-[7px] text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                selectedInterval === "ALL"
                  ? "bg-white text-black font-extrabold shadow"
                  : "text-white/60 hover:text-white"
              }`}
            >
              All Passes ({servicePlans.length})
            </button>
            {availableIntervals.map((intv) => (
              <button
                key={intv}
                type="button"
                onClick={() => setSelectedInterval(intv)}
                className={`px-4 py-1.5 rounded-[7px] text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  selectedInterval === intv
                    ? "bg-[var(--brand-primary,#FF1018)] text-white font-extrabold shadow-[0_4px_15px_rgba(255,16,24,0.4)]"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {intv}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ================= 3. SUBSCRIPTION CARDS GRID ================= */}
      <div
        className={`grid gap-6 sm:gap-8 items-stretch mb-16 sm:mb-20 ${
          filteredPlans.length === 1
            ? "grid-cols-1 max-w-md mx-auto"
            : filteredPlans.length === 2
            ? "grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto"
            : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        }`}
      >
        <AnimatePresence mode="popLayout">
          {filteredPlans.map((plan) => {
            const isPopular = plan.popular;
            const includedItems = plan.included || [];
            const notIncludedItems = plan.notIncluded || [];

            return (
              <motion.div
                key={plan.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className={`relative rounded-[16px] p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 border ${
                  isPopular
                    ? "bg-gradient-to-b from-[#13131a] to-[#0c0c10] border-[var(--brand-primary,#FF1018)] shadow-[0_15px_45px_rgba(255,16,24,0.2)] md:-translate-y-2"
                    : "bg-[#0b0b0f] border-white/10 hover:border-white/20"
                }`}
              >
                {/* Popular Glow Pill Badge */}
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span
                      className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-md flex items-center gap-1.5 ${
                        isPopular
                          ? "bg-[var(--brand-primary,#FF1018)] text-white shadow-[0_4px_15px_rgba(255,16,24,0.5)]"
                          : "bg-white/15 text-white backdrop-blur border border-white/20"
                      }`}
                    >
                      {isPopular && <Flame className="w-3 h-3 fill-current" />}
                      <span>{plan.badge}</span>
                    </span>
                  </div>
                )}

                <div>
                  {/* Interval Tag & Title */}
                  <div className="mb-4 pt-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-2 py-0.5 rounded-[4px] bg-white/10 text-white/80 font-mono text-[10px] font-extrabold uppercase tracking-wider">
                        {plan.interval} PASS
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black uppercase tracking-[-0.03em] text-white">
                      {plan.title}
                    </h3>
                  </div>

                  {/* Pricing Display: Base Price vs Sale Price */}
                  <div className="p-4 rounded-[10px] bg-black/40 border border-white/10 mb-6">
                    <div className="text-[10px] text-white/50 uppercase font-extrabold tracking-wider mb-1">
                      ACTIVE SALE PRICE
                    </div>
                    <div className="flex items-baseline gap-2.5">
                      {/* Sale Price */}
                      <span className="text-3xl sm:text-4xl font-black text-white tracking-tight font-mono">
                        {plan.salePrice}
                      </span>

                      {/* Base Price Strike-through */}
                      {plan.basePrice && plan.basePrice !== plan.salePrice && (
                        <span className="text-sm sm:text-base font-bold text-white/40 line-through font-mono">
                          {plan.basePrice}
                        </span>
                      )}

                      <span className="text-xs text-white/60 lowercase">
                        /{plan.interval.toLowerCase().replace("ly", "")}
                      </span>
                    </div>

                    {plan.basePrice && plan.basePrice !== plan.salePrice && (
                      <div className="mt-2 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        <span>Limited Promotional Rate</span>
                      </div>
                    )}
                  </div>

                  {/* WHAT IS INCLUDED */}
                  <div className="mb-5">
                    <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-2.5 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>WHAT IS INCLUDED</span>
                    </div>
                    <ul className="space-y-2">
                      {includedItems.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs text-white/80 leading-relaxed"
                        >
                          <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                          <span>{item}</span>
                        </li>
                      ))}
                      {includedItems.length === 0 && (
                        <li className="text-xs text-white/40 italic">
                          Standard discipline floor access
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* WHATS NOT INCLUDED */}
                  {notIncludedItems.length > 0 && (
                    <div className="mb-6 pt-3 border-t border-white/5">
                      <div className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2.5 flex items-center gap-1.5">
                        <X className="w-3.5 h-3.5 text-red-500/80 stroke-[2.5]" />
                        <span>WHATS NOT INCLUDED</span>
                      </div>
                      <ul className="space-y-2">
                        {notIncludedItems.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-xs text-white/40 leading-relaxed"
                          >
                            <div className="w-4 h-4 rounded-full bg-white/5 text-white/30 flex items-center justify-center shrink-0 mt-0.5">
                              <X className="w-2.5 h-2.5 stroke-[2.5]" />
                            </div>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* CTA Action Button */}
                <button
                  type="button"
                  onClick={() => handleEnrollPlan(plan)}
                  className={`w-full py-3 sm:py-3.5 rounded-[8px] font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer group shadow-lg mt-4 ${
                    isPopular
                      ? "bg-[var(--brand-primary,#FF1018)] hover:bg-[#ff252d] active:scale-95 text-white shadow-[0_8px_25px_rgba(255,16,24,0.45)]"
                      : "bg-white text-black hover:bg-white/90 active:scale-95"
                  }`}
                >
                  <span>SUBSCRIBE NOW</span>
                  <ArrowRight className="w-4 h-4 stroke-[3] transition-transform group-hover:translate-x-1" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredPlans.length === 0 && (
        <div className="p-12 rounded-[16px] bg-[#0c0c11] border border-white/10 text-center space-y-3 mb-16">
          <Calendar className="w-8 h-8 text-white/30 mx-auto" />
          <h4 className="text-base font-bold text-white">No plans available for this filter</h4>
          <p className="text-xs text-white/50 max-w-sm mx-auto">
            Try switching intervals or select another training discipline.
          </p>
        </div>
      )}

      {/* Auto-Fill Enrollment Modal */}
      {modalServiceAdapter && (
        <EnrollmentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          service={modalServiceAdapter}
        />
      )}

      {/* Instant Renewal Without Login Modal */}
      <RenewMembershipModal
        isOpen={isRenewModalOpen}
        onClose={() => setIsRenewModalOpen(false)}
      />
    </div>
  );
}
