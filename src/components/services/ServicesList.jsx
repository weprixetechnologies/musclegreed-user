"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter, ShieldCheck, Flame } from "lucide-react";
import ServiceDropdownCard from "./ServiceDropdownCard";
import EnrollmentModal from "./EnrollmentModal";
import { SERVICES_DATA, CATEGORIES } from "@/data/servicesData";

export default function ServicesList({ initialServices }) {
  const servicesSource =
    initialServices && initialServices.length > 0
      ? initialServices
      : SERVICES_DATA;

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  // Default open the first service so visitors immediately see the dropdown service box
  const [openServiceId, setOpenServiceId] = useState(
    servicesSource[0]?.id || "muscle-training"
  );

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(servicesSource[0]);

  // Handle Toggle Dropdown Box
  const handleToggle = (id) => {
    setOpenServiceId((prev) => (prev === id ? null : id));
  };

  // Handle ENROL NOW Click
  const handleEnroll = (service) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  // Filtered Services
  const filteredServices = servicesSource.filter((service) => {
    const matchesCategory =
      activeCategory === "all" || service.category === activeCategory;
    const matchesSearch =
      searchQuery.trim() === "" ||
      (service.title && service.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (service.tagline && service.tagline.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (service.overview && service.overview.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full">
      {/* Category Filter Pills & Search Bar Strip */}
      <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar w-full md:w-auto pb-1 md:pb-0">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`text-[11px] sm:text-xs font-black uppercase tracking-wider px-3.5 sm:px-4 py-2 rounded-[6px] transition-all whitespace-nowrap cursor-pointer border ${
                  isActive
                    ? "bg-white text-black border-white shadow-lg font-extrabold"
                    : "bg-[#0e0e13] text-white/70 border-white/10 hover:border-white/30 hover:text-white"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Quick Search */}
        <div className="relative w-full md:w-[260px] shrink-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
            <Search className="w-3.5 h-3.5" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search disciplines..."
            className="w-full pl-8 pr-3 py-2 rounded-[6px] bg-[#0e0e13] border border-white/10 focus:border-[var(--brand-primary,#FF1018)] focus:outline-none text-xs text-white placeholder-white/30 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-xs text-white/40 hover:text-white"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Services Dropdown Cards Container */}
      <div className="space-y-4 sm:space-y-5">
        {filteredServices.length > 0 ? (
          filteredServices.map((service) => (
            <ServiceDropdownCard
              key={service.id}
              service={service}
              isOpen={openServiceId === service.id}
              onToggle={() => handleToggle(service.id)}
              onEnroll={handleEnroll}
            />
          ))
        ) : (
          <div className="p-12 text-center rounded-[12px] bg-[#0c0c10] border border-white/10">
            <Flame className="w-8 h-8 text-[var(--brand-primary,#FF1018)] mx-auto mb-2 opacity-50" />
            <p className="text-white font-bold text-sm">No services found matching &quot;{searchQuery}&quot;</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("all");
              }}
              className="mt-3 text-xs text-[var(--brand-primary,#FF1018)] underline font-bold cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Conversion Banner Below Services */}
      <div className="mt-8 p-4 rounded-[10px] bg-gradient-to-r from-[var(--brand-primary,#FF1018)]/15 via-[#121217] to-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[var(--brand-primary,#FF1018)]/20 flex items-center justify-center text-[var(--brand-primary,#FF1018)] shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black uppercase text-white">Can&apos;t decide which discipline fits you?</div>
            <div className="text-[11px] text-white/60">Enrol in any program today — you can switch anytime during your trial period.</div>
          </div>
        </div>
        <button
          onClick={() => handleEnroll(SERVICES_DATA[0])}
          className="px-4 py-2 rounded-[5px] bg-white text-black hover:bg-neutral-200 text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer shadow-md"
        >
          CLAIM TRIAL PASS
        </button>
      </div>

      {/* The Centralized Enrollment Modal */}
      <EnrollmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        service={selectedService}
        allServices={SERVICES_DATA}
        onSelectService={(s) => setSelectedService(s)}
      />
    </div>
  );
}
