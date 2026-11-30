"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";
import { SERVICE_FAQS } from "@/data/servicesData";

export default function ServicesFAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <div className="w-full mt-16 sm:mt-20">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold text-[var(--brand-primary,#FF1018)] tracking-widest mb-1.5">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>ENROLLMENT QUESTIONS</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-[-0.04em]">
          FREQUENTLY ASKED QUESTIONS
        </h3>
      </div>

      <div className="max-w-[840px] mx-auto space-y-3">
        {SERVICE_FAQS.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="rounded-[10px] bg-[#0c0c11] border border-white/10 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="w-full p-4 sm:p-5 flex items-center justify-between text-left cursor-pointer hover:bg-white/5 transition-colors"
              >
                <span className="text-xs sm:text-sm font-bold uppercase text-white tracking-wide pr-4">
                  {faq.question}
                </span>
                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="shrink-0 text-white/60"
                >
                  <ChevronDown className="w-4 h-4 stroke-[2.5]" />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="px-4 sm:px-5 pb-5 pt-1 text-xs text-white/70 leading-relaxed border-t border-white/5">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
