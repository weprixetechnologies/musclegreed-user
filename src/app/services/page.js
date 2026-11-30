import Header from "@/components/Header";
import ServicesHero from "@/components/services/ServicesHero";
import ServicesList from "@/components/services/ServicesList";
import ServicesGuarantee from "@/components/services/ServicesGuarantee";
import ServicesFAQ from "@/components/services/ServicesFAQ";
import Link from "next/link";
import { ArrowUpRight, Flame, MapPin, Mail, Phone } from "lucide-react";

export const metadata = {
  title: "Flagship Disciplines & Services | MUSCLEGREED",
  description:
    "Explore our elite training programs: Bodybuilding, Arm Wrestling, Hip-Hop Conditioning, Swimming, and Combat MMA. Claim your induction pass today.",
};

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

export default async function ServicesPage() {
  const services = await getServicesData();

  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-white overflow-x-clip">
      {/* Top Fixed Brand Header */}
      <Header isFixed={true} />

      {/* Atmospheric Ambient Lighting Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] -left-[10%] w-[650px] h-[650px] bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent blur-[120px]" />
        <div className="absolute top-[40%] -right-[15%] w-[600px] h-[600px] bg-radial from-[var(--brand-primary,#FF1018)]/10 via-transparent to-transparent blur-[140px]" />
        <div className="absolute -bottom-[10%] left-[20%] w-[500px] h-[500px] bg-radial from-[#1e1e24]/40 via-transparent to-transparent blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pb-20 sm:pb-28">
        {/* 1. Page Hero Banner */}
        <ServicesHero />

        {/* 2. Interactive Services List with Dropdown Service Boxes & Auto-Fill Enrollment Modal */}
        <ServicesList initialServices={services} />

        {/* 3. Ironclad Guarantee & Perks */}
        <ServicesGuarantee />

        {/* 4. Frequently Asked Questions */}
        <ServicesFAQ />

        {/* 5. Final Conversion Bottom CTA Banner */}
        <div className="mt-16 sm:mt-24 p-8 sm:p-12 rounded-[16px] bg-gradient-to-br from-[#121217] via-[#0b0b0e] to-[#121217] border border-[var(--brand-primary,#FF1018)]/40 shadow-[0_20px_60px_rgba(255,16,24,0.15)] relative overflow-hidden text-center flex flex-col items-center">
          <div className="absolute inset-0 bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent blur-2xl pointer-events-none" />

          <span className="text-[var(--brand-primary,#FF1018)] text-xs font-black uppercase tracking-[0.2em] mb-2 inline-flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 fill-current" />
            Limited Trial Passes Available
          </span>

          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black uppercase tracking-[-0.04em] text-white max-w-[700px] mb-4">
            START YOUR TRANSFORMATION WITH THE IRON BREED
          </h2>

          <p className="text-xs sm:text-sm text-white/70 max-w-[500px] mb-8 leading-relaxed">
            Join 2,400+ lifters who refuse mediocrity. Pick any discipline above, test the waters with our 14-day guarantee, and experience elite-tier coaching.
          </p>

          <Link
            href="/services"
            className="px-8 py-3.5 rounded-[6px] bg-[var(--brand-primary,#FF1018)] hover:bg-[#ff252d] active:scale-95 text-white font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 shadow-[0_10px_30px_rgba(255,16,24,0.4)] transition-all cursor-pointer"
          >
            <span>EXPLORE DISCIPLINES &amp; ENROL</span>
            <ArrowUpRight className="w-4 h-4 stroke-[3]" />
          </Link>
        </div>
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
            <Link href="/services" className="text-[var(--brand-primary,#FF1018)] hover:text-white transition-colors">Services</Link>
            <Link href="/#about" className="hover:text-white transition-colors">About</Link>
            <Link href="/#contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
