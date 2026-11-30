import Header from "@/components/Header";
import SubscriptionsPricing from "@/components/subscriptions/SubscriptionsPricing";
import ServicesGuarantee from "@/components/services/ServicesGuarantee";
import ServicesFAQ from "@/components/services/ServicesFAQ";
import Link from "next/link";
import { ArrowUpRight, Flame, ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Athlete Subscriptions & Passes | MUSCLEGREED",
  description:
    "Transparent pricing for serious lifters. Choose from Iron Flex, Core Black All-Access, or Titan VIP 1-on-1 coaching passes.",
};

async function getSubscriptionsData() {
  try {
    const res = await fetch('https://musclegreedbackend.weprixe.in/api/subscriptions', {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || null;
  } catch (error) {
    console.warn('Backend subscriptions API unreachable, using static fallback:', error.message);
    return null;
  }
}

async function getServicesData() {
  try {
    const res = await fetch('https://musclegreedbackend.weprixe.in/api/services', {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || null;
  } catch (error) {
    console.warn('Backend services API unreachable, using static fallback:', error.message);
    return null;
  }
}

export default async function SubscriptionsPage() {
  const [subscriptions, services] = await Promise.all([
    getSubscriptionsData(),
    getServicesData(),
  ]);

  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-white overflow-x-clip">
      {/* Top Fixed Header */}
      <Header isFixed={true} />

      {/* Atmospheric Ambient Lighting Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] right-[10%] w-[650px] h-[650px] bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent blur-[120px]" />
        <div className="absolute top-[45%] -left-[10%] w-[600px] h-[600px] bg-radial from-[var(--brand-primary,#FF1018)]/10 via-transparent to-transparent blur-[140px]" />
        <div className="absolute -bottom-[10%] right-[20%] w-[500px] h-[500px] bg-radial from-[#1e1e24]/40 via-transparent to-transparent blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pb-20 sm:pb-28">
        {/* Page Hero */}
        <div className="relative w-full pt-28 sm:pt-32 md:pt-36 pb-10 sm:pb-14 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 text-[var(--brand-primary,#FF1018)] text-[10px] sm:text-xs font-black uppercase tracking-widest mb-4">
            <span className="w-2 h-2 rounded-full bg-[var(--brand-primary,#FF1018)] animate-pulse" />
            <span>SERVICE-SPECIFIC MEMBERSHIPS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-[-0.05em] leading-[0.95] max-w-[900px] mb-4 text-white">
            INVEST IN RAW <span className="stroke-red-outline">STRENGTH</span>.
            <br />
            ZERO <span className="text-[var(--brand-primary,#FF1018)]">GIMMICKS</span>.
          </h1>

          <p className="text-xs sm:text-sm md:text-base text-white/70 max-w-[620px] mb-8 leading-relaxed px-4">
            Pick your discipline. Choose from weekly, monthly, or yearly passes with transparent pricing, zero hidden lock-ins, and clear inclusions.
          </p>
        </div>

        {/* Pricing Cards & Comparison */}
        <SubscriptionsPricing
          initialSubscriptions={subscriptions}
          initialServices={services}
        />

        {/* Guarantees & Perks */}
        <ServicesGuarantee />

        {/* FAQ */}
        <ServicesFAQ />
      </div>

      {/* Footer */}
      <footer className="relative z-10 w-full border-t border-white/10 bg-[#07070a] py-10 px-4 sm:px-6">
        <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <div className="flex items-center gap-2">
            <span className="text-white font-extrabold text-sm tracking-[-0.05em]">
              MUSCLE<span className="text-[var(--brand-primary,#FF1018)]">GREED</span>
            </span>
            <span>· Elite Athletic Facility</span>
          </div>
          <div>
            &copy; 2026 MUSCLEGREED. All Rights Reserved.
          </div>
          <div className="flex items-center gap-4 text-[11px] font-bold uppercase">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <Link href="/services" className="hover:text-white transition-colors">Services</Link>
            <Link href="/subscriptions" className="text-[var(--brand-primary,#FF1018)] hover:text-white transition-colors">Subscriptions</Link>
            <Link href="/about" className="hover:text-white transition-colors">About</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
