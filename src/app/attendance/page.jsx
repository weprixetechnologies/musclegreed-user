"use client";

import React, { useState, useEffect, useRef, Suspense, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import { useMemberAuth } from "@/context/MemberAuthContext";
import MemberLoginModal from "@/components/auth/MemberLoginModal";
import CameraScannerModal from "@/components/attendance/CameraScannerModal";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  MapPin,
  Clock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Lock,
  Phone,
  RotateCcw,
  LogIn as LogInIcon,
  LogOut as LogOutIcon,
  Calendar,
  User,
  Sparkles,
  ChevronRight,
  Flame,
  Dumbbell,
  ArrowRight,
  Layers,
} from "lucide-react";
import Link from "next/link";

function MemberAttendanceContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tokenParam = searchParams.get("token");

  const { member, token, isLoggedIn, loginMember, logoutMember, loading } =
    useMemberAuth();

  // Member Login Form State (if not logged in)
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Member Attendance Status State
  const [attendanceData, setAttendanceData] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");

  // Camera Scanner Modal
  const [scannerOpen, setScannerOpen] = useState(false);

  // Direct Token Punch (if opened via scanned poster link ?token=...)
  const [directPunching, setDirectPunching] = useState(false);
  const [directPunchResult, setDirectPunchResult] = useState(null);
  const [directPunchError, setDirectPunchError] = useState("");
  const [directGeoStatus, setDirectGeoStatus] = useState("");
  const autoPunchedRef = useRef("");

  // History Tab
  const [historyTab, setHistoryTab] = useState("today"); // 'today' | 'history'

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://musclegreedbackend.weprixe.in/api";

  // Fetch member attendance status & auto-punch if QR token is present when already logged in
  useEffect(() => {
    if (isLoggedIn && token) {
      fetchMyAttendance();
      if (tokenParam && autoPunchedRef.current !== tokenParam && !directPunchResult) {
        autoPunchedRef.current = tokenParam;
        executeDirectPunch(tokenParam, token);
      }
    }
  }, [isLoggedIn, token, tokenParam]);

  const fetchMyAttendance = async () => {
    setLoadingStatus(true);
    setStatusError("");
    try {
      const res = await fetch(`${apiUrl}/attendance/my-status`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load attendance records.");
      }
      setAttendanceData(json.data);
    } catch (err) {
      setStatusError(err.message || "Could not retrieve attendance records.");
    } finally {
      setLoadingStatus(false);
    }
  };

  // Member Login Handler (Using phone & password)
  const handleMemberLogin = async (e) => {
    if (e) e.preventDefault();
    if (!phone.trim() || !password) {
      setLoginError("Please enter your registered phone number and password.");
      return;
    }

    setLoggingIn(true);
    setLoginError("");

    try {
      const res = await fetch(`${apiUrl}/member/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Login failed. Check your phone & password."
        );
      }

      loginMember(data.user, data.token);

      // If a QR token was in the URL from a poster scan, execute punch immediately!
      if (tokenParam) {
        executeDirectPunch(tokenParam, data.token);
      }
    } catch (err) {
      setLoginError(err.message || "Authentication failed.");
    } finally {
      setLoggingIn(false);
    }
  };

  // Direct Punch using Token from URL parameter
  const executeDirectPunch = (tokenToUse, customToken = null) => {
    const effectiveToken = tokenToUse || tokenParam;
    const effectiveAuth = customToken || token;

    if (!effectiveToken) {
      setDirectPunchError("No attendance QR token was found in this link.");
      return;
    }

    setDirectPunching(true);
    setDirectPunchError("");
    setDirectGeoStatus("Requesting device GPS coordinates for geofence check...");

    if (!navigator.geolocation) {
      setDirectPunchError(
        "Geolocation is not supported by your browser. Please use a device with GPS."
      );
      setDirectPunching(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setDirectGeoStatus("GPS Verified. Recording attendance punch...");

        try {
          const headers = { "Content-Type": "application/json" };
          if (effectiveAuth) {
            headers["Authorization"] = `Bearer ${effectiveAuth}`;
          }

          const res = await fetch(`${apiUrl}/attendance/punch`, {
            method: "POST",
            headers,
            body: JSON.stringify({
              token: effectiveToken,
              latitude,
              longitude,
            }),
          });
          const data = await res.json();

          if (data.requiresLogin) {
            setDirectPunchError(
              "Athlete login required. Please sign in below to record your check-in."
            );
            return;
          }

          if (res.ok && data.success) {
            setDirectPunchResult(data);
            if (effectiveAuth) fetchMyAttendance();
          } else {
            setDirectPunchError(
              data.message || "Failed to record attendance punch."
            );
          }
        } catch (err) {
          setDirectPunchError(
            err.message || "Network error while recording punch."
          );
        } finally {
          setDirectPunching(false);
        }
      },
      (geoErr) => {
        console.error("Geolocation error:", geoErr);
        const isPolicyBlocked = String(geoErr?.message || "").toLowerCase().includes("permissions policy");
        setDirectPunchError(
          isPolicyBlocked
            ? "Geolocation is disabled by a Permissions-Policy header or embedded frame. Please open this page directly in your browser and ensure geolocation=(self) is permitted."
            : "Location (GPS) permission is required to verify gym geofence. Please enable device location and retry."
        );
        setDirectPunching(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-white overflow-x-clip pb-28">
      {/* Header */}
      <Header isFixed={true} />

      {/* Atmospheric Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent blur-[140px]" />
        <div className="absolute top-[40%] right-[10%] w-[500px] h-[500px] bg-radial from-amber-500/10 via-transparent to-transparent blur-[160px]" />
      </div>

      <div className="relative z-10 w-full max-w-[1100px] mx-auto px-4 sm:px-6 md:px-8 pt-24 sm:pt-28">
        {/* ========================================================= */}
        {/* HERO TITLE & CAMERA SCANNER BANNER */}
        {/* ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#12121b]/95 via-[#0b0b10]/95 to-[#07070a]/95 border border-white/10 backdrop-blur-2xl shadow-2xl relative overflow-hidden mb-8"
        >
          {/* Top Edge Glow */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)] to-transparent" />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold text-white/70 uppercase tracking-widest mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>GEOFENCE VERIFIED ATTENDANCE</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-white">
                ATHLETE GYM ATTENDANCE
              </h1>
              <p className="text-xs sm:text-sm text-white/60 mt-1.5 max-w-xl leading-relaxed">
                Scan the official gym attendance QR poster using your device camera
                to record Check-IN and Check-OUT and track your workout duration.
              </p>
            </div>

            {/* Primary Action: Open Built-in Camera Scanner */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => setScannerOpen(true)}
                className="flex-1 md:flex-initial px-6 py-4 rounded-2xl bg-gradient-to-r from-[var(--brand-primary,#FF1018)] to-[#d60b13] hover:from-[#ff2b32] hover:to-[var(--brand-primary,#FF1018)] text-white text-xs sm:text-sm font-black uppercase tracking-wider transition-all shadow-[0_10px_35px_rgba(255,16,24,0.4)] hover:shadow-[0_12px_45px_rgba(255,16,24,0.6)] flex items-center justify-center gap-2.5 cursor-pointer hover:scale-[1.02]"
              >
                <Camera className="w-5 h-5 animate-pulse" />
                <span>OPEN SCANNER CAMERA</span>
              </button>

              <Link
                href="/dashboard"
                className="px-5 py-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-bold uppercase transition-all flex items-center justify-center gap-1.5"
              >
                <span>MY DASHBOARD</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* ========================================================= */}
        {/* DIRECT POSTER SCAN DETECTED BANNER (IF URL HAS ?token=...) */}
        {/* ========================================================= */}
        {tokenParam && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-6 rounded-3xl bg-gradient-to-b from-amber-950/40 to-[#0e0c08] border border-amber-500/40 backdrop-blur-xl shadow-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase text-white">
                    Official QR Poster Token Detected
                  </h3>
                  <p className="text-xs text-amber-200/80 font-mono mt-0.5">
                    {isLoggedIn
                      ? "Ready to record your gym check-in with verified geofencing."
                      : "Sign in below once — your attendance will be recorded automatically right after."}
                  </p>
                </div>
              </div>

              {isLoggedIn && (
                <button
                  onClick={() => executeDirectPunch(tokenParam)}
                  disabled={directPunching}
                  className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                >
                  {directPunching ? (
                    <>
                      <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                      <span>VERIFYING GPS & CHECKING IN...</span>
                    </>
                  ) : (
                    <>
                      <span>CHECK IN / CHECK OUT NOW</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>

            {directGeoStatus && (
              <p className="text-[11px] text-amber-300 font-mono mt-3">
                &bull; {directGeoStatus}
              </p>
            )}

            {directPunchError && (
              <div className="mt-4 p-3 rounded-xl bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                <span>{directPunchError}</span>
              </div>
            )}

            {directPunchResult && (
              <div className="mt-4 p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs space-y-1">
                <div className="font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    CHECK-{directPunchResult.punchType} SUCCESSFUL!
                  </span>
                </div>
                <p>
                  Recorded for {directPunchResult.memberName || member?.name} at{" "}
                  {directPunchResult.punchTimeFormatted}. Today&apos;s workout duration:{" "}
                  <strong>{directPunchResult.totalWorkingHoursToday}</strong>.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* ========================================================= */}
        {/* SECTION: MEMBER AUTHENTICATION (IF NOT LOGGED IN) */}
        {/* ========================================================= */}
        {!isLoggedIn && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 sm:p-8 rounded-3xl bg-[#0c0c12]/90 border border-white/10 backdrop-blur-xl shadow-xl max-w-lg mx-auto"
          >
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 flex items-center justify-center text-[var(--brand-primary,#FF1018)] mx-auto mb-3">
                <User className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black uppercase text-white">
                ATHLETE SIGN IN
              </h2>
              <p className="text-xs text-white/60 mt-1">
                Log in with your registered phone number and password to mark
                attendance and view your personal workout logs.
              </p>
            </div>

            {loginError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleMemberLogin} className="space-y-4">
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
                    className="w-full pl-10 pr-3 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)] transition-colors font-mono"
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
                    className="w-full pl-10 pr-3 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3.5 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_25px_rgba(255,16,24,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loggingIn ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>AUTHENTICATING ATHLETE...</span>
                  </>
                ) : (
                  <>
                    <LogInIcon className="w-4 h-4" />
                    <span>SIGN IN & MARK ATTENDANCE</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}

        {/* ========================================================= */}
        {/* LOGGED IN MEMBER DASHBOARD & ATTENDANCE LOGS */}
        {/* ========================================================= */}
        {isLoggedIn && (
          <div className="space-y-8">
            {/* Member Profile Bar */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#0c0c12] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--brand-primary,#FF1018)] to-zinc-900 flex items-center justify-center text-white font-black text-xl">
                  {member?.name ? member.name.charAt(0).toUpperCase() : "M"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black uppercase text-white">
                      {member?.name || "Athlete Member"}
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-950/70 text-emerald-400 border border-emerald-500/40 font-mono">
                      ATHLETE MEMBER
                    </span>
                  </div>
                  <div className="text-xs text-white/50 font-mono mt-0.5">
                    {member?.phone}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={fetchMyAttendance}
                  disabled={loadingStatus}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold uppercase transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw
                    className={`w-3.5 h-3.5 ${
                      loadingStatus ? "animate-spin text-[var(--brand-primary,#FF1018)]" : ""
                    }`}
                  />
                  <span>REFRESH</span>
                </button>
                <button
                  onClick={logoutMember}
                  className="px-3 py-2 rounded-xl bg-red-950/30 hover:bg-red-950/60 border border-red-500/20 text-red-300 text-xs font-bold uppercase transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOutIcon className="w-3.5 h-3.5" />
                  <span>LOGOUT</span>
                </button>
              </div>
            </div>

            {/* Attendance Status HUD Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Punch Status */}
              <div className="p-5 rounded-2xl bg-[#0c0c12]/80 border border-white/10 relative overflow-hidden">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/50 block mb-1">
                  CURRENT STATUS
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
                    ? "Active workout session at gym"
                    : "No active session"}
                </div>
              </div>

              {/* Workout Hours Today */}
              <div className="p-5 rounded-2xl bg-[#0c0c12]/80 border border-white/10 relative overflow-hidden">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/50 block mb-1">
                  WORKOUT DURATION TODAY
                </span>
                <div className="text-xl sm:text-2xl font-black font-mono text-white mt-1">
                  {attendanceData?.totalWorkingHoursToday || "0 hrs 00 mins"}
                </div>
                <div className="text-[11px] text-white/50 mt-1">
                  Accumulated across check-in sessions
                </div>
              </div>

              {/* Total Check-ins Today */}
              <div className="p-5 rounded-2xl bg-[#0c0c12]/80 border border-white/10 relative overflow-hidden">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/50 block mb-1">
                  CHECK-INS TODAY
                </span>
                <div className="text-xl sm:text-2xl font-black font-mono text-white mt-1">
                  {attendanceData?.todayPunches?.length || 0}
                </div>
                <div className="text-[11px] text-white/50 mt-1">
                  Recorded via gym QR poster scanner
                </div>
              </div>
            </div>

            {/* Error Display */}
            {statusError && (
              <div className="p-4 rounded-2xl bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                <span>{statusError}</span>
              </div>
            )}

            {/* ========================================================= */}
            {/* MY ATTENDANCE LOGS TABLE & TIMELINE */}
            {/* ========================================================= */}
            <div className="p-6 sm:p-7 rounded-3xl bg-[#0c0c12]/80 border border-white/10 backdrop-blur-xl">
              {/* Tab Selector */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5 flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[var(--brand-primary,#FF1018)]" />
                  <h3 className="text-base sm:text-lg font-black uppercase text-white">
                    MY ATTENDANCE LOGS
                  </h3>
                </div>

                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/60 border border-white/10">
                  <button
                    onClick={() => setHistoryTab("today")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                      historyTab === "today"
                        ? "bg-[var(--brand-primary,#FF1018)] text-white"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    Today&apos;s Punches ({attendanceData?.todayPunches?.length || 0})
                  </button>
                  <button
                    onClick={() => setHistoryTab("history")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                      historyTab === "history"
                        ? "bg-[var(--brand-primary,#FF1018)] text-white"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    Recent History ({attendanceData?.recentLogs?.length || 0})
                  </button>
                </div>
              </div>

              {/* View 1: Today's Punches Timeline */}
              {historyTab === "today" && (
                <>
                  {(!attendanceData?.todayPunches ||
                    attendanceData.todayPunches.length === 0) && (
                    <div className="py-12 text-center text-white/40 text-xs font-mono">
                      No check-ins recorded today yet. Scan the gym QR poster to
                      check in!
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
                                  Recorded on verified gym premises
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
                                VERIFIED
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                </>
              )}

              {/* View 2: Recent Attendance History */}
              {historyTab === "history" && (
                <>
                  {(!attendanceData?.recentLogs ||
                    attendanceData.recentLogs.length === 0) && (
                    <div className="py-12 text-center text-white/40 text-xs font-mono">
                      No previous attendance logs recorded.
                    </div>
                  )}

                  {attendanceData?.recentLogs &&
                    attendanceData.recentLogs.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-mono">
                          <thead>
                            <tr className="border-b border-white/10 text-white/40 text-[10px] uppercase tracking-wider">
                              <th className="pb-3 font-bold">Date</th>
                              <th className="pb-3 font-bold">Punch Type</th>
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
      </div>

      {/* Built-in Camera Scanner Modal for Members */}
      <CameraScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        memberToken={token}
        onPunchSuccess={() => {
          if (token) fetchMyAttendance();
        }}
        onRequestLogin={() => {
          setScannerOpen(false);
          setLoginModalOpen(true);
        }}
      />

      {/* Member Login Modal */}
      <MemberLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />
    </main>
  );
}

export default function AttendancePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050508] text-white flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[var(--brand-primary,#FF1018)] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <MemberAttendanceContent />
    </Suspense>
  );
}
