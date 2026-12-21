"use client";

import Link from "next/link";
import { useBranding } from "@/context/BrandingContext";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowUpRight,
  ShieldAlert,
} from "lucide-react";

export default function Footer() {
  const { branding } = useBranding();

  return (
    <footer className="relative z-30 w-full bg-[#050508] border-t border-white/10 text-white select-none">
      {/* Upper Main Footer Grid */}
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 md:px-10 pt-16 sm:pt-20 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Info Column (4 cols) */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <Link href="/" className="inline-block mb-4">
                {branding?.logoUrl ? (
                  <img
                    src={branding.logoUrl}
                    alt={branding.logoText || "MuscleGreed"}
                    className="h-8 sm:h-9 w-auto max-w-[180px] object-contain"
                  />
                ) : (
                  <span className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.06em] text-white">
                    {branding?.logoText || "MUSCLE"}
                    <span className="text-brand-primary font-black">
                      {branding?.logoHighlight || "GREED"}
                    </span>
                  </span>
                )}
              </Link>

              <p className="text-white/65 text-xs sm:text-sm leading-relaxed max-w-[340px] mb-6">
                The premier athletic sanctuary for strength athletes, powerlifters, and bodybuilders.
                Calibrated competition steel, biomechanical rigor, and an unbreakable culture.
              </p>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-[#0c0c11] border border-white/10 text-[11px] font-bold text-white/80">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>FACILITY STATUS: OPEN 24/7/365</span>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-3">
              {/* Instagram */}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow MuscleGreed on Instagram"
                className="w-9 h-9 rounded-[8px] bg-[#0c0c11] hover:bg-brand-primary border border-white/10 hover:border-brand-primary flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              {/* YouTube */}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Subscribe to MuscleGreed on YouTube"
                className="w-9 h-9 rounded-[8px] bg-[#0c0c11] hover:bg-brand-primary border border-white/10 hover:border-brand-primary flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
              {/* X / Twitter */}
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow MuscleGreed on X"
                className="w-9 h-9 rounded-[8px] bg-[#0c0c11] hover:bg-brand-primary border border-white/10 hover:border-brand-primary flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-white mb-4 sm:mb-5">
              EXPLORE
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm font-bold text-white/60">
              <li>
                <Link href="/" className="hover:text-brand-primary transition-colors flex items-center gap-1 group">
                  <span>Home</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-brand-primary transition-colors flex items-center gap-1 group">
                  <span>Gym Shop &amp; Gear</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-brand-primary transition-colors flex items-center gap-1 group">
                  <span>Services &amp; Programs</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link href="/subscriptions" className="hover:text-brand-primary transition-colors flex items-center gap-1 group">
                  <span>Membership Tiers</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brand-primary transition-colors flex items-center gap-1 group">
                  <span>About Us</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand-primary transition-colors flex items-center gap-1 group">
                  <span>Contact &amp; Visit</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Programs (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-white mb-4 sm:mb-5">
              DISCIPLINES
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-white/60">
              <li>
                <Link href="/services" className="hover:text-white transition-colors block">
                  <span className="font-bold text-white/80 block">Hypertrophy &amp; Biomechanics</span>
                  <span className="text-[11px] text-white/40">Eccentric overload &amp; contractile recruitment</span>
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors block">
                  <span className="font-bold text-white/80 block">Competitive Arm Wrestling</span>
                  <span className="text-[11px] text-white/40">Tendon density, cupping &amp; pronation</span>
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors block">
                  <span className="font-bold text-white/80 block">Aquatic Endurance</span>
                  <span className="text-[11px] text-white/40">Low-impact anaerobic power</span>
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors block">
                  <span className="font-bold text-white/80 block">Hip-Hop Conditioning</span>
                  <span className="text-[11px] text-white/40">High-tempo explosive mobility</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Location & Contact (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-white mb-4 sm:mb-5">
              HEADQUARTERS
            </h4>
            <div className="space-y-3.5 text-xs text-white/65">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-primary flex-shrink-0 mt-0.5" />
                <span>
                  1420 Iron Forge Blvd, Suite 100<br />
                  Metro Industrial District, NY 10001
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-primary flex-shrink-0" />
                <a href="tel:+18005554733" className="hover:text-white transition-colors">
                  +1 (800) 555-GREED
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-primary flex-shrink-0" />
                <a href="mailto:dispatch@musclegreed.com" className="hover:text-white transition-colors">
                  dispatch@musclegreed.com
                </a>
              </div>

              <div className="pt-2 border-t border-white/10">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div className="text-[11px]">
                    <span className="text-white font-bold block">Keycard Access: 24/7/365</span>
                    <span className="text-white/40 block">Coaching Staff: Mon-Sat 6AM-10PM</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal / Copyright Bar */}
      <div className="w-full border-t border-white/10 bg-[#030305] py-6 px-5 sm:px-8 md:px-10">
        <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/45">
          <div>
            &copy; 2026 MUSCLEGREED Inc. All rights reserved. Unapologetic Iron Culture.
          </div>

          <div className="flex items-center gap-5 font-medium">
            <Link href="/about" className="hover:text-white transition-colors">
              Code of Conduct
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Facility Safety
            </Link>
            <Link href="/subscriptions" className="hover:text-white transition-colors">
              Membership Agreement
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
