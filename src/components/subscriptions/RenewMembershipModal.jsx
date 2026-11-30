"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Search,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  Upload,
  Loader2,
  Copy,
  Check,
  AlertCircle,
  QrCode,
  Calendar,
  Layers,
  Dumbbell,
  Clock,
  PhoneCall,
  FileText,
} from "lucide-react";
import { convertImageToAvifOrWebp } from "@/lib/imageConverter";

export default function RenewMembershipModal({
  isOpen,
  onClose,
  initialMembershipId = "",
}) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);
  const [membershipIdInput, setMembershipIdInput] = useState(initialMembershipId);
  const [membershipData, setMembershipData] = useState(null);
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Plan Selection
  const [selectedPlan, setSelectedPlan] = useState(null);

  // Payment State
  const [paymentSettings, setPaymentSettings] = useState(null);
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [uploadPhase, setUploadPhase] = useState(null); // 'converting' | 'uploading' | null
  const uploadingImage = !!uploadPhase;
  const [utrNumber, setUtrNumber] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [confirmationData, setConfirmationData] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setMembershipData(null);
      setLookupError("");
      setSubmissionError("");
      setConfirmationData(null);
      setScreenshotFile(null);
      setScreenshotPreview("");
      setScreenshotUrl("");
      setUtrNumber("");
      setSelectedPlan(null);

      if (initialMembershipId) {
        setMembershipIdInput(initialMembershipId);
        handleLookup(initialMembershipId);
      }
      fetchPaymentSettings();
    }
  }, [isOpen, initialMembershipId]);

  const fetchPaymentSettings = async () => {
    try {
      const res = await fetch("https://musclegreedbackend.weprixe.in/api/payment-settings");
      const json = await res.json();
      if (json.success && json.data) {
        setPaymentSettings(json.data);
      }
    } catch (err) {
      console.warn("Could not fetch payment settings:", err);
    }
  };

  const handleLookup = async (idToSearch) => {
    const cleanId = (idToSearch || membershipIdInput).trim();
    if (!cleanId) {
      setLookupError("Please enter your Membership ID (e.g. MG-10293).");
      return;
    }

    setLoadingLookup(true);
    setLookupError("");
    try {
      const res = await fetch(`https://musclegreedbackend.weprixe.in/api/memberships/lookup/${encodeURIComponent(cleanId)}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Membership ID not found.");
      }

      setMembershipData(data.data);
      // Pre-select current plan if available in availablePlans
      if (data.data.availablePlans && data.data.availablePlans.length > 0) {
        const match = data.data.availablePlans.find((p) => p.id === data.data.currentPlanId) || data.data.availablePlans[0];
        setSelectedPlan(match);
      }
      setStep(2);
    } catch (err) {
      setLookupError(err.message || "Failed to find membership.");
    } finally {
      setLoadingLookup(false);
    }
  };

  const handleCopyUpi = () => {
    if (paymentSettings?.upi_id) {
      navigator.clipboard.writeText(paymentSettings.upi_id);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2500);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScreenshotFile(file);
    setScreenshotPreview(URL.createObjectURL(file));
    setSubmissionError("");

    setUploadPhase("converting");

    try {
      // 1. Convert to AVIF (fallback WebP)
      let fileToUpload = file;
      if (file.type && file.type.startsWith("image/")) {
        fileToUpload = await convertImageToAvifOrWebp(file);
      }

      // 2. Upload converted file
      setUploadPhase("uploading");
      const formData = new FormData();
      formData.append("file", fileToUpload);

      const res = await fetch("https://musclegreedbackend.weprixe.in/api/upload-proof", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to upload image.");
      }
      setScreenshotUrl(data.url);
    } catch (err) {
      setSubmissionError("Screenshot upload failed. Please try again.");
    } finally {
      setUploadPhase(null);
    }
  };

  const handleSubmitRenewal = async (e) => {
    e.preventDefault();
    if (!selectedPlan) {
      setSubmissionError("Please select a renewal pass plan.");
      return;
    }
    if (!utrNumber.trim()) {
      setSubmissionError("Please enter the 12-digit UTR / UPI Reference Number.");
      return;
    }
    if (!screenshotUrl) {
      setSubmissionError("Please upload the payment screenshot proof.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError("");

    try {
      const res = await fetch("https://musclegreedbackend.weprixe.in/api/memberships/renew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          membershipId: membershipData.membershipId,
          planId: selectedPlan.id,
          planTitle: selectedPlan.title,
          interval: selectedPlan.interval,
          amount: selectedPlan.salePrice || selectedPlan.price,
          utrNumber: utrNumber.trim(),
          screenshotUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to submit renewal.");
      }

      setConfirmationData(data);
      setStep(4);
    } catch (err) {
      setSubmissionError(err.message || "Failed to process renewal request.");
    } finally {
      setIsSubmitting(false);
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
            onClick={isSubmitting ? null : onClose}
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
              className="relative w-full max-w-[560px] bg-gradient-to-b from-[#14141e] via-[#0c0c12] to-[#08080c] border border-white/15 rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.95)] z-10 text-white p-5 sm:p-7 my-auto"
            >
            {/* Top Edge Glow */}
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[var(--brand-primary,#FF1018)] to-transparent" />

            {/* Close Button */}
            {!isSubmitting && (
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="absolute top-4 right-4 text-white/50 hover:text-white p-1 rounded-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            {/* Header */}
            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 text-[var(--brand-primary,#FF1018)] text-[10px] font-black uppercase tracking-widest mb-2">
                <RotateCcw className="w-3 h-3" />
                <span>PASS RENEWAL & EXTENSION</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
                {step === 1 && "ENTER MEMBERSHIP ID"}
                {step === 2 && "SELECT RENEWAL PLAN"}
                {step === 3 && "PAYMENT & UTR SUBMISSION"}
                {step === 4 && "RENEWAL QUEUED"}
              </h2>
              <p className="text-xs text-white/60 mt-0.5">
                {step === 1 && "No login needed. Reactivate a paused pass or extend your active pass."}
                {step === 2 && "The same Membership ID remains activated. Pick your desired plan."}
                {step === 3 && "Scan the admin QR code, transfer the amount, and submit proof."}
                {step === 4 && "Your renewal is submitted for admin review."}
              </p>
            </div>

            {/* Errors */}
            {lookupError && (
              <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                <span>{lookupError}</span>
              </div>
            )}
            {submissionError && (
              <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                <span>{submissionError}</span>
              </div>
            )}

            {/* ================= STEP 1: LOOKUP MEMBERSHIP ID ================= */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                    YOUR MEMBERSHIP ID
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="e.g. MG-83921"
                      value={membershipIdInput}
                      onChange={(e) => setMembershipIdInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === "Enter" && handleLookup()}
                      className="w-full pl-9 pr-3 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)] font-mono tracking-wider uppercase font-bold"
                    />
                  </div>
                  <p className="text-[11px] text-white/50 mt-1.5">
                    Tip: You can find your Membership ID on your initial subscription confirmation or account dashboard.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleLookup()}
                  disabled={loadingLookup || !membershipIdInput.trim()}
                  className="w-full py-3.5 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_25px_rgba(255,16,24,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loadingLookup ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>LOOKING UP PASS...</span>
                    </>
                  ) : (
                    <>
                      <span>FIND MEMBERSHIP DETAILS</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* ================= STEP 2: MEMBERSHIP DETAILS & SELECT PLAN ================= */}
            {step === 2 && membershipData && (
              <div className="space-y-4">
                {/* Membership Status Card */}
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-white/60">MEMBERSHIP:</span>
                      <span className="text-sm font-mono font-black text-[var(--brand-primary,#FF1018)]">
                        {membershipData.membershipId}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase font-mono ${membershipData.status === "active"
                        ? "bg-emerald-950/60 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-950/60 text-amber-400 border border-amber-500/30"
                        }`}
                    >
                      {membershipData.status === "active" ? "ACTIVE / ONGOING" : "PAUSED / EXPIRED"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-white/50 block text-[10px]">ATHLETE</span>
                      <span className="font-bold text-white">{membershipData.userName}</span>
                    </div>
                    <div>
                      <span className="text-white/50 block text-[10px]">DISCIPLINE</span>
                      <span className="font-bold text-white">{membershipData.serviceTitle}</span>
                    </div>
                    <div>
                      <span className="text-white/50 block text-[10px]">CURRENT PLAN</span>
                      <span className="text-white/80">{membershipData.currentPlanTitle}</span>
                    </div>
                    <div>
                      <span className="text-white/50 block text-[10px]">
                        {membershipData.isOngoing ? "VALID UNTIL" : "EXPIRED ON"}
                      </span>
                      <span className="font-mono text-white/80">{membershipData.endDate || "N/A"}</span>
                    </div>
                  </div>

                  {membershipData.isOngoing ? (
                    <div className="mt-2 space-y-1.5 text-[11px] text-emerald-300 bg-emerald-950/30 p-2.5 rounded border border-emerald-500/20">
                      <p>
                        &bull; Your pass is still active ({membershipData.currentPlanTitle}). Selecting a renewal plan will <strong>extend</strong> your membership coverage sequentially from <strong>{membershipData.finalExpiryDate || membershipData.endDate}</strong>.
                      </p>
                      {membershipData.upcomingPasses && membershipData.upcomingPasses.length > 0 && (
                        <div className="pt-1.5 border-t border-emerald-500/20 font-mono text-[10px] text-zinc-300 space-y-0.5">
                          <span className="text-amber-400 font-bold block mb-0.5">
                            Existing Scheduled Queue ({membershipData.upcomingPasses.length}):
                          </span>
                          {membershipData.upcomingPasses.map((up, i) => (
                            <div key={i} className="flex justify-between text-zinc-400">
                              <span>{up.planTitle} ({up.intervalType})</span>
                              <span className="text-emerald-400">{up.startDate} &rarr; {up.endDate}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 text-[11px] text-amber-300 bg-amber-950/30 p-2 rounded border border-amber-500/20">
                      &bull; This pass is currently paused. Paying for a plan will reactivate the <strong>same Membership ID</strong> starting from the approval date.
                    </div>
                  )}
                </div>

                {/* Plan Selection */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-2">
                    CHOOSE RENEWAL PLAN TIER
                  </label>
                  <div className="space-y-2">
                    {(membershipData.availablePlans || []).map((plan) => {
                      const isSelected = selectedPlan?.id === plan.id;
                      return (
                        <div
                          key={plan.id}
                          onClick={() => setSelectedPlan(plan)}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${isSelected
                            ? "bg-[var(--brand-primary,#FF1018)]/10 border-[var(--brand-primary,#FF1018)] shadow-[0_0_15px_rgba(255,16,24,0.25)]"
                            : "bg-white/[0.02] border-white/10 hover:border-white/25"
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? "border-[var(--brand-primary,#FF1018)] bg-[var(--brand-primary,#FF1018)]" : "border-white/30"
                                }`}
                            >
                              {isSelected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                            </div>
                            <div>
                              <div className="text-xs font-mono font-bold text-white/50 uppercase">
                                {plan.interval} PASS
                              </div>
                              <div className="text-sm font-bold text-white">{plan.title}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-base font-black font-mono text-emerald-400">
                              {plan.salePrice || plan.price}
                            </div>
                            {plan.basePrice && plan.basePrice !== plan.salePrice && (
                              <div className="text-[10px] font-mono text-white/40 line-through">
                                {plan.basePrice}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold uppercase transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={!selectedPlan}
                    className="flex-1 py-3.5 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_25px_rgba(255,16,24,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <span>PROCEED TO PAYMENT ({selectedPlan?.salePrice || selectedPlan?.price || ""})</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= STEP 3: PAYMENT STAGE ================= */}
            {step === 3 && selectedPlan && (
              <form onSubmit={handleSubmitRenewal} className="space-y-4">
                {/* Payment Summary */}
                <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-[var(--brand-primary,#FF1018)] font-bold uppercase">
                      {membershipData.isOngoing ? "EXTENSION PASS" : "REACTIVATION PASS"}
                    </span>
                    <div className="text-sm font-bold text-white">{selectedPlan.title}</div>
                    <div className="text-[11px] text-white/50">{membershipData.serviceTitle}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-white/40 font-mono">DUE NOW</div>
                    <div className="text-xl font-black font-mono text-emerald-400">
                      {selectedPlan.salePrice || selectedPlan.price}
                    </div>
                  </div>
                </div>

                {/* QR Scanner */}
                <div className="p-4 rounded-xl bg-black/50 border border-white/10 text-center flex flex-col items-center">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--brand-primary,#FF1018)] font-black mb-2">
                    OFFICIAL UPI QR SCANNER
                  </div>
                  <div className="relative p-2 bg-white rounded-xl shadow-lg mb-3">
                    {paymentSettings?.qr_image_url ? (
                      <img
                        src={paymentSettings.qr_image_url}
                        alt="Admin UPI Scanner"
                        className="w-44 h-44 object-contain rounded-lg"
                      />
                    ) : (
                      <div className="w-44 h-44 flex items-center justify-center bg-zinc-100 text-zinc-400">
                        <QrCode className="w-16 h-16" />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-mono">
                    <span className="text-white/60">UPI ID:</span>
                    <span className="text-white font-bold">{paymentSettings?.upi_id || "musclegreed@upi"}</span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="ml-1 p-1 text-white/70 hover:text-white transition-colors"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Upload Screenshot */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                    PAYMENT SCREENSHOT PROOF *
                  </label>
                  <div className="border-2 border-dashed border-white/20 hover:border-white/40 rounded-xl p-4 text-center cursor-pointer transition-colors relative bg-white/[0.02]">
                    <input
                      type="file"
                      accept="image/*"
                      required
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    {screenshotPreview ? (
                      <div className="flex items-center justify-center gap-3">
                        <img
                          src={screenshotPreview}
                          alt="Screenshot Preview"
                          className="w-12 h-12 object-cover rounded-md border border-white/20"
                        />
                        <div className="text-left text-xs">
                          <div className="font-semibold text-white flex items-center gap-1.5">
                            {uploadPhase ? (
                              <span className="text-amber-400 flex items-center gap-1.5">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>{uploadPhase === 'converting' ? 'Converting Image...' : 'Uploading Image...'}</span>
                              </span>
                            ) : (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Proof Attached</span>
                              </>
                            )}
                          </div>
                          <span className="text-[10px] text-white/50">Click to change screenshot</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        {uploadPhase ? (
                          <>
                            <Loader2 className="w-6 h-6 text-amber-400 animate-spin mb-1" />
                            <span className="text-xs text-amber-400 font-medium">
                              {uploadPhase === 'converting' ? 'Converting Image...' : 'Uploading Image...'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-6 h-6 text-white/40 mb-1" />
                            <span className="text-xs text-white/80 font-medium">Click or drag receipt screenshot</span>
                            <span className="text-[10px] text-white/40 mt-0.5">PNG, JPG, or WebP up to 15MB</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* UTR Input */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                    12-DIGIT UTR / UPI TRANSACTION NUMBER *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 529103847192"
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)] font-mono tracking-wider"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={isSubmitting}
                    className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold uppercase transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || uploadingImage || !screenshotUrl}
                    className="flex-1 py-3.5 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_25px_rgba(255,16,24,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>SUBMITTING FOR REVIEW...</span>
                      </>
                    ) : uploadPhase ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>{uploadPhase === 'converting' ? 'CONVERTING IMAGE...' : 'UPLOADING IMAGE...'}</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>SUBMIT RENEWAL FOR APPROVAL</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* ================= STEP 4: SUCCESS / CONFIRMATION ================= */}
            {step === 4 && confirmationData && (
              <div className="text-center py-2 space-y-4">
                <div className="w-14 h-14 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(245,158,11,0.3)]">
                  <RotateCcw className="w-7 h-7" />
                </div>

                <div>
                  <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono text-[10px] font-extrabold uppercase tracking-widest">
                    PENDING ADMIN APPROVAL
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black uppercase text-white mt-2">
                    RENEWAL SUBMITTED!
                  </h3>
                  <p className="text-xs text-white/60 max-w-sm mx-auto mt-1">
                    Your renewal request and UTR reference have been recorded.
                  </p>
                </div>

                {/* Membership Details Card */}
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 text-left space-y-2.5 max-w-md mx-auto">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <div>
                      <span className="text-[10px] text-white/50 uppercase font-mono block">MEMBERSHIP ID</span>
                      <span className="text-lg font-black font-mono text-[var(--brand-primary,#FF1018)]">
                        {confirmationData.membershipId}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirmationData?.membershipId) {
                          navigator.clipboard.writeText(confirmationData.membershipId);
                          setCopiedId(true);
                          setTimeout(() => setCopiedId(false), 2000);
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-mono font-bold transition-colors cursor-pointer"
                    >
                      {copiedId ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">COPIED</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>COPY ID</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div>
                      <span className="text-white/40 block text-[10px] uppercase font-sans">Action Type</span>
                      <span className="font-bold text-white capitalize">{confirmationData.type}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px] uppercase font-sans">Selected Plan</span>
                      <span className="font-bold text-white">{selectedPlan?.title}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px] uppercase font-sans">UTR Reference</span>
                      <span className="text-white/80">{utrNumber}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px] uppercase font-sans">Amount Paid</span>
                      <span className="font-bold text-emerald-400">{selectedPlan?.salePrice || selectedPlan?.price}</span>
                    </div>
                  </div>
                </div>

                {/* 24-Hour Review Assurance */}
                <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-left space-y-2 max-w-md mx-auto">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                    <Clock className="w-4 h-4" />
                    <span>24-HOUR REVIEW ASSURANCE</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Our verification team will review and approve your submission within <strong>24 hours</strong> (usually 15–30 mins during active gym hours). Upon approval, the <strong>same Membership ID ({confirmationData.membershipId})</strong> will activate with your selected plan duration!
                  </p>
                </div>

                {/* Contact Person Card */}
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-left space-y-2 max-w-md mx-auto">
                  <div className="flex items-center justify-between text-xs pb-1.5 border-b border-white/10">
                    <span className="font-bold text-white uppercase text-[11px] flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]" />
                      <span>DESK HELPLINE &amp; SUPPORT</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono">ACTIVE (6 AM - 10 PM)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-white/70 pt-1">
                    <div>
                      <span className="text-[10px] text-white/40 block uppercase">FRONT DESK CONTACT</span>
                      <a href="tel:+919876543210" className="text-white font-mono font-bold hover:text-[var(--brand-primary,#FF1018)] transition-colors">
                        +91 98765 43210
                      </a>
                    </div>
                    <div>
                      <span className="text-[10px] text-white/40 block uppercase">SUPPORT EMAIL</span>
                      <a href="mailto:support@musclegreed.com" className="text-white font-mono font-bold hover:text-[var(--brand-primary,#FF1018)] transition-colors">
                        support@musclegreed.com
                      </a>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full max-w-md mx-auto py-3.5 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-[0_4px_20px_rgba(255,16,24,0.4)]"
                >
                  DONE
                </button>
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
