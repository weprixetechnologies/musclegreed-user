"use client";

import { ShieldCheck, Award, Zap, RefreshCw } from "lucide-react";

export default function ServicesGuarantee() {
  return (
    <div className="w-full mt-16 sm:mt-20 p-6 sm:p-8 md:p-10 rounded-[14px] bg-[#0c0c11] border border-white/10 relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-radial from-[var(--brand-primary,#FF1018)]/10 via-transparent to-transparent pointer-events-none blur-3xl" />
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)]/40 to-transparent" />

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        {/* Perk 1 */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-[10px] bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 flex items-center justify-center text-[var(--brand-primary,#FF1018)] shrink-0">
            <ShieldCheck className="w-6 h-6 stroke-[2]" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-black uppercase text-white mb-1">
              14-Day Ironclad Guarantee
            </h4>
            <p className="text-xs text-white/60 leading-relaxed">
              If your first two weeks don&apos;t shatter your expectations, we will refund 100% of your pass immediately. No questions asked.
            </p>
          </div>
        </div>

        {/* Perk 2 */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-[10px] bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0">
            <Award className="w-6 h-6 stroke-[2]" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-black uppercase text-white mb-1">
              Complimentary Induction Pass
            </h4>
            <p className="text-xs text-white/60 leading-relaxed">
              Every enrollment includes a 1-on-1 movement screening and biometric scan with our senior coaching staff.
            </p>
          </div>
        </div>

        {/* Perk 3 */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-[10px] bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 flex items-center justify-center text-[var(--brand-primary,#FF1018)] shrink-0">
            <RefreshCw className="w-6 h-6 stroke-[2]" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-black uppercase text-white mb-1">
              Zero Long-Term Lock-in
            </h4>
            <p className="text-xs text-white/60 leading-relaxed">
              All plans operate on month-to-month flexibility. Upgrade, pause, or switch between disciplines with one click.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
