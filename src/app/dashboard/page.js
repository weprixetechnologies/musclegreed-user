"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import { useMemberAuth } from "@/context/MemberAuthContext";
import MemberLoginModal from "@/components/auth/MemberLoginModal";
import RenewMembershipModal from "@/components/subscriptions/RenewMembershipModal";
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
} from "lucide-react";
import Link from "next/link";

export default function MemberDashboardPage() {
  const { member, token, isLoggedIn, logoutMember, loading } = useMemberAuth();
  const [memberships, setMemberships] = useState([]);
  const [loadingMemberships, setLoadingMemberships] = useState(false);
  const [error, setError] = useState("");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Renewal Modal state
  const [selectedMembershipForRenewal, setSelectedMembershipForRenewal] = useState(null);
  const [renewModalOpen, setRenewModalOpen] = useState(false);

  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    if (isLoggedIn && token) {
      fetchMyMemberships();
    }
  }, [isLoggedIn, token]);

  const fetchMyMemberships = async () => {
    setLoadingMemberships(true);
    setError("");
    try {
      const res = await fetch("https://musclegreedbackend.weprixe.in/api/member/memberships", {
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

  const handleCopyId = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 2000);
  };

  const handleOpenRenew = (membershipId) => {
    setSelectedMembershipForRenewal(membershipId);
    setRenewModalOpen(true);
  };

  const activeCount = memberships.filter((m) => m.status === "active").length;
  const pausedCount = memberships.filter((m) => m.status === "paused").length;
  const pendingCount = memberships.filter((m) => m.status === "pending").length;

  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-white overflow-x-clip pb-24">
      {/* Header */}
      <Header isFixed={true} />

      {/* Atmospheric Ambient Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] right-[10%] w-[650px] h-[650px] bg-radial from-[#FF1018]/15 via-transparent to-transparent blur-[120px]" />
        <div className="absolute top-[40%] -left-[10%] w-[500px] h-[500px] bg-radial from-[#FF1018]/10 via-transparent to-transparent blur-[140px]" />
      </div>

      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 pt-28 sm:pt-32">
        {/* Not Logged In View */}
        {!isLoggedIn && !loading && (
          <div className="max-w-md mx-auto text-center py-16 px-6 bg-[#0c0c10] border border-white/10 rounded-2xl shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-[#FF1018]/15 border border-[#FF1018]/30 flex items-center justify-center mx-auto mb-4 text-[#FF1018]">
              <User className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black uppercase text-white mb-2">
              ATHLETE PORTAL LOGIN
            </h2>
            <p className="text-xs text-white/60 mb-6 leading-relaxed">
              Log in with your registered phone number and password to view your Membership IDs, renew paused passes, and extend ongoing plans.
            </p>
            <button
              onClick={() => setLoginModalOpen(true)}
              className="w-full py-3.5 rounded-xl bg-[#FF1018] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_25px_rgba(255,16,24,0.4)] cursor-pointer"
            >
              LOG IN NOW
            </button>
            <div className="mt-4">
              <Link
                href="/subscriptions"
                className="text-xs text-white/50 hover:text-white transition-colors"
              >
                Need a new pass? Browse Subscriptions &rarr;
              </Link>
            </div>
          </div>
        )}

        {/* Logged In Dashboard View */}
        {isLoggedIn && (
          <div className="space-y-8">
            {/* Top Athlete Profile Card */}
            <div className="p-6 sm:p-8 rounded-2xl bg-[#0c0c11] border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#FF1018] to-transparent" />

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF1018] to-zinc-900 flex items-center justify-center text-white font-black text-2xl shadow-lg border border-white/10">
                  {member?.name ? member.name.charAt(0).toUpperCase() : "M"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
                      {member?.name || "Athlete Member"}
                    </h1>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 font-mono">
                      VERIFIED
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-white/60 mt-1 font-mono">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-white/40" />
                      {member?.phone}
                    </span>
                    <span>&bull;</span>
                    <span>MuscleGreed Athlete</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <Link
                  href="/subscriptions"
                  className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold uppercase transition-colors"
                >
                  <PlusCircle className="w-4 h-4 text-[#FF1018]" />
                  <span>NEW PASS</span>
                </Link>
                <button
                  onClick={logoutMember}
                  className="px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-950/70 border border-red-500/30 text-red-300 text-xs font-bold uppercase transition-colors flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>LOGOUT</span>
                </button>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#0b0b0f] border border-white/10">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/50 mb-1">
                  TOTAL PASSES
                </div>
                <div className="text-2xl font-black font-mono text-white">
                  {memberships.length}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#0b0b0f] border border-white/10">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
                  ACTIVE PASSES
                </div>
                <div className="text-2xl font-black font-mono text-emerald-400">
                  {activeCount}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#0b0b0f] border border-white/10">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                  PAUSED (SELF-RENEW)
                </div>
                <div className="text-2xl font-black font-mono text-amber-400">
                  {pausedCount}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#0b0b0f] border border-white/10">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-400 mb-1">
                  PENDING REVIEW
                </div>
                <div className="text-2xl font-black font-mono text-blue-400">
                  {pendingCount}
                </div>
              </div>
            </div>

            {/* Section: My Memberships */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                    <Dumbbell className="w-5 h-5 text-[#FF1018]" />
                    <span>YOUR MEMBERSHIP PASSES</span>
                  </h2>
                  <p className="text-xs text-white/60 mt-0.5">
                    Each subscription generates its own Membership ID. Paused memberships can be reactivated anytime with the same ID.
                  </p>
                </div>
                <button
                  onClick={fetchMyMemberships}
                  disabled={loadingMemberships}
                  className="text-xs text-white/60 hover:text-white flex items-center gap-1.5 p-2"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${loadingMemberships ? "animate-spin" : ""}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>

              {loadingMemberships && (
                <div className="p-12 text-center text-white/50 text-xs">
                  Loading your athlete passes...
                </div>
              )}

              {!loadingMemberships && memberships.length === 0 && (
                <div className="p-12 rounded-2xl bg-[#0c0c10] border border-white/10 text-center space-y-3">
                  <Layers className="w-10 h-10 text-white/30 mx-auto" />
                  <h3 className="text-base font-bold text-white">No memberships found</h3>
                  <p className="text-xs text-white/50 max-w-sm mx-auto">
                    You do not have any active or paused gym passes yet. Browse subscriptions to enroll!
                  </p>
                  <Link
                    href="/subscriptions"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF1018] text-white text-xs font-bold uppercase mt-2 shadow-[0_4px_20px_rgba(255,16,24,0.35)]"
                  >
                    <span>BROWSE SUBSCRIPTIONS</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}

              {/* Memberships Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {memberships.map((m) => {
                  const isActive = m.status === "active";
                  const isPaused = m.status === "paused";
                  const isPending = m.status === "pending";
                  const isBanned = m.status === "banned";

                  return (
                    <div
                      key={m.membership_id}
                      className={`relative rounded-2xl p-6 border flex flex-col justify-between transition-all ${isActive
                        ? "bg-gradient-to-b from-[#101016] to-[#0a0a0e] border-emerald-500/40 shadow-[0_4px_25px_rgba(16,185,129,0.08)]"
                        : isPaused
                          ? "bg-[#0b0b0f] border-amber-500/40 shadow-[0_4px_25px_rgba(245,158,11,0.06)]"
                          : "bg-[#0b0b0f] border-white/10"
                        }`}
                    >
                      <div>
                        {/* Card Header: Membership ID & Status */}
                        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono font-bold text-white/50 uppercase">
                              ID:
                            </span>
                            <span className="text-sm font-mono font-black text-white bg-white/10 px-2 py-0.5 rounded">
                              {m.membership_id}
                            </span>
                            <button
                              onClick={() => handleCopyId(m.membership_id)}
                              className="text-white/40 hover:text-white p-1"
                              title="Copy Membership ID"
                            >
                              {copiedId === m.membership_id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          {/* Status Pill */}
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase font-mono flex items-center gap-1.5 ${isActive
                              ? "bg-emerald-950/70 border border-emerald-500/50 text-emerald-400"
                              : isPaused
                                ? "bg-amber-950/70 border border-amber-500/50 text-amber-400"
                                : isPending
                                  ? "bg-blue-950/70 border border-blue-500/50 text-blue-400"
                                  : "bg-red-950/70 border border-red-500/50 text-red-400"
                              }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${isActive
                                ? "bg-emerald-400 animate-pulse"
                                : isPaused
                                  ? "bg-amber-400"
                                  : isPending
                                    ? "bg-blue-400"
                                    : "bg-red-400"
                                }`}
                            />
                            <span>{m.status.toUpperCase()}</span>
                          </span>
                        </div>

                        {/* Pass Info */}
                        <div className="space-y-1 mb-4">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-[#FF1018] font-bold uppercase tracking-wider">
                              CURRENT ACTIVE PASS ({m.interval_type})
                            </span>
                            {m.upcoming_passes && m.upcoming_passes.length > 0 && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 font-mono font-bold text-[9px] border border-amber-500/30">
                                +{m.upcoming_passes.length} UPCOMING
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-black uppercase text-white">
                            {m.plan_title}
                          </h3>
                          <p className="text-xs text-white/60">{m.service_title}</p>
                        </div>

                        {/* Validity Dates Box */}
                        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 grid grid-cols-2 gap-3 text-xs font-mono mb-4">
                          <div>
                            <span className="text-white/40 block text-[10px] uppercase">
                              START DATE
                            </span>
                            <span className="text-white font-bold">{m.start_date || "Pending"}</span>
                          </div>
                          <div>
                            <span className="text-white/40 block text-[10px] uppercase">
                              {isActive ? "ACTIVE UNTIL" : "EXPIRY DATE"}
                            </span>
                            <span className={isActive ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                              {m.end_date || "Pending"}
                            </span>
                          </div>
                        </div>

                        {/* Upcoming Passes / Extensions Section */}
                        {m.upcoming_passes && m.upcoming_passes.length > 0 && (
                          <div className="mb-4 p-3.5 rounded-xl bg-black/60 border border-amber-500/30 space-y-2.5">
                            <div className="flex items-center justify-between pb-2 border-b border-white/10">
                              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider font-mono">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>UPCOMING PASSES / EXTENSIONS ({m.upcoming_passes.length})</span>
                              </div>
                              {m.final_expiry_date && (
                                <span className="text-[10px] text-zinc-400 font-mono">
                                  Coverage Thru: <strong className="text-emerald-400">{m.final_expiry_date}</strong>
                                </span>
                              )}
                            </div>

                            <div className="space-y-2">
                              {m.upcoming_passes.map((upPass, idx) => {
                                const isApproved = upPass.status === "approved";
                                return (
                                  <div
                                    key={upPass.orderId || idx}
                                    className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono"
                                  >
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span className="font-bold text-white uppercase text-[11px] font-sans">
                                          {upPass.planTitle}
                                        </span>
                                        <span className="text-[10px] text-[#FF1018] font-bold">
                                          ({upPass.intervalType})
                                        </span>
                                      </div>
                                      <div className="text-[10px] text-zinc-400 mt-0.5">
                                        <span>Scheduled: </span>
                                        <span className="text-zinc-200">
                                          {upPass.startDate ? `${upPass.startDate} → ${upPass.endDate}` : "Queued upon previous pass end"}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 self-start sm:self-auto">
                                      <span className="text-zinc-300 font-bold text-xs">{upPass.amount}</span>
                                      <span
                                        className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${isApproved
                                          ? "bg-emerald-950/70 border border-emerald-500/40 text-emerald-400"
                                          : "bg-amber-950/70 border border-amber-500/40 text-amber-400"
                                          }`}
                                      >
                                        {isApproved ? "SCHEDULED" : "PENDING VERIFICATION"}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Explanation note for paused status */}
                        {isPaused && (
                          <p className="text-[11px] text-amber-300/80 mb-4 bg-amber-950/20 p-2.5 rounded-lg border border-amber-500/20">
                            &bull; This pass is paused because its duration expired. You can self-renew anytime; the same ID <strong>{m.membership_id}</strong> will be reactivated with your selected plan!
                          </p>
                        )}
                        {isActive && (
                          <p className="text-[11px] text-emerald-300/80 mb-4 bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-500/20">
                            &bull; Pass is active! You can extend your subscription into the next month by clicking Extend Pass below.
                          </p>
                        )}

                        {/* Recent Order / UTR Verification History */}
                        {m.recentOrders && m.recentOrders.length > 0 && (
                          <div className="mb-4 pt-3 border-t border-white/10">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 block mb-2">
                              LATEST SUBMITTED PAYMENT PROOF
                            </span>
                            <div className="p-2.5 rounded-lg bg-black/40 border border-white/10 text-xs font-mono space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-white/60">UTR: {m.recentOrders[0].utr_number}</span>
                                <span
                                  className={`px-2 py-0.2 rounded text-[9px] font-bold uppercase ${m.recentOrders[0].status === "approved"
                                    ? "text-emerald-400"
                                    : m.recentOrders[0].status === "pending"
                                      ? "text-amber-400"
                                      : "text-red-400"
                                    }`}
                                >
                                  {m.recentOrders[0].status}
                                </span>
                              </div>
                              {m.recentOrders[0].admin_remarks && (
                                <p className="text-[10px] text-red-300 font-sans">
                                  Remarks: {m.recentOrders[0].admin_remarks}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Button */}
                      <div>
                        {isActive && (
                          <button
                            onClick={() => handleOpenRenew(m.membership_id)}
                            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_15px_rgba(16,185,129,0.3)] flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>EXTEND PASS (ADD DURATION)</span>
                          </button>
                        )}

                        {isPaused && (
                          <button
                            onClick={() => handleOpenRenew(m.membership_id)}
                            className="w-full py-2.5 rounded-xl bg-[#FF1018] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_20px_rgba(255,16,24,0.4)] flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>SELF-RENEW (REACTIVATE PASS)</span>
                          </button>
                        )}

                        {isPending && (
                          <div className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/50 text-xs font-bold uppercase text-center">
                            AWAITING ADMIN APPROVAL
                          </div>
                        )}

                        {isBanned && (
                          <div className="w-full py-2.5 rounded-xl bg-red-950/60 border border-red-500/30 text-red-400 text-xs font-bold uppercase text-center">
                            PASS SUSPENDED BY ADMIN
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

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
