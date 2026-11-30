import Header from "@/components/Header";
import ContactForm from "@/components/contact/ContactForm";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Car,
  MessageCircle,
  ShieldCheck,
  Flame,
  ArrowRight,
} from "lucide-react";

export const metadata = {
  title: "Contact & Facility Location | MUSCLEGREED",
  description:
    "Get in touch with MUSCLEGREED coaches, visit our 18,000 sq ft facility, or request your complimentary Day 1 orientation pass.",
};

const CONTACT_METHODS = [
  {
    icon: MapPin,
    title: "IRON HEADQUARTERS",
    detail: "404 Iron Foundry Way, Metro District",
    subtext: "Free athlete parking on-site (60 dedicated stalls)",
  },
  {
    icon: Phone,
    title: "DIRECT COACH LINE",
    detail: "+1 (555) 892-4766",
    subtext: "Call or text 7 days a week (6 AM – 10 PM)",
  },
  {
    icon: Mail,
    title: "ATHLETE DISPATCH",
    detail: "contact@musclegreed.com",
    subtext: "Average response time: under 15 minutes",
  },
  {
    icon: Clock,
    title: "OPERATING HOURS",
    detail: "24/7/365 Member Keycard Access",
    subtext: "Staffed Hours: Mon–Sat 6 AM – 10 PM · Sun 8 AM – 6 PM",
  },
];

export default function ContactPage() {
  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-white overflow-x-clip">
      {/* Top Fixed Header */}
      <Header isFixed={true} />

      {/* Atmospheric Ambient Lighting Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] left-[20%] w-[650px] h-[650px] bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent blur-[120px]" />
        <div className="absolute top-[45%] -right-[10%] w-[600px] h-[600px] bg-radial from-[var(--brand-primary,#FF1018)]/10 via-transparent to-transparent blur-[140px]" />
        <div className="absolute -bottom-[10%] left-[10%] w-[500px] h-[500px] bg-radial from-[#1e1e24]/40 via-transparent to-transparent blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pb-20 sm:pb-28">
        {/* Page Hero */}
        <div className="relative w-full pt-28 sm:pt-32 md:pt-36 pb-12 sm:pb-16 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 text-[var(--brand-primary,#FF1018)] text-[10px] sm:text-xs font-black uppercase tracking-widest mb-4">
            <span className="w-2 h-2 rounded-full bg-[var(--brand-primary,#FF1018)] animate-pulse" />
            <span>DIRECT ATHLETE COMMUNICATIONS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-[-0.05em] leading-[0.95] max-w-[900px] mb-4 text-white">
            DIRECT ACCESS.
            <br />
            TALK TO A <span className="stroke-red-outline">COACH</span>.
          </h1>

          <p className="text-xs sm:text-sm md:text-base text-white/70 max-w-[620px] mb-8 leading-relaxed px-4">
            Have questions about our training disciplines, scheduling, or personal coaching? Reach out below, or walk through our doors for a personal orientation.
          </p>
        </div>

        {/* 2-Column Responsive Layout: Information Grid & Interactive Contact Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-start">
          {/* Column 1: Contact Details & Facility Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {CONTACT_METHODS.map((method, idx) => {
              const Icon = method.icon;
              return (
                <div
                  key={idx}
                  className="p-5 rounded-[12px] bg-[#0c0c11] border border-white/10 hover:border-white/20 transition-all flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-[8px] bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 flex items-center justify-center text-[var(--brand-primary,#FF1018)] shrink-0">
                    <Icon className="w-5 h-5 stroke-[2]" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
                      {method.title}
                    </div>
                    <div className="text-sm font-black text-white mt-0.5">
                      {method.detail}
                    </div>
                    <div className="text-[11px] text-white/60 mt-0.5">
                      {method.subtext}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Direct WhatsApp Instant Card */}
            <div className="p-5 rounded-[12px] bg-gradient-to-r from-emerald-950/40 via-[#0c0c11] to-[#0c0c11] border border-emerald-500/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-emerald-400">
                    Instant WhatsApp Line
                  </div>
                  <div className="text-xs font-bold text-white">
                    Chat with Duty Trainer
                  </div>
                </div>
              </div>
              <a
                href="https://wa.me/"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-[5px] bg-emerald-500 hover:bg-emerald-400 text-black font-black text-[10px] uppercase tracking-wider shrink-0"
              >
                OPEN CHAT
              </a>
            </div>

            {/* Parking & Facility Note */}
            <div className="p-4 rounded-[10px] bg-[#121217] border border-white/5 flex items-start gap-3">
              <Car className="w-5 h-5 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
              <div className="text-[11px] text-white/70 leading-relaxed">
                <strong className="text-white block font-bold mb-0.5">Visiting The Facility:</strong>
                Athlete check-in is located immediately through the double glass doors. First-time visitors receive locker privileges and complimentary towels.
              </div>
            </div>
          </div>

          {/* Column 2: Interactive Contact Form (7 cols) */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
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
            <Link href="/services" className="hover:text-white transition-colors">Services</Link>
            <Link href="/subscriptions" className="hover:text-white transition-colors">Subscriptions</Link>
            <Link href="/about" className="hover:text-white transition-colors">About</Link>
            <Link href="/contact" className="text-[var(--brand-primary,#FF1018)] hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
