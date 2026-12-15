"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  X,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Clock,
  ShieldCheck,
  RotateCcw,
  LogOut as LogOutIcon,
  LogIn as LogInIcon,
  Sparkles,
  Dumbbell,
} from "lucide-react";

export default function CameraScannerModal({
  isOpen,
  onClose,
  onPunchSuccess,
  memberToken,
  onRequestLogin,
}) {
  const [mounted, setMounted] = useState(false);
  const [cameraPermission, setCameraPermission] = useState("prompt"); // prompt, granted, denied
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loadingPunch, setLoadingPunch] = useState(false);
  const [punchResult, setPunchResult] = useState(null);
  const [locationStatus, setLocationStatus] = useState("");

  const html5QrCodeRef = useRef(null);
  const scannerContainerId = "userweb-camera-scanner-view";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      setPunchResult(null);
      setErrorMsg("");
      setLoadingPunch(false);
    } else if (mounted) {
      const timer = setTimeout(() => {
        startScanner();
      }, 150);
      return () => clearTimeout(timer);
    }

    return () => {
      stopScanner();
    };
  }, [isOpen, mounted]);

  const stopScanner = async () => {
    try {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      }
    } catch (e) {
      console.warn("Error stopping html5-qrcode scanner:", e);
    }
    setScanning(false);
  };

  const startScanner = async () => {
    setErrorMsg("");
    setPunchResult(null);
    setLoadingPunch(false);
    setLocationStatus("");

    try {
      const { Html5Qrcode } = await import("html5-qrcode");

      const devices = await Html5Qrcode.getCameras();
      if (!devices || devices.length === 0) {
        setCameraPermission("denied");
        setErrorMsg(
          "No camera detected on this device. Please use a smartphone or device with a working camera."
        );
        return;
      }

      setCameraPermission("granted");

      if (html5QrCodeRef.current) {
        try {
          if (html5QrCodeRef.current.isScanning) {
            await html5QrCodeRef.current.stop();
          }
          html5QrCodeRef.current.clear();
        } catch (e) {}
      }

      const html5QrCode = new Html5Qrcode(scannerContainerId);
      html5QrCodeRef.current = html5QrCode;

      const config = {
        fps: 12,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      };

      await html5QrCode.start(
        { facingMode: "environment" }, // Prefer rear camera on mobile
        config,
        async (decodedText) => {
          await handleQrDetected(decodedText);
        },
        () => {
          // Ignore non-QR frames
        }
      );

      setScanning(true);
    } catch (err) {
      console.error("Camera scanner start error:", err);
      setCameraPermission("denied");
      setErrorMsg(
        err.message ||
          "Camera permission was denied. Please allow camera permissions in your browser to scan the gym QR poster."
      );
    }
  };

  const handleQrDetected = async (rawText) => {
    let token = rawText.trim();
    if (token.includes("token=")) {
      try {
        const url = new URL(token);
        token = url.searchParams.get("token") || token;
      } catch (e) {
        const match = token.match(/token=([a-zA-Z0-9_-]+)/);
        if (match) token = match[1];
      }
    }

    await stopScanner();
    setLoadingPunch(true);
    setErrorMsg("");
    setLocationStatus("Acquiring GPS coordinates for geofence verification...");

    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      setLoadingPunch(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocationStatus("GPS Location verified. Recording attendance...");

        try {
          const apiUrl =
            process.env.NEXT_PUBLIC_API_URL ||
            "https://musclegreedbackend.weprixe.in/api";

          const headers = { "Content-Type": "application/json" };
          if (memberToken) {
            headers["Authorization"] = `Bearer ${memberToken}`;
          }

          const res = await fetch(`${apiUrl}/attendance/punch`, {
            method: "POST",
            headers,
            body: JSON.stringify({
              token,
              latitude,
              longitude,
            }),
          });

          const data = await res.json();

          if (data.requiresLogin) {
            setErrorMsg(
              "Athlete authentication required. Please log in to your member account to mark attendance."
            );
            if (onRequestLogin) {
              onRequestLogin(token);
            }
            return;
          }

          if (res.ok && data.success) {
            setPunchResult(data);
            if (onPunchSuccess) onPunchSuccess(data);
          } else {
            setErrorMsg(data.message || "Failed to record attendance punch.");
          }
        } catch (err) {
          setErrorMsg(err.message || "Failed to record attendance punch.");
        } finally {
          setLoadingPunch(false);
        }
      },
      (geoErr) => {
        console.error("Geolocation error:", geoErr);
        const isPolicyBlocked = String(geoErr?.message || "").toLowerCase().includes("permissions policy");
        setErrorMsg(
          isPolicyBlocked
            ? "Geolocation is disabled by a Permissions-Policy header or embedded frame. Please open directly in a browser tab with geolocation=(self) enabled."
            : "Location (GPS) permission is required to verify gym geofence. Please enable location on your device."
        );
        setLoadingPunch(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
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
            onClick={loadingPunch ? null : onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          <div className="flex min-h-full items-center justify-center p-3 sm:p-5 py-8 sm:py-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="relative w-full max-w-[460px] bg-gradient-to-b from-[#14141e] via-[#0c0c12] to-[#08080c] border border-white/15 rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.95)] z-10 text-white p-5 sm:p-7 my-auto overflow-hidden"
            >
              {/* Top Accent Line */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)] to-transparent" />

              {/* Close Button */}
              {!loadingPunch && (
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}

              {/* Header */}
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-white/10">
                <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 flex items-center justify-center text-[var(--brand-primary,#FF1018)]">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black uppercase tracking-tight text-white flex items-center gap-2">
                    <span>MEMBER ATTENDANCE SCANNER</span>
                  </h3>
                  <p className="text-[11px] text-white/50 font-mono">
                    Scan official gym poster QR code to check in or out
                  </p>
                </div>
              </div>

              {/* Punch Success Screen */}
              {punchResult && (
                <div className="space-y-4 text-center py-4">
                  <div
                    className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${
                      punchResult.punchType === "IN"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
                        : "bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.3)]"
                    }`}
                  >
                    {punchResult.punchType === "IN" ? (
                      <LogInIcon className="w-8 h-8" />
                    ) : (
                      <LogOutIcon className="w-8 h-8" />
                    )}
                  </div>

                  <div>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-black font-mono uppercase tracking-wider mb-2 ${
                        punchResult.punchType === "IN"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-500/50"
                          : "bg-amber-950 text-amber-400 border border-amber-500/50"
                      }`}
                    >
                      CHECK-{punchResult.punchType} RECORDED
                    </span>
                    <h4 className="text-xl font-black uppercase text-white mt-1">
                      {punchResult.memberName || punchResult.staffName}
                    </h4>
                    <p className="text-xs text-white/60 font-mono mt-0.5">
                      {punchResult.membershipId
                        ? `Pass ID: ${punchResult.membershipId}`
                        : "Verified Gym Athlete"}{" "}
                      &bull; {punchResult.punchTimeFormatted}
                    </p>
                  </div>

                  {/* Workout Duration Summary */}
                  <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-xs font-mono space-y-1.5 text-left">
                    <div className="flex justify-between items-center text-white/70">
                      <span>Today&apos;s Workout Duration:</span>
                      <span className="text-emerald-400 font-bold text-sm">
                        {punchResult.totalWorkingHoursToday}
                      </span>
                    </div>
                    {punchResult.distanceMeters !== null && (
                      <div className="flex justify-between items-center text-white/70">
                        <span>Geofence Distance:</span>
                        <span className="text-white font-bold">
                          {punchResult.distanceMeters}m from gym premises
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setPunchResult(null);
                      onClose();
                    }}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_20px_rgba(16,185,129,0.35)] cursor-pointer"
                  >
                    DONE
                  </button>
                </div>
              )}

              {/* Scanner Screen */}
              {!punchResult && (
                <div className="space-y-4">
                  {/* Error Notification */}
                  {errorMsg && (
                    <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-2.5 leading-relaxed">
                      <AlertCircle className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                      <div>{errorMsg}</div>
                    </div>
                  )}

                  {/* Punch Loading Indicator */}
                  {loadingPunch && (
                    <div className="p-6 rounded-2xl bg-black/60 border border-white/10 text-center space-y-3">
                      <div className="w-10 h-10 border-3 border-[var(--brand-primary,#FF1018)] border-t-transparent rounded-full animate-spin mx-auto" />
                      <div className="text-sm font-bold text-white uppercase">
                        RECORDING CHECK-{punchResult?.punchType || "IN/OUT"}...
                      </div>
                      <p className="text-xs text-white/50 font-mono">
                        {locationStatus}
                      </p>
                    </div>
                  )}

                  {/* Video Viewport Container */}
                  {!loadingPunch && (
                    <div className="relative rounded-2xl overflow-hidden bg-black border border-white/10 aspect-square flex items-center justify-center">
                      <div
                        id={scannerContainerId}
                        className="w-full h-full object-cover"
                      />

                      {/* Animated Scanner Reticle / Crosshair */}
                      {scanning && (
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-8">
                          <div className="relative w-full h-full max-w-[240px] max-h-[240px] border-2 border-dashed border-[var(--brand-primary,#FF1018)]/60 rounded-2xl">
                            {/* Scanning laser beam animation */}
                            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)] to-transparent shadow-[0_0_12px_var(--brand-primary,#FF1018)] animate-bounce" />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Geofence notice */}
                  <div className="flex items-center gap-2 text-[11px] font-mono text-white/50 px-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>GPS verified on MuscleGreed gym premises</span>
                  </div>

                  {/* Manual Retry Button */}
                  {cameraPermission === "denied" && (
                    <button
                      onClick={startScanner}
                      className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>RETRY CAMERA ACCESS</span>
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
