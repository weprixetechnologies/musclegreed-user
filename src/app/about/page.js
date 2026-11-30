import Header from "@/components/Header";
import Link from "next/link";
import {
  Flame,
  ShieldCheck,
  Trophy,
  Dumbbell,
  Users,
  Target,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export const metadata = {
  title: "About The Iron Breed | MUSCLEGREED",
  description:
    "Learn the story and philosophy behind MUSCLEGREED. Founded by competitors, built for athletes who refuse to settle for mediocre commercial gyms.",
};

const COACHES = [
  {
    name: "Marcus 'The Titan' Vance",
    role: "Head of Hypertrophy & Biomechanics",
    accolade: "IFBB Pro Bodybuilder · 14 Yrs Coaching",
    image: "/images/avatar-1.jpg",
    bio: "Specializes in high-threshold motor unit recruitment, eccentric overload, and weak-point reconstruction.",
  },
  {
    name: "Viktor 'The Anvil' Sidorov",
    role: "National Arm Wrestling Director",
    accolade: "Multi-Time National Pulling Champion",
    image: "/images/avatar-2.jpg",
    bio: "Pioneered our tendon density conditioning protocols and pronation/cupping strength systems.",
  },
  {
    name: "Elena Torres",
    role: "Director of Aquatic Endurance",
    accolade: "Olympic Trials Qualifier · Master Swim Coach",
    image: "/images/avatar-3.jpg",
    bio: "Translates competitive lap swimming mechanics into low-impact, high-cadence conditioning for strength athletes.",
  },
  {
    name: "Jaxson 'Grim' Cross",
    role: "Lead Combat & MMA Coach",
    accolade: "Pro MMA Veteran · Golden Gloves Boxer",
    image: "/images/avatar-1.jpg",
    bio: "Teaches brutal, disciplined striking fundamentals, defensive footwork, and high-intensity combative conditioning.",
  },
];

const PILLARS = [
  {
    icon: Dumbbell,
    title: "UNCOMPROMISED HARDWARE",
    description:
      "We do not cut corners with cheap selectorized machines or plastic dumbbells. Eleiko competition bars, solid oak platforms, calibrated kilo plates, and dumbbells extending to 150 lbs.",
  },
  {
    icon: Target,
    title: "BIOMECHANICAL RIGOR",
    description:
      "Every repetition has a neurological purpose. Our training systems marry sports science with progressive overload, ensuring joint longevity alongside maximum contractile hypertrophy.",
  },
  {
    icon: Users,
    title: "THE IRON BROTHERHOOD",
    description:
      "No tripods blocking walkways. No fitness vanity. When you walk through our doors, you enter a brotherhood of focused lifters who demand excellence from themselves and each other.",
  },
];

export default function AboutPage() {
  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-white overflow-x-clip">
      {/* Top Fixed Header */}
      <Header isFixed={true} />

      {/* Atmospheric Ambient Lighting Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] left-[10%] w-[650px] h-[650px] bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent blur-[120px]" />
        <div className="absolute top-[40%] right-[5%] w-[600px] h-[600px] bg-radial from-[var(--brand-primary,#FF1018)]/10 via-transparent to-transparent blur-[140px]" />
        <div className="absolute -bottom-[10%] left-[25%] w-[500px] h-[500px] bg-radial from-[#1e1e24]/40 via-transparent to-transparent blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pb-20 sm:pb-28">
        {/* Page Hero */}
        <div className="relative w-full pt-28 sm:pt-32 md:pt-36 pb-12 sm:pb-16 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 text-[var(--brand-primary,#FF1018)] text-[10px] sm:text-xs font-black uppercase tracking-widest mb-4">
            <span className="w-2 h-2 rounded-full bg-[var(--brand-primary,#FF1018)] animate-pulse" />
            <span>THE MUSCLEGREED MANIFESTO</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-[-0.05em] leading-[0.95] max-w-[950px] mb-4 text-white">
            NOT JUST A GYM.
            <br />
            A <span className="stroke-red-outline">BROTHERHOOD</span> OF IRON.
          </h1>

          <p className="text-xs sm:text-sm md:text-base text-white/70 max-w-[660px] mb-8 leading-relaxed px-4">
            Forged in 2019 as the unapologetic antidote to soft commercial fitness chains. We built the facility we always wanted to train in: heavy, loud, scientific, and relentlessly driven.
          </p>

          {/* Metric Stats Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-[840px] w-full px-2 mb-6">
            <div className="p-4 rounded-[10px] bg-[#0c0c11] border border-white/10 text-center">
              <div className="text-2xl sm:text-3xl font-black text-white">18,000</div>
              <div className="text-[10px] sm:text-[11px] font-bold text-white/50 uppercase mt-0.5">Sq Ft Iron Floor</div>
            </div>
            <div className="p-4 rounded-[10px] bg-[#0c0c11] border border-white/10 text-center">
              <div className="text-2xl sm:text-3xl font-black text-[var(--brand-primary,#FF1018)]">40,000+</div>
              <div className="text-[10px] sm:text-[11px] font-bold text-white/50 uppercase mt-0.5">Lbs Calibrated Steel</div>
            </div>
            <div className="p-4 rounded-[10px] bg-[#0c0c11] border border-white/10 text-center">
              <div className="text-2xl sm:text-3xl font-black text-white">2,400+</div>
              <div className="text-[10px] sm:text-[11px] font-bold text-white/50 uppercase mt-0.5">Active Athletes</div>
            </div>
            <div className="p-4 rounded-[10px] bg-[#0c0c11] border border-white/10 text-center">
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">24/7</div>
              <div className="text-[10px] sm:text-[11px] font-bold text-white/50 uppercase mt-0.5">Keycard Access</div>
            </div>
          </div>
        </div>

        {/* Narrative Section: The Anti-Commercial Gym */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-12 p-6 sm:p-10 rounded-[16px] bg-[#0c0c11] border border-white/10">
          <div className="lg:col-span-7">
            <span className="text-[10px] uppercase font-bold text-[var(--brand-primary,#FF1018)] tracking-widest block mb-2">
              WHY WE EXIST
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-[-0.04em] text-white mb-4">
              COMMERCIAL GYMS ARE DESIGNED FOR YOU TO FAIL. WE ARE NOT.
            </h2>
            <div className="space-y-3.5 text-xs sm:text-sm text-white/70 leading-relaxed">
              <p>
                Most modern gym franchises budget on 80% of members never showing up after January. They ban chalk. They sound-dampen the weights. They penalize lifters for pushing hard.
              </p>
              <p>
                At MUSCLEGREED, every inch of our floor is designed for high-performance execution. Whether you are prepping for a powerlifting meet, refining your arm wrestling top-roll, or completing high-cadence anaerobic hip-hop conditioning, you are surrounded by coaches and lifters who hold you to a higher standard.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/services"
                className="px-6 py-3 rounded-[6px] bg-[var(--brand-primary,#FF1018)] hover:bg-[#ff252d] text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_8px_20px_rgba(255,16,24,0.35)] transition-all cursor-pointer"
              >
                <span>EXPLORE OUR SERVICES</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </Link>
              <Link
                href="/subscriptions"
                className="px-6 py-3 rounded-[6px] bg-white/10 hover:bg-white/20 text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 border border-white/15 transition-all cursor-pointer"
              >
                <span>MEMBERSHIP TIERS</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-[12px] overflow-hidden border border-white/15 shadow-2xl group">
              <img
                src="/images/hero-card-1-hd.jpg"
                alt="MuscleGreed Iron Training"
                className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="text-[10px] uppercase font-bold text-[var(--brand-primary,#FF1018)]">The Heavy Iron Pit</div>
                <div className="text-sm font-extrabold text-white">Eleiko Platforms &amp; Competition Racks</div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Core Pillars */}
        <div className="my-16 sm:my-20">
          <div className="text-center mb-10">
            <span className="text-[10px] uppercase font-bold text-[var(--brand-primary,#FF1018)] tracking-widest block mb-1">
              THE VALUES THAT SHAPE US
            </span>
            <h3 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-[-0.04em]">
              OUR THREE IRON PILLARS
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="p-6 sm:p-8 rounded-[14px] bg-[#0c0c11] border border-white/10 hover:border-white/25 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-[10px] bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 flex items-center justify-center text-[var(--brand-primary,#FF1018)] mb-4">
                      <Icon className="w-6 h-6 stroke-[2]" />
                    </div>
                    <h4 className="text-base sm:text-lg font-black uppercase text-white mb-2">
                      {pillar.title}
                    </h4>
                    <p className="text-xs text-white/60 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Master Coaches Section */}
        <div className="my-16 sm:my-20">
          <div className="text-center mb-10">
            <span className="text-[10px] uppercase font-bold text-[var(--brand-primary,#FF1018)] tracking-widest block mb-1">
              WORLD-CLASS LEADERSHIP
            </span>
            <h3 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-[-0.04em]">
              THE MASTER COACHING STAFF
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COACHES.map((coach, idx) => (
              <div
                key={idx}
                className="rounded-[12px] bg-[#0c0c11] border border-white/10 overflow-hidden flex flex-col hover:border-[var(--brand-primary,#FF1018)]/40 transition-all group"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-black/60">
                  <img
                    src={coach.image}
                    alt={coach.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-2.5 left-3 right-3 text-[10px] font-bold text-[var(--brand-primary,#FF1018)] uppercase">
                    {coach.accolade}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-black uppercase text-white">
                      {coach.name}
                    </h4>
                    <div className="text-[11px] font-semibold text-white/50 mb-2">
                      {coach.role}
                    </div>
                    <p className="text-[11px] text-white/60 leading-relaxed">
                      {coach.bio}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 p-8 sm:p-12 rounded-[16px] bg-gradient-to-r from-[#14141c] via-[#0f0f14] to-[#14141c] border border-[var(--brand-primary,#FF1018)]/30 shadow-2xl text-center flex flex-col items-center">
          <span className="text-[var(--brand-primary,#FF1018)] text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 fill-current" />
            COME FEEL THE ATMOSPHERE
          </span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase text-white max-w-[650px] mb-4">
            CLAIM YOUR COMPLIMENTARY DAY 1 ORIENTATION PASS
          </h2>
          <p className="text-xs sm:text-sm text-white/70 max-w-[480px] mb-6">
            Tour the facility, meet our lead trainers, and experience the energy of MUSCLEGREED firsthand.
          </p>
          <Link
            href="/services"
            className="px-8 py-3.5 rounded-[6px] bg-[var(--brand-primary,#FF1018)] hover:bg-[#ff252d] text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_8px_25px_rgba(255,16,24,0.4)] cursor-pointer"
          >
            <span>ENROL IN A SERVICE</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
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
            <Link href="/services" className="hover:text-white transition-colors">Services</Link>
            <Link href="/subscriptions" className="hover:text-white transition-colors">Subscriptions</Link>
            <Link href="/about" className="text-[var(--brand-primary,#FF1018)] hover:text-white transition-colors">About</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
