"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Phone, Lock, Sparkles, LogIn, AlertCircle } from "lucide-react";
import { useMemberAuth } from "@/context/MemberAuthContext";
import { useRouter } from "next/navigation";

export default function MemberLoginModal({ isOpen, onClose }) {
  const { loginMember } = useMemberAuth();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!phone.trim() || !password) {
      setError("Please enter your registered phone number and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://musclegreedbackend.weprixe.in/api";

      const res = await fetch(`${apiUrl}/member/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to log in.");
      }

      loginMember(data.user, data.token);
      onClose();
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed. Check your phone & password.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99999] overflow-y-auto select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={loading ? null : onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          {/* Scrollable alignment wrapper */}
          <div className="flex min-h-full items-center justify-center p-3 sm:p-5 py-8 sm:py-12">
            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="relative w-full max-w-[440px] bg-gradient-to-b from-[#14141e] via-[#0c0c12] to-[#08080c] border border-white/15 rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.95)] overflow-hidden z-10 text-white p-6 sm:p-8 my-auto"
            >
              {/* Top Edge Glow */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)] to-transparent" />

              {/* Close Button */}
              {!loading && (
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}

              {/* Header */}
              <div className="text-center mb-6 pt-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 text-[var(--brand-primary,#FF1018)] text-[10px] font-black uppercase tracking-widest mb-3">
                  <Sparkles className="w-3 h-3" />
                  <span>ATHLETE PORTAL</span>
                </div>
                <h2 className="text-2xl font-black uppercase tracking-tight text-white">
                  MEMBER LOGIN
                </h2>
                <p className="text-xs text-white/60 mt-1">
                  Sign in to access your digital pass, renewals, and subscriptions.
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5 font-mono">
                    REGISTERED PHONE NUMBER
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-3 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)] focus:ring-1 focus:ring-[var(--brand-primary,#FF1018)]/40 transition-all font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5 font-mono">
                    PASSWORD
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-3 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)] focus:ring-1 focus:ring-[var(--brand-primary,#FF1018)]/40 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[var(--brand-primary,#FF1018)] to-[#d60b13] hover:from-[#ff2b32] hover:to-[var(--brand-primary,#FF1018)] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_25px_rgba(255,16,24,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2 hover:scale-[1.02]"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>AUTHENTICATING...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>LOG IN TO DASHBOARD</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-white/10 text-center">
                <p className="text-[11px] text-white/50">
                  Don&apos;t have an account yet?{" "}
                  <span className="text-white/80">
                    Subscribe to any gym plan to automatically register.
                  </span>
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
