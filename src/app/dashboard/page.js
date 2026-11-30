"use client";

import { useState, useEffect, useMemo } from "react";
import Header from "@/components/Header";
import { useMemberAuth } from "@/context/MemberAuthContext";
import MemberLoginModal from "@/components/auth/MemberLoginModal";
import RenewMembershipModal from "@/components/subscriptions/RenewMembershipModal";
import CameraScannerModal from "@/components/attendance/CameraScannerModal";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Phone,
  ShieldCheck,
  Dumbbell,
  RotateCcw,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  ArrowRight,
  LogOut,
  PlusCircle,
  Copy,
  Check,
  QrCode,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  Receipt,
  ExternalLink,
  CreditCard,
  Activity,
  Flame,
  Waves,
  ShieldAlert,
  ArrowUpRight,
  Camera,
  LogIn as LogInIcon,
  LogOut as LogOutIcon,
} from "lucide-react";
import Link from "next/link";

// Service icon helper
function getServiceIcon(serviceTitle = "") {
  const t = serviceTitle.toLowerCase();
  if (t.includes("swim")) return <Waves className="w-4 h-4 text-cyan-400" />;
  if (t.includes("combat") || t.includes("mma") || t.includes("wrestl"))
    return <Flame className="w-4 h-4 text-amber-400" />;
  return <Dumbbell className="w-4 h-4 text-[var(--brand-primary,#FF1018)]" />;
}

// Format date helper
function formatDate(dateStr) {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

// Calculate remaining days
function getDaysRemaining(endDateStr) {
  if (!endDateStr) return null;
  try {
    const end = new Date(endDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  } catch {
    return null;
  }
}

export default function MemberDashboardPage() {
  const { member, token, isLoggedIn, logoutMember, loading } = useMemberAuth();
  const [memberships, setMemberships] = useState([]);
  const [loadingMemberships, setLoadingMemberships] = useState(false);
  const [error, setError] = useState("");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Filter and Search
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'active' | 'paused' | 'pending' | 'attendance' | 'receipts'
  const [searchQuery, setSearchQuery] = useState("");

  // Expandable sections for each card
  const [expandedCards, setExpandedCards] = useState({});

  // Digital Pass Modal
  const [digitalPassItem, setDigitalPassItem] = useState(null);

  // Scanner Camera Modal
  const [scannerModalOpen, setScannerModalOpen] = useState(false);

  // Member Attendance State
  const [attendanceData, setAttendanceData] = useState(null);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [attendanceHistoryTab, setAttendanceHistoryTab] = useState("today"); // 'today' | 'recent'

  // Renewal Modal state
  const [selectedMembershipForRenewal, setSelectedMembershipForRenewal] =
    useState(null);
  const [renewModalOpen, setRenewModalOpen] = useState(false);

  // Copy & Toast Feedback
  const [copiedId, setCopiedId] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 2800);
  };

  useEffect(() => {
    if (isLoggedIn && token) {
      fetchMyMemberships();
      fetchMemberAttendance();
    }
  }, [isLoggedIn, token]);

  const fetchMyMemberships = async () => {
    setLoadingMemberships(true);
    setError("");
    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://musclegreedbackend.weprixe.in/api";
      const res = await fetch(`${apiUrl}/member/memberships`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to load memberships.");
      }
      setMemberships(data.data || []);
    } catch (err) {
      setError(err.message || "Could not retrieve your memberships.");
    } finally {
      setLoadingMemberships(false);
    }
  };

  const fetchMemberAttendance = async () => {
    setLoadingAttendance(true);
    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://musclegreedbackend.weprixe.in/api";
      const res = await fetch(`${apiUrl}/attendance/my-status`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      if (json.success && json.data) {
        setAttendanceData(json.data);
      }
    } catch (err) {
      console.warn("Could not fetch member attendance:", err);
    } finally {
      setLoadingAttendance(false);
    }
  };

  const handleCopyId = (id, e) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    showToast(`Membership ID copied: ${id}`);
    setTimeout(() => setCopiedId(""), 2200);
  };

  const handleOpenRenew = (membershipId) => {
    setSelectedMembershipForRenewal(membershipId);
    setRenewModalOpen(true);
  };

  const toggleCardExpansion = (membershipId, sectionKey) => {
    setExpandedCards((prev) => {
      const current = prev[membershipId] || {};
      return {
        ...prev,
        [membershipId]: {
          ...current,
          [sectionKey]: !current[sectionKey],
        },
      };
    });
  };

  // Metrics
  const activeCount = useMemo(
    () => memberships.filter((m) => m.status === "active").length,
    [memberships]
  );
  const pausedCount = useMemo(
    () => memberships.filter((m) => m.status === "paused").length,
    [memberships]
  );
  const pendingCount = useMemo(
    () => memberships.filter((m) => m.status === "pending").length,
    [memberships]
  );

  // All payment receipts / orders aggregated
  const allOrders = useMemo(() => {
    const list = [];
    memberships.forEach((m) => {
      if (m.recentOrders && Array.isArray(m.recentOrders)) {
        m.recentOrders.forEach((o) => {
          list.push({
            ...o,
            membership_id: m.membership_id,
            service_title: m.service_title,
          });
        });
      }
    });
    return list.sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );
  }, [memberships]);

  // Filtered passes
  const filteredMemberships = useMemo(() => {
    return memberships.filter((m) => {
      if (activeTab === "active" && m.status !== "active") return false;
      if (activeTab === "paused" && m.status !== "paused") return false;
      if (activeTab === "pending" && m.status !== "pending") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const idMatch = m.membership_id?.toLowerCase().includes(q);
        const serviceMatch = m.service_title?.toLowerCase().includes(q);
        const planMatch = m.plan_title?.toLowerCase().includes(q);
        return idMatch || serviceMatch || planMatch;
      }
      return true;
    });
  }, [memberships, activeTab, searchQuery]);

  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-white overflow-x-clip pb-28 selection:bg-[var(--brand-primary,#FF1018)] selection:text-white">
      {/* Header */}
      <Header isFixed={true} />

      {/* Atmospheric Ambient Glow Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[15%] right-[5%] w-[680px] h-[680px] bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent blur-[140px]" />
        <div className="absolute top-[35%] -left-[10%] w-[580px] h-[580px] bg-radial from-[var(--brand-primary,#FF1018)]/10 via-transparent to-transparent blur-[160px]" />
        <div className="absolute bottom-[10%] right-[15%] w-[500px] h-[500px] bg-radial from-emerald-500/5 via-transparent to-transparent blur-[150px]" />
      </div>

      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pt-24 sm:pt-28">
        {/* ========================================================= */}
        {/* VIEW 1: NOT LOGGED IN HERO PORTAL */}
        {/* ========================================================= */}
        {!isLoggedIn && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-xl mx-auto py-12 px-6 sm:px-10 rounded-3xl bg-gradient-to-b from-[#101016]/90 to-[#08080c]/90 border border-white/10 backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,0.85)] relative overflow-hidden"
          >
            {/* Top Accent Line */}
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)] to-transparent" />

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--brand-primary,#FF1018)]/25 to-black border border-[var(--brand-primary,#FF1018)]/40 text-[var(--brand-primary,#FF1018)] mb-6 shadow-[0_0_40px_rgba(255,16,24,0.3)]">
                <Dumbbell className="w-10 h-10" />
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold text-white/70 uppercase tracking-widest mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]" />
                <span>MUSCLEGREED ATHLETE HUB</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white mb-3">
                ATHLETE PORTAL
              </h1>

              <p className="text-sm text-white/60 mb-8 max-w-md mx-auto leading-relaxed">
                Access your digital gym pass, scan facility attendance, extend active subscriptions, and
                self-reactivate paused memberships with your permanent ID.
              </p>

              {/* Portal Feature Highlights */}
              <div className="grid grid-cols-2 gap-3 text-left mb-8">
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                  <Camera className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold uppercase text-white">
                      Scan Attendance
                    </h4>
                    <p className="text-[11px] text-white/50 leading-tight">
                      Camera check-in at gym entrance
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                  <RotateCcw className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold uppercase text-white">
                      1-Tap Renewal
                    </h4>
                    <p className="text-[11px] text-white/50 leading-tight">
                      Reactivate paused passes anytime
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                  <QrCode className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold uppercase text-white">
                      Digital Pass
                    </h4>
                    <p className="text-[11px] text-white/50 leading-tight">
                      Virtual barcode & facility ID
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                  <Receipt className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold uppercase text-white">
                      Payment Audit
                    </h4>
                    <p className="text-[11px] text-white/50 leading-tight">
                      Transparent UTR review & receipts
                    </p>
                  </div>
                </div>
              </div>

              {/* Primary Action Button */}
              <button
                onClick={() => setLoginModalOpen(true)}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[var(--brand-primary,#FF1018)] to-[#d60b13] hover:from-[#ff2b32] hover:to-[var(--brand-primary,#FF1018)] text-white text-sm font-black uppercase tracking-wider transition-all shadow-[0_10px_35px_rgba(255,16,24,0.4)] hover:shadow-[0_12px_45px_rgba(255,16,24,0.6)] cursor-pointer flex items-center justify-center gap-2"
              >
                <span>SIGN IN WITH PHONE & PASSWORD</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-5 text-xs text-white/50">
                New athlete?{" "}
                <Link
                  href="/subscriptions"
                  className="text-white hover:text-[var(--brand-primary,#FF1018)] font-bold underline transition-colors"
                >
                  Browse gym subscriptions to get your pass &rarr;
                </Link>
              </div>
            </div>
          </motion.div>
        )}

        {/* ========================================================= */}
        {/* VIEW 2: LOGGED IN ATHLETE DASHBOARD */}
        {/* ========================================================= */}
        {isLoggedIn && (
          <div className="space-y-8">
            {/* ----------------- Top Athlete Profile Banner ----------------- */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#111118]/95 via-[#0c0c12]/95 to-[#08080c]/95 border border-white/10 backdrop-blur-xl shadow-2xl relative overflow-hidden"
            >
              {/* Subtle Ambient Accent */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)] to-transparent" />
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-[var(--brand-primary,#FF1018)]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
                {/* Left: Avatar & Identity */}
                <div className="flex items-center gap-4 sm:gap-5">
                  <div className="relative">
                    <div className="w-16 sm:w-20 h-16 sm:h-20 rounded-2xl bg-gradient-to-br from-[var(--brand-primary,#FF1018)] via-zinc-900 to-black p-0.5 shadow-[0_0_30px_rgba(255,16,24,0.35)]">
                      <div className="w-full h-full rounded-[14px] bg-[#0c0c12] flex items-center justify-center text-white font-black text-2xl sm:text-3xl">
                        {member?.name ? member.name.charAt(0).toUpperCase() : "A"}
                      </div>
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-[#0c0c12] flex items-center justify-center text-black">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                        {member?.name || "Athlete Member"}
                      </h1>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-950/70 text-emerald-400 border border-emerald-500/40 font-mono tracking-wider flex items-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>VERIFIED ATHLETE</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-white/60 mt-1.5 font-mono">
                      <span className="flex items-center gap-1 text-white/80">
                        <Phone className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]" />
                        {member?.phone}
                      </span>
                      <span className="text-white/20">&bull;</span>
                      <span className="text-white/70">
                        {memberships.length}{" "}
                        {memberships.length === 1 ? "Pass Registered" : "Passes Registered"}
                      </span>
                      {activeCount > 0 && (
                        <>
                          <span className="text-white/20">&bull;</span>
                          <span className="text-emerald-400 font-bold">
                            Facility Access Granted
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Quick Action Controls */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
                  {/* Attendance Camera Scanner Button */}
                  <button
                    onClick={() => setScannerModalOpen(true)}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-[0_4px_20px_rgba(245,158,11,0.3)] hover:scale-[1.02]"
                  >
                    <Camera className="w-4 h-4" />
                    <span>SCAN ATTENDANCE</span>
                  </button>

                  {/* Digital Pass Button */}
                  {memberships.length > 0 && (
                    <button
                      onClick={() => setDigitalPassItem(memberships[0])}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
                    >
                      <QrCode className="w-4 h-4 text-emerald-400" />
                      <span>DIGITAL PASS</span>
                    </button>
                  )}

                  {/* Browse Subscriptions */}
                  <Link
                    href="/subscriptions"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[var(--brand-primary,#FF1018)] to-[#d60b13] hover:from-[#ff2b32] hover:to-[var(--brand-primary,#FF1018)] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_20px_rgba(255,16,24,0.35)] cursor-pointer hover:scale-[1.02]"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>NEW PASS</span>
                  </Link>

                  {/* Logout Button */}
                  <button
                    onClick={logoutMember}
                    title="Log Out"
                    className="px-3 py-2.5 rounded-xl bg-red-950/30 hover:bg-red-950/60 border border-red-500/20 hover:border-red-500/40 text-red-300 text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">LOGOUT</span>
                  </button>
                </div>
              </div>
            </motion.div>

            {/* ----------------- Stats Overview HUD ----------------- */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {/* Active Passes */}
              <button
                onClick={() => setActiveTab("active")}
                className={`p-4 sm:p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                  activeTab === "active"
                    ? "bg-gradient-to-b from-emerald-950/40 to-[#0c0c12] border-emerald-500/60 shadow-[0_0_25px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/50"
                    : "bg-[#0c0c12]/80 hover:bg-[#12121a] border-white/10 hover:border-emerald-500/40"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-emerald-400 font-mono">
                    ACTIVE PASSES
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-400 flex items-baseline gap-2">
                  {activeCount}
                  {activeCount > 0 && (
                    <span className="text-[10px] font-mono text-emerald-400/70 uppercase">
                      Live
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-white/50 mt-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                  <span>Facility Access Active</span>
                </div>
              </button>

              {/* Paused / Self-Renew Passes */}
              <button
                onClick={() => setActiveTab("paused")}
                className={`p-4 sm:p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                  activeTab === "paused"
                    ? "bg-gradient-to-b from-amber-950/40 to-[#0c0c12] border-amber-500/60 shadow-[0_0_25px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/50"
                    : "bg-[#0c0c12]/80 hover:bg-[#12121a] border-white/10 hover:border-amber-500/40"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-400 font-mono">
                    PAUSED PASSES
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <RotateCcw className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono text-amber-400">
                  {pausedCount}
                </div>
                <div className="text-[11px] text-white/50 mt-1">
                  1-Tap Self-Reactivation
                </div>
              </button>

              {/* Attendance Status Tile */}
              <button
                onClick={() => setActiveTab("attendance")}
                className={`p-4 sm:p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                  activeTab === "attendance"
                    ? "bg-gradient-to-b from-amber-950/40 to-[#0c0c12] border-amber-500/60 shadow-[0_0_25px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/50"
                    : "bg-[#0c0c12]/80 hover:bg-[#12121a] border-white/10 hover:border-amber-500/40"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-400 font-mono">
                    TODAY&apos;S WORKOUT
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Camera className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-black font-mono text-white truncate">
                  {attendanceData?.status || "NOT CHECKED IN"}
                </div>
                <div className="text-[11px] text-white/50 mt-1">
                  {attendanceData?.totalWorkingHoursToday || "Tap to scan QR poster"}
                </div>
              </button>

              {/* Total Passes */}
              <button
                onClick={() => setActiveTab("all")}
                className={`p-4 sm:p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                  activeTab === "all"
                    ? "bg-gradient-to-b from-[#181824] to-[#0c0c12] border-white/30 shadow-[0_0_25px_rgba(255,255,255,0.06)] ring-1 ring-white/20"
                    : "bg-[#0c0c12]/80 hover:bg-[#12121a] border-white/10 hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-white/70 font-mono">
                    TOTAL PASSES
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono text-white">
                  {memberships.length}
                </div>
                <div className="text-[11px] text-white/50 mt-1">
                  All Lifetime Passes
                </div>
              </button>
            </div>

            {/* ----------------- Filter Tabs & Search Bar ----------------- */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-2">
              {/* Segmented Control Tabs */}
              <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#0c0c12] border border-white/10 overflow-x-auto no-scrollbar">
                {[
                  { id: "all", label: "All Passes", count: memberships.length },
                  { id: "active", label: "Active", count: activeCount },
                  { id: "paused", label: "Paused / Renew", count: pausedCount },
                  {
                    id: "attendance",
                    label: "Attendance & Scanner",
                    count: attendanceData?.todayPunches?.length || 0,
                  },
                  { id: "receipts", label: "Receipts & UTRs", count: allOrders.length },
                ].map((tab) => {
                  const isCurrent = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-3.5 py-2 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                        isCurrent
                          ? "text-white shadow-md"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      {isCurrent && (
                        <motion.div
                          layoutId="activeTabBadge"
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-[var(--brand-primary,#FF1018)] to-[#b90d14]"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 32,
                          }}
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                      <span
                        className={`relative z-10 px-1.5 py-0.2 rounded-md text-[10px] font-mono font-bold ${
                          isCurrent
                            ? "bg-black/30 text-white"
                            : "bg-white/10 text-white/50"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search & Refresh Controls */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search pass, sport, or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-7 py-2 rounded-xl bg-[#0c0c12] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)] transition-colors font-mono"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <button
                  onClick={() => {
                    fetchMyMemberships();
                    fetchMemberAttendance();
                  }}
                  disabled={loadingMemberships || loadingAttendance}
                  title="Refresh Pass Status"
                  className="p-2.5 rounded-xl bg-[#0c0c12] hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-all cursor-pointer flex items-center justify-center"
                >
                  <RotateCcw
                    className={`w-3.5 h-3.5 ${
                      loadingMemberships || loadingAttendance
                        ? "animate-spin text-[var(--brand-primary,#FF1018)]"
                        : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 rounded-2xl bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Skeleton Loading View */}
            {loadingMemberships && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="rounded-3xl p-6 bg-[#0c0c12] border border-white/10 space-y-4 animate-pulse"
                  >
                    <div className="h-6 w-1/3 bg-white/10 rounded-lg" />
                    <div className="h-10 w-2/3 bg-white/10 rounded-xl" />
                    <div className="h-16 w-full bg-white/5 rounded-xl" />
                    <div className="h-10 w-full bg-white/10 rounded-xl" />
                  </div>
                ))}
              </div>
            )}

            {/* ========================================================= */}
            {/* VIEW A: PASSES CARDS GRID */}
            {/* ========================================================= */}
            {!loadingMemberships &&
              activeTab !== "receipts" &&
              activeTab !== "attendance" && (
                <>
                  {/* Empty State */}
                  {filteredMemberships.length === 0 && (
                    <div className="py-16 px-6 rounded-3xl bg-[#0c0c12]/70 border border-white/10 text-center space-y-4 backdrop-blur-xl">
                      <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/40">
                        <Layers className="w-7 h-7" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold uppercase tracking-tight text-white">
                          No Memberships Found
                        </h3>
                        <p className="text-xs text-white/50 max-w-sm mx-auto mt-1">
                          {searchQuery
                            ? "No passes matched your search query. Try clearing the filter."
                            : activeTab === "active"
                            ? "You have no active memberships at the moment. Reactivate a paused pass or enroll in a new plan!"
                            : "No passes found in this category."}
                        </p>
                      </div>
                      <div className="pt-2">
                        <Link
                          href="/subscriptions"
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[var(--brand-primary,#FF1018)] to-[#d60b13] text-white text-xs font-black uppercase tracking-wider shadow-[0_4px_25px_rgba(255,16,24,0.35)] hover:scale-105 transition-all"
                        >
                          <span>EXPLORE MEMBERSHIP PLANS</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredMemberships.map((m) => {
                      const isActive = m.status === "active";
                      const isPaused = m.status === "paused";
                      const isPending = m.status === "pending";
                      const isBanned = m.status === "banned";
                      const daysLeft = getDaysRemaining(m.end_date);
                      const isCardExpanded = expandedCards[m.membership_id] || {};

                      return (
                        <motion.div
                          key={m.membership_id}
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3 }}
                          className={`relative rounded-3xl p-6 sm:p-7 border flex flex-col justify-between transition-all backdrop-blur-xl overflow-hidden group ${
                            isActive
                              ? "bg-gradient-to-b from-[#0f1515]/90 via-[#0a0d10]/95 to-[#07090b] border-emerald-500/40 shadow-[0_10px_35px_rgba(16,185,129,0.08)] hover:border-emerald-500/70"
                              : isPaused
                              ? "bg-gradient-to-b from-[#16120b]/90 via-[#0f0c08]/95 to-[#080705] border-amber-500/35 shadow-[0_10px_35px_rgba(245,158,11,0.06)] hover:border-amber-500/60"
                              : isPending
                              ? "bg-gradient-to-b from-[#0e131d]/90 via-[#090c13]/95 to-[#06080d] border-blue-500/35 hover:border-blue-500/60"
                              : "bg-[#0c0c12] border-white/10"
                          }`}
                        >
                          {/* Status Accent Bar Top Glow */}
                          <div
                            className={`absolute top-0 left-0 right-0 h-[3px] ${
                              isActive
                                ? "bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
                                : isPaused
                                ? "bg-gradient-to-r from-transparent via-amber-400 to-transparent"
                                : isPending
                                ? "bg-gradient-to-r from-transparent via-blue-400 to-transparent"
                                : "bg-gradient-to-r from-transparent via-red-500 to-transparent"
                            }`}
                          />

                          <div>
                            {/* Card Header: Service Tag, ID Badge, and Status */}
                            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4 gap-2">
                              {/* Membership ID Chip */}
                              <div className="flex items-center gap-1.5">
                                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                                  <span className="text-[10px] font-mono font-bold text-white/50 uppercase">
                                    ID:
                                  </span>
                                  <span className="text-xs font-mono font-black text-white">
                                    {m.membership_id}
                                  </span>
                                </div>
                                <button
                                  onClick={(e) => handleCopyId(m.membership_id, e)}
                                  title="Copy ID"
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/60 hover:text-white transition-colors cursor-pointer"
                                >
                                  {copiedId === m.membership_id ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>

                              {/* Status Badge */}
                              <span
                                className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase font-mono flex items-center gap-1.5 tracking-wider shadow-sm ${
                                  isActive
                                    ? "bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                                    : isPaused
                                    ? "bg-amber-950/80 border border-amber-500/50 text-amber-400"
                                    : isPending
                                    ? "bg-blue-950/80 border border-blue-500/50 text-blue-400"
                                    : "bg-red-950/80 border border-red-500/50 text-red-400"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isActive
                                      ? "bg-emerald-400 animate-pulse"
                                      : isPaused
                                      ? "bg-amber-400"
                                      : isPending
                                      ? "bg-blue-400"
                                      : "bg-red-400"
                                  }`}
                                />
                                <span>
                                  {isActive
                                    ? "ACTIVE PASS"
                                    : isPaused
                                    ? "PAUSED (SELF-RENEW)"
                                    : isPending
                                    ? "PENDING REVIEW"
                                    : "SUSPENDED"}
                                </span>
                              </span>
                            </div>

                            {/* Service & Plan Information */}
                            <div className="mb-4">
                              <div className="flex items-center gap-2 mb-1">
                                {getServiceIcon(m.service_title)}
                                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-white/60">
                                  {m.service_title || "General Fitness & Gym"}
                                </span>
                              </div>
                              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                                <h3 className="text-xl sm:text-2xl font-black uppercase text-white tracking-tight">
                                  {m.plan_title}
                                </h3>
                                <span className="px-2.5 py-0.5 rounded-md bg-white/10 text-white/80 font-mono text-xs font-bold uppercase">
                                  {m.interval_type}
                                </span>
                              </div>
                            </div>

                            {/* Validity Timeline Box */}
                            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 grid grid-cols-2 gap-3 text-xs font-mono mb-4">
                              <div>
                                <span className="text-white/40 block text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  START DATE
                                </span>
                                <span className="text-white font-bold text-sm">
                                  {formatDate(m.start_date)}
                                </span>
                              </div>
                              <div>
                                <span className="text-white/40 block text-[10px] uppercase font-bold tracking-wider mb-0.5">
                                  {isActive ? "VALID UNTIL" : "EXPIRED ON"}
                                </span>
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-sm font-bold ${
                                      isActive
                                        ? "text-emerald-400"
                                        : "text-amber-400"
                                    }`}
                                  >
                                    {formatDate(m.end_date)}
                                  </span>
                                </div>
                              </div>

                              {/* Remaining Days indicator */}
                              {isActive && daysLeft !== null && (
                                <div className="col-span-2 pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                                  <span className="text-white/50">Pass Lifespan</span>
                                  <span
                                    className={`font-bold ${
                                      daysLeft <= 5
                                        ? "text-amber-400"
                                        : "text-emerald-400"
                                    }`}
                                  >
                                    {daysLeft > 0
                                      ? `${daysLeft} days remaining`
                                      : "Expires today"}
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Contextual Status Guidance */}
                            {isPaused && (
                              <div className="mb-4 p-3 rounded-xl bg-amber-950/30 border border-amber-500/25 text-amber-200/90 text-xs flex items-start gap-2.5 leading-relaxed">
                                <RotateCcw className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                <div>
                                  <strong>Pass Paused:</strong> Validity has ended.
                                  Your membership ID is reserved. Reactivate anytime
                                  with a single click below!
                                </div>
                              </div>
                            )}

                            {isActive && (
                              <div className="mb-4 p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/25 text-emerald-200/90 text-xs flex items-start gap-2.5 leading-relaxed">
                                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                <div>
                                  <strong>Active & Verified:</strong> Eligible for
                                  check-in. You can extend this pass for upcoming
                                  months in advance.
                                </div>
                              </div>
                            )}

                            {/* ----------------- Upcoming Passes / Extensions Collapsible Drawer ----------------- */}
                            {m.upcoming_passes && m.upcoming_passes.length > 0 && (
                              <div className="mb-4 rounded-2xl bg-black/50 border border-amber-500/30 overflow-hidden">
                                <button
                                  onClick={() =>
                                    toggleCardExpansion(
                                      m.membership_id,
                                      "upcomingPasses"
                                    )
                                  }
                                  className="w-full p-3.5 flex items-center justify-between text-left text-xs font-mono font-bold text-amber-400 hover:bg-white/[0.03] transition-colors cursor-pointer"
                                >
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    <span>
                                      UPCOMING EXTENSIONS ({m.upcoming_passes.length})
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {m.final_expiry_date && (
                                      <span className="text-[10px] text-zinc-400 hidden sm:inline">
                                        Thru: {formatDate(m.final_expiry_date)}
                                      </span>
                                    )}
                                    {isCardExpanded.upcomingPasses ? (
                                      <ChevronUp className="w-4 h-4" />
                                    ) : (
                                      <ChevronDown className="w-4 h-4" />
                                    )}
                                  </div>
                                </button>

                                <AnimatePresence>
                                  {isCardExpanded.upcomingPasses && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: "auto", opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      className="p-3.5 pt-0 space-y-2 border-t border-white/10"
                                    >
                                      {m.upcoming_passes.map((upPass, idx) => {
                                        const isApproved =
                                          upPass.status === "approved";
                                        return (
                                          <div
                                            key={upPass.orderId || idx}
                                            className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                          >
                                            <div>
                                              <div className="flex items-center gap-2">
                                                <span className="font-bold text-white uppercase text-xs">
                                                  {upPass.planTitle}
                                                </span>
                                                <span className="text-[10px] text-[var(--brand-primary,#FF1018)] font-bold">
                                                  ({upPass.intervalType})
                                                </span>
                                              </div>
                                              <div className="text-[11px] text-zinc-400 mt-0.5">
                                                {upPass.startDate ? (
                                                  <span>
                                                    {formatDate(upPass.startDate)} &rarr;{" "}
                                                    {formatDate(upPass.endDate)}
                                                  </span>
                                                ) : (
                                                  <span>
                                                    Queued after previous pass expiry
                                                  </span>
                                                )}
                                              </div>
                                            </div>

                                            <div className="flex items-center gap-2 self-start sm:self-auto">
                                              {upPass.amount && (
                                                <span className="text-zinc-200 font-bold">
                                                  {upPass.amount}
                                                </span>
                                              )}
                                              <span
                                                className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                                  isApproved
                                                    ? "bg-emerald-950/70 border border-emerald-500/40 text-emerald-400"
                                                    : "bg-amber-950/70 border border-amber-500/40 text-amber-400"
                                                }`}
                                              >
                                                {isApproved
                                                  ? "SCHEDULED"
                                                  : "AWAITING APPROVAL"}
                                              </span>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            )}

                            {/* ----------------- Latest Payment Order Drawer ----------------- */}
                            {m.recentOrders && m.recentOrders.length > 0 && (
                              <div className="mb-4 rounded-2xl bg-black/40 border border-white/10 overflow-hidden">
                                <button
                                  onClick={() =>
                                    toggleCardExpansion(
                                      m.membership_id,
                                      "paymentProof"
                                    )
                                  }
                                  className="w-full p-3 flex items-center justify-between text-left text-xs font-mono text-white/70 hover:bg-white/[0.03] transition-colors cursor-pointer"
                                >
                                  <div className="flex items-center gap-2">
                                    <Receipt className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]" />
                                    <span>
                                      Latest Payment Proof (UTR:{" "}
                                      {m.recentOrders[0].utr_number?.slice(0, 8)}
                                      ...)
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                        m.recentOrders[0].status === "approved"
                                          ? "text-emerald-400 bg-emerald-950/60"
                                          : m.recentOrders[0].status === "pending"
                                          ? "text-amber-400 bg-amber-950/60"
                                          : "text-red-400 bg-red-950/60"
                                      }`}
                                    >
                                      {m.recentOrders[0].status}
                                    </span>
                                    {isCardExpanded.paymentProof ? (
                                      <ChevronUp className="w-3.5 h-3.5" />
                                    ) : (
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    )}
                                  </div>
                                </button>

                                <AnimatePresence>
                                  {isCardExpanded.paymentProof && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: "auto", opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      className="p-3.5 pt-0 space-y-2 border-t border-white/10 text-xs font-mono"
                                    >
                                      <div className="flex justify-between items-center text-white/60">
                                        <span>Full UTR:</span>
                                        <span className="text-white font-bold">
                                          {m.recentOrders[0].utr_number}
                                        </span>
                                      </div>
                                      <div className="flex justify-between items-center text-white/60">
                                        <span>Submitted:</span>
                                        <span className="text-white">
                                          {m.recentOrders[0].created_at}
                                        </span>
                                      </div>
                                      {m.recentOrders[0].admin_remarks && (
                                        <div className="p-2.5 rounded-lg bg-red-950/30 border border-red-500/20 text-red-200 text-[11px] font-sans">
                                          <strong>Admin Remark:</strong>{" "}
                                          {m.recentOrders[0].admin_remarks}
                                        </div>
                                      )}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            )}
                          </div>

                          {/* Card Footer Actions */}
                          <div className="pt-2 flex items-center gap-2.5">
                            {isActive && (
                              <button
                                onClick={() => handleOpenRenew(m.membership_id)}
                                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_20px_rgba(16,185,129,0.35)] flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.02]"
                              >
                                <PlusCircle className="w-4 h-4" />
                                <span>EXTEND DURATION</span>
                              </button>
                            )}

                            {isPaused && (
                              <button
                                onClick={() => handleOpenRenew(m.membership_id)}
                                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[var(--brand-primary,#FF1018)] to-[#d60b13] hover:from-[#ff2b32] hover:to-[var(--brand-primary,#FF1018)] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_25px_rgba(255,16,24,0.45)] flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.02]"
                              >
                                <RotateCcw className="w-4 h-4" />
                                <span>REACTIVATE PASS</span>
                              </button>
                            )}

                            {isPending && (
                              <div className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-white/50 text-xs font-bold uppercase text-center flex items-center justify-center gap-2">
                                <Clock className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                                <span>AWAITING VERIFICATION</span>
                              </div>
                            )}

                            {isBanned && (
                              <div className="flex-1 py-3 rounded-xl bg-red-950/60 border border-red-500/30 text-red-400 text-xs font-bold uppercase text-center">
                                SUSPENDED BY ADMIN
                              </div>
                            )}

                            {/* Quick Digital Pass View */}
                            <button
                              onClick={() => setDigitalPassItem(m)}
                              title="Show Digital Entry Pass"
                              className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
                            >
                              <QrCode className="w-4 h-4 text-emerald-400" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </>
              )}

            {/* ========================================================= */}
            {/* VIEW B: MEMBER ATTENDANCE & SCANNER CAMERA */}
            {/* ========================================================= */}
            {!loadingMemberships && activeTab === "attendance" && (
              <div className="space-y-6">
                {/* Attendance Banner with Scanner Action */}
                <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#14141e]/90 to-[#09090e]/95 border border-white/10 backdrop-blur-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-mono font-bold text-amber-400 uppercase tracking-widest mb-3">
                        <Camera className="w-3.5 h-3.5" />
                        <span>FACILITY CHECK-IN GATEWAY</span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight">
                        MEMBER GYM ATTENDANCE
                      </h3>
                      <p className="text-xs sm:text-sm text-white/60 mt-1 max-w-lg leading-relaxed">
                        Scan the gym attendance QR poster at the reception/turnstile
                        with your device camera to check in or check out.
                      </p>
                    </div>

                    <button
                      onClick={() => setScannerModalOpen(true)}
                      className="w-full md:w-auto px-6 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black text-xs sm:text-sm font-black uppercase tracking-wider transition-all shadow-[0_10px_35px_rgba(245,158,11,0.35)] flex items-center justify-center gap-2.5 cursor-pointer hover:scale-[1.02]"
                    >
                      <Camera className="w-5 h-5" />
                      <span>OPEN CAMERA SCANNER</span>
                    </button>
                  </div>
                </div>

                {/* Today's Workout Status HUD */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Status Card */}
                  <div className="p-5 rounded-2xl bg-[#0c0c12]/80 border border-white/10">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/50 block mb-1">
                      CURRENT CHECK-IN STATUS
                    </span>
                    <div className="text-xl sm:text-2xl font-black uppercase flex items-center gap-2 mt-1">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          attendanceData?.status === "CHECKED IN"
                            ? "bg-emerald-400 animate-pulse"
                            : attendanceData?.status === "CHECKED OUT"
                            ? "bg-amber-400"
                            : "bg-zinc-600"
                        }`}
                      />
                      <span
                        className={
                          attendanceData?.status === "CHECKED IN"
                            ? "text-emerald-400"
                            : attendanceData?.status === "CHECKED OUT"
                            ? "text-amber-400"
                            : "text-white/60"
                        }
                      >
                        {attendanceData?.status || "NOT CHECKED IN"}
                      </span>
                    </div>
                    <div className="text-[11px] text-white/50 mt-1">
                      {attendanceData?.isCurrentlyIn
                        ? "Active gym workout session"
                        : "No active session"}
                    </div>
                  </div>

                  {/* Workout Duration Today */}
                  <div className="p-5 rounded-2xl bg-[#0c0c12]/80 border border-white/10">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/50 block mb-1">
                      WORKOUT DURATION TODAY
                    </span>
                    <div className="text-xl sm:text-2xl font-black font-mono text-white mt-1">
                      {attendanceData?.totalWorkingHoursToday || "0 hrs 00 mins"}
                    </div>
                    <div className="text-[11px] text-white/50 mt-1">
                      Calculated from Check-IN to Check-OUT
                    </div>
                  </div>

                  {/* Check-ins Count */}
                  <div className="p-5 rounded-2xl bg-[#0c0c12]/80 border border-white/10">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/50 block mb-1">
                      CHECK-INS RECORDED TODAY
                    </span>
                    <div className="text-xl sm:text-2xl font-black font-mono text-white mt-1">
                      {attendanceData?.todayPunches?.length || 0}
                    </div>
                    <div className="text-[11px] text-white/50 mt-1">
                      GPS verified at facility
                    </div>
                  </div>
                </div>

                {/* MY ATTENDANCE LOGS Container */}
                <div className="p-6 sm:p-7 rounded-3xl bg-[#0c0c12]/80 border border-white/10 backdrop-blur-xl">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5 flex-wrap gap-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-amber-400" />
                      <h3 className="text-base sm:text-lg font-black uppercase text-white">
                        MY ATTENDANCE LOGS
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/60 border border-white/10">
                      <button
                        onClick={() => setAttendanceHistoryTab("today")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                          attendanceHistoryTab === "today"
                            ? "bg-amber-500 text-black font-black"
                            : "text-white/60 hover:text-white"
                        }`}
                      >
                        Today ({attendanceData?.todayPunches?.length || 0})
                      </button>
                      <button
                        onClick={() => setAttendanceHistoryTab("recent")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                          attendanceHistoryTab === "recent"
                            ? "bg-amber-500 text-black font-black"
                            : "text-white/60 hover:text-white"
                        }`}
                      >
                        Recent History ({attendanceData?.recentLogs?.length || 0})
                      </button>
                    </div>
                  </div>

                  {/* View 1: Today's Punches */}
                  {attendanceHistoryTab === "today" && (
                    <>
                      {(!attendanceData?.todayPunches ||
                        attendanceData.todayPunches.length === 0) && (
                        <div className="py-12 text-center text-white/40 text-xs font-mono">
                          No check-ins recorded today yet. Tap the button above to
                          scan the gym QR poster!
                        </div>
                      )}

                      {attendanceData?.todayPunches &&
                        attendanceData.todayPunches.length > 0 && (
                          <div className="space-y-3">
                            {attendanceData.todayPunches.map((punch, idx) => (
                              <div
                                key={punch.id || idx}
                                className="p-3.5 sm:p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3 text-xs font-mono hover:bg-white/[0.05] transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  <span
                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                                      punch.punch_type === "IN"
                                        ? "bg-emerald-950/70 border border-emerald-500/40 text-emerald-400"
                                        : "bg-amber-950/70 border border-amber-500/40 text-amber-400"
                                    }`}
                                  >
                                    CHECK-{punch.punch_type}
                                  </span>
                                  <div>
                                    <div className="text-white font-bold text-sm">
                                      {punch.time_formatted}
                                    </div>
                                    <div className="text-[10px] text-white/50">
                                      MuscleGreed Main Facility
                                    </div>
                                  </div>
                                </div>

                                <div className="text-right">
                                  {punch.distance_meters !== null && (
                                    <span className="text-[11px] text-white/70 block">
                                      {punch.distance_meters}m from gym
                                    </span>
                                  )}
                                  <span className="text-[9px] text-emerald-400 font-bold uppercase">
                                    VERIFIED GEOFENCE
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                    </>
                  )}

                  {/* View 2: Recent History */}
                  {attendanceHistoryTab === "recent" && (
                    <>
                      {(!attendanceData?.recentLogs ||
                        attendanceData.recentLogs.length === 0) && (
                        <div className="py-12 text-center text-white/40 text-xs font-mono">
                          No previous attendance logs on record.
                        </div>
                      )}

                      {attendanceData?.recentLogs &&
                        attendanceData.recentLogs.length > 0 && (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-mono">
                              <thead>
                                <tr className="border-b border-white/10 text-white/40 text-[10px] uppercase tracking-wider">
                                  <th className="pb-3 font-bold">Date</th>
                                  <th className="pb-3 font-bold">Action</th>
                                  <th className="pb-3 font-bold">Time</th>
                                  <th className="pb-3 font-bold">Distance</th>
                                  <th className="pb-3 font-bold">Status</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                {attendanceData.recentLogs.map((log, idx) => (
                                  <tr
                                    key={log.id || idx}
                                    className="hover:bg-white/[0.02] transition-colors"
                                  >
                                    <td className="py-3 text-white font-bold">
                                      {log.date_formatted}
                                    </td>
                                    <td className="py-3">
                                      <span
                                        className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase inline-block ${
                                          log.punch_type === "IN"
                                            ? "bg-emerald-950/70 border border-emerald-500/40 text-emerald-400"
                                            : "bg-amber-950/70 border border-amber-500/40 text-amber-400"
                                        }`}
                                      >
                                        CHECK-{log.punch_type}
                                      </span>
                                    </td>
                                    <td className="py-3 text-white/90">
                                      {log.time_formatted}
                                    </td>
                                    <td className="py-3 text-white/60">
                                      {log.distance_meters !== null
                                        ? `${log.distance_meters}m`
                                        : "On-site"}
                                    </td>
                                    <td className="py-3 text-emerald-400 font-bold text-[10px] uppercase">
                                      GEOFENCE OK
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* VIEW C: ALL RECEIPTS & UTR HISTORY */}
            {/* ========================================================= */}
            {!loadingMemberships && activeTab === "receipts" && (
              <div className="space-y-4">
                <div className="p-6 rounded-3xl bg-[#0c0c12]/80 border border-white/10 backdrop-blur-xl">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                    <div>
                      <h3 className="text-lg font-black uppercase text-white flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-[var(--brand-primary,#FF1018)]" />
                        <span>SUBSCRIPTION ORDERS & PAYMENT PROOFS</span>
                      </h3>
                      <p className="text-xs text-white/50 mt-0.5">
                        Audit trail of all submitted UTR payments, verification
                        statuses, and admin notes.
                      </p>
                    </div>
                  </div>

                  {allOrders.length === 0 ? (
                    <div className="py-12 text-center text-white/40 text-xs">
                      No payment receipts or orders on record yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="border-b border-white/10 text-white/40 text-[10px] uppercase tracking-wider">
                            <th className="pb-3 font-bold">Pass ID</th>
                            <th className="pb-3 font-bold">Plan & Type</th>
                            <th className="pb-3 font-bold">Amount</th>
                            <th className="pb-3 font-bold">UTR Reference</th>
                            <th className="pb-3 font-bold">Date & Time</th>
                            <th className="pb-3 font-bold">Status</th>
                            <th className="pb-3 font-bold">Admin Remarks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {allOrders.map((order, idx) => (
                            <tr
                              key={order.order_id || idx}
                              className="hover:bg-white/[0.02] transition-colors"
                            >
                              <td className="py-3 font-bold text-white">
                                {order.membership_id}
                              </td>
                              <td className="py-3">
                                <div className="text-white font-sans font-bold">
                                  {order.plan_title}
                                </div>
                                <div className="text-[10px] text-white/50">
                                  {order.type?.toUpperCase()} (
                                  {order.interval_type})
                                </div>
                              </td>
                              <td className="py-3 font-bold text-zinc-200">
                                {order.amount}
                              </td>
                              <td className="py-3 text-white/80 select-all">
                                {order.utr_number}
                              </td>
                              <td className="py-3 text-white/50 text-[11px]">
                                {order.created_at}
                              </td>
                              <td className="py-3">
                                <span
                                  className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase inline-block ${
                                    order.status === "approved"
                                      ? "bg-emerald-950/70 border border-emerald-500/40 text-emerald-400"
                                      : order.status === "pending"
                                      ? "bg-amber-950/70 border border-amber-500/40 text-amber-400"
                                      : "bg-red-950/70 border border-red-500/40 text-red-400"
                                  }`}
                                >
                                  {order.status}
                                </span>
                              </td>
                              <td className="py-3 text-[11px] text-zinc-400 font-sans">
                                {order.admin_remarks || (
                                  <span className="text-white/20">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* DIGITAL ATHLETE PASS MODAL */}
      {/* ========================================================= */}
      <AnimatePresence>
        {digitalPassItem && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 select-none">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDigitalPassItem(null)}
              className="fixed inset-0 bg-black/85 backdrop-blur-md"
            />

            {/* Virtual Membership Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
              className="relative w-full max-w-[420px] rounded-3xl bg-gradient-to-b from-[#181822] via-[#0d0d14] to-[#08080c] border border-white/20 p-6 sm:p-7 shadow-[0_25px_80px_rgba(0,0,0,0.95)] z-10 text-white overflow-hidden"
            >
              {/* Metallic Accent Top Glow */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)] to-transparent" />

              {/* Close Button */}
              <button
                onClick={() => setDigitalPassItem(null)}
                className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Card Header: Brand Logo & Chip */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary,#FF1018)] flex items-center justify-center text-white font-black text-sm">
                    MG
                  </div>
                  <div>
                    <div className="text-xs font-black uppercase tracking-tight text-white">
                      MUSCLEGREED
                    </div>
                    <div className="text-[9px] font-mono text-white/40 uppercase">
                      OFFICIAL ATHLETE PASS
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase font-mono ${
                    digitalPassItem.status === "active"
                      ? "bg-emerald-950/80 text-emerald-400 border border-emerald-500/40"
                      : "bg-amber-950/80 text-amber-400 border border-amber-500/40"
                  }`}
                >
                  {digitalPassItem.status === "active" ? "ACTIVE ACCESS" : "PAUSED"}
                </span>
              </div>

              {/* Athlete Name & Membership ID */}
              <div className="mb-5 space-y-1">
                <div className="text-[10px] font-mono text-white/50 uppercase">
                  ATHLETE NAME
                </div>
                <div className="text-2xl font-black uppercase text-white tracking-tight">
                  {member?.name || "Athlete Member"}
                </div>
                <div className="text-xs text-white/60 font-mono flex items-center gap-2 pt-1">
                  <span>PHONE: {member?.phone}</span>
                </div>
              </div>

              {/* Plan Details Box */}
              <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2 mb-5 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-white/50">SERVICE:</span>
                  <span className="text-white font-bold uppercase">
                    {digitalPassItem.service_title}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/50">PLAN:</span>
                  <span className="text-emerald-400 font-bold uppercase">
                    {digitalPassItem.plan_title} ({digitalPassItem.interval_type})
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/50">VALID THRU:</span>
                  <span className="text-white font-bold">
                    {formatDate(digitalPassItem.end_date)}
                  </span>
                </div>
              </div>

              {/* Barcode & Turnstile Access Visual */}
              <div className="p-4 rounded-2xl bg-white p-4 text-center text-black space-y-2">
                <div className="text-[10px] font-mono font-bold tracking-widest text-zinc-500 uppercase">
                  FACILITY SCAN ACCESS
                </div>

                {/* Stylized Barcode SVG */}
                <div className="flex justify-center items-center gap-[2.5px] h-12 w-full overflow-hidden px-4">
                  {[
                    3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 4, 2, 1, 3, 2, 4, 1,
                    2, 3, 1, 4, 2, 1, 3, 2, 1, 4, 3, 2,
                  ].map((w, idx) => (
                    <div
                      key={idx}
                      className="bg-black h-full rounded-sm"
                      style={{ width: `${w * 2}px` }}
                    />
                  ))}
                </div>

                <div className="text-sm font-mono font-black tracking-widest text-black pt-1">
                  {digitalPassItem.membership_id}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 flex items-center gap-2">
                <button
                  onClick={() => handleCopyId(digitalPassItem.membership_id)}
                  className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>COPY ID</span>
                </button>
                <button
                  onClick={() => setDigitalPassItem(null)}
                  className="flex-1 py-3 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:bg-[#e00d14] text-white text-xs font-black uppercase transition-all flex items-center justify-center cursor-pointer shadow-[0_4px_15px_rgba(255,16,24,0.35)]"
                >
                  CLOSE PASS
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[999999] px-4 py-2.5 rounded-full bg-zinc-900 border border-emerald-500/50 text-white text-xs font-mono font-bold flex items-center gap-2 shadow-2xl"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera Scanner Modal for Members */}
      <CameraScannerModal
        isOpen={scannerModalOpen}
        onClose={() => setScannerModalOpen(false)}
        memberToken={token}
        onPunchSuccess={() => {
          fetchMemberAttendance();
          showToast("Attendance check-in/out recorded successfully!");
        }}
        onRequestLogin={() => {
          setScannerModalOpen(false);
          setLoginModalOpen(true);
        }}
      />

      {/* Member Login Modal */}
      <MemberLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />

      {/* Renewal / Extension Modal */}
      <RenewMembershipModal
        isOpen={renewModalOpen}
        onClose={() => {
          setRenewModalOpen(false);
          fetchMyMemberships();
        }}
        initialMembershipId={selectedMembershipForRenewal || ""}
      />
    </main>
  );
}
