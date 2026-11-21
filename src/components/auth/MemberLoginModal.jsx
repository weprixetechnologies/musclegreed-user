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

  if (!isOpen || !mounted) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!phone.trim() || !password) {
      setError("Please enter your phone number and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const apiHost = typeof window !== "undefined" && window.location.hostname
        ? `http://${window.location.hostname}:5672`
        : "http://localhost:5672";

      const res = await fetch(`${apiHost}/api/member/login`, {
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

  const modalContent = (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] overflow-y-auto select-none">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={loading ? null : onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Scrollable alignment wrapper */}
        <div className="flex min-h-full items-center justify-center p-3 sm:p-5 py-8 sm:py-12">
          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-[440px] bg-[#0c0c10] border border-white/15 rounded-[14px] shadow-[0_25px_70px_rgba(0,0,0,0.95)] overflow-hidden z-10 text-white p-6 sm:p-7 my-auto"
          >
            {/* Top Edge Glow */}
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[#FF1018] to-transparent" />

            {/* Close Button */}
            {!loading && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            {/* Header */}
            <div className="text-center mb-6 pt-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF1018]/15 border border-[#FF1018]/30 text-[#FF1018] text-[10px] font-black uppercase tracking-widest mb-3">
                <Sparkles className="w-3 h-3" />
                <span>ATHLETE PORTAL</span>
              </div>
              <h2 className="text-2xl font-black uppercase tracking-tight text-white">
                MEMBER LOGIN
              </h2>
              <p className="text-xs text-white/60 mt-1">
                Sign in to manage your passes, renewals, and memberships.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#FF1018] shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                  REGISTERED PHONE NUMBER
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="+91 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#FF1018] transition-colors font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                  PASSWORD
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#FF1018] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-[#FF1018] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_20px_rgba(255,16,24,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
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
                  Choose a pass from Subscriptions to register automatically.
                </span>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
