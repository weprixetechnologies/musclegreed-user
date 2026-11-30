"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Zap,
  CheckCircle2,
  Phone,
  Mail,
  User,
  MessageSquare,
  Clock,
  ShieldCheck,
} from "lucide-react";

const INQUIRY_TYPES = [
  "Free Trial Day Pass",
  "Discipline & Program Advice",
  "1-on-1 Personal Coaching",
  "Membership & Billing",
];

export default function ContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inquiryType, setInquiryType] = useState(INQUIRY_TYPES[0]);
  const [message, setMessage] = useState("");
  const [autoFilled, setAutoFilled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Auto fill feature for phone/contact
  const handleAutoFill = () => {
    setPhone("+1 (555) 892-4766");
    if (!fullName) setFullName("Alex Mercer");
    if (!email) setEmail("alex.mercer@gmail.com");
    if (!message)
      setMessage("I would like to schedule a walk-through and claim my Day 1 trial pass for Muscle Training.");
    setAutoFilled(true);
    setTimeout(() => setAutoFilled(false), 2500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;

    setIsSubmitting(true);

    // 2-Second fake spinner
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 2000);
  };

  return (
    <div className="w-full rounded-[16px] bg-[#0c0c11] border border-white/10 p-6 sm:p-8 md:p-10 relative overflow-hidden">
      {/* Subtle top edge glow */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)] to-transparent" />

      {!isSuccess ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div>
              <h3 className="text-xl sm:text-2xl font-black uppercase text-white tracking-[-0.03em]">
                SEND A DIRECT DISPATCH
              </h3>
              <p className="text-xs text-white/60">
                Our duty coach reviews all inquiries within 15 minutes.
              </p>
            </div>

            {/* Auto-fill trigger button */}
            <button
              type="button"
              onClick={handleAutoFill}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto text-[11px] font-bold uppercase tracking-wider text-[var(--brand-primary,#FF1018)] hover:text-[#ff3a42] bg-[var(--brand-primary,#FF1018)]/10 hover:bg-[var(--brand-primary,#FF1018)]/20 px-3 py-1.5 rounded-[5px] border border-[var(--brand-primary,#FF1018)]/30 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>{autoFilled ? "✓ Auto-Filled!" : "⚡ Quick Auto-Fill"}</span>
            </button>
          </div>

          {/* Inquiry Type Chips */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-2">
              Topic of Inquiry
            </label>
            <div className="flex flex-wrap gap-2">
              {INQUIRY_TYPES.map((type) => {
                const isSelected = inquiryType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setInquiryType(type)}
                    className={`text-xs font-bold uppercase px-3 py-1.5 rounded-[6px] transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-white text-black border-white font-extrabold shadow-sm"
                        : "bg-[#141419] text-white/70 border-white/10 hover:border-white/30"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full Name & Email (2 cols on md) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                Full Name <span className="text-[var(--brand-primary,#FF1018)]">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Marcus Stone"
                  className="w-full pl-9 pr-3 py-2.5 rounded-[6px] bg-[#141419] border border-white/15 focus:border-[var(--brand-primary,#FF1018)] focus:outline-none text-xs sm:text-sm text-white placeholder-white/30 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="marcus@ironbreed.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-[6px] bg-[#141419] border border-white/15 focus:border-[var(--brand-primary,#FF1018)] focus:outline-none text-xs sm:text-sm text-white placeholder-white/30 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Phone Number with Auto-fill styling */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
              Phone Number <span className="text-[var(--brand-primary,#FF1018)]">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/40">
                <Phone className="w-4 h-4" />
              </div>
              <input
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className={`w-full pl-9 pr-3 py-2.5 rounded-[6px] bg-[#141419] border ${
                  autoFilled
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-white/15 focus:border-[var(--brand-primary,#FF1018)]"
                } focus:outline-none text-xs sm:text-sm text-white placeholder-white/30 transition-all`}
              />
            </div>
            <p className="text-[10px] text-white/40 mt-1">
              Used for prompt phone call or SMS confirmation.
            </p>
          </div>

          {/* Message Area */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
              Brief Message / Goals (Optional)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what you want to achieve or when you'd like to visit..."
              className="w-full p-3 rounded-[6px] bg-[#141419] border border-white/15 focus:border-[var(--brand-primary,#FF1018)] focus:outline-none text-xs sm:text-sm text-white placeholder-white/30 transition-colors resize-none"
            />
          </div>

          {/* Submit Button with Fake 2s Spinner */}
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-[48px] rounded-[6px] bg-[var(--brand-primary,#FF1018)] hover:bg-[#ff252d] active:scale-[0.99] disabled:opacity-85 text-white font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(255,16,24,0.4)] transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2.5">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>TRANSMITTING MESSAGE... (2s)</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>DISPATCH MESSAGE</span>
                  <Send className="w-4 h-4" />
                </div>
              )}
            </button>
          </div>
        </form>
      ) : (
        /* ================= SUCCESS STATE ================= */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="py-10 text-center flex flex-col items-center"
        >
          <div className="relative mb-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
            </div>
            <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl pointer-events-none" />
          </div>

          <div className="inline-block px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-2">
            DISPATCH RECEIVED
          </div>

          <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-[-0.04em] text-white mb-2">
            WE HAVE RECEIVED YOUR MESSAGE!
          </h3>

          <p className="text-xs sm:text-sm text-white/70 max-w-[420px] mb-6">
            Thanks <strong className="text-white">{fullName}</strong>. Your inquiry regarding <strong className="text-white">{inquiryType}</strong> has been assigned to our front desk duty coach.
          </p>

          <div className="w-full max-w-[420px] p-3.5 rounded-[8px] bg-[#141419] border border-white/10 text-left mb-6 text-xs text-white/80 space-y-2">
            <div className="flex justify-between">
              <span className="text-white/50">Contact Registered:</span>
              <span className="font-bold text-[var(--brand-primary,#FF1018)]">{phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Estimated Callback:</span>
              <span className="font-bold text-emerald-400">&lt; 15 Minutes</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsSuccess(false);
              setMessage("");
            }}
            className="px-6 py-2.5 rounded-[6px] bg-white hover:bg-neutral-200 text-black font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md"
          >
            SEND ANOTHER MESSAGE
          </button>
        </motion.div>
      )}
    </div>
  );
}
