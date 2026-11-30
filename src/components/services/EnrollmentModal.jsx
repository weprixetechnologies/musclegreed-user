"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Phone,
  User,
  Lock,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Zap,
  Upload,
  Loader2,
  Copy,
  Check,
  AlertCircle,
  QrCode,
  ArrowLeft,
  FileText,
  Clock,
  PhoneCall,
  Mail,
  HelpCircle,
} from "lucide-react";
import { convertImageToAvifOrWebp } from "@/lib/imageConverter";
import { useMemberAuth } from "@/context/MemberAuthContext";
import Link from "next/link";

const COUNTRY_CODES = [
  { code: "+91", label: "IN (+91)" },
  { code: "+1", label: "US / CA (+1)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+61", label: "AU (+61)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+49", label: "DE (+49)" },
];

export default function EnrollmentModal({
  isOpen,
  onClose,
  service,
}) {
  const [mounted, setMounted] = useState(false);
  const { member, isLoggedIn, loginMember } = useMemberAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Step 1: Details, Step 2: Payment, Step 3: Success Pending
  const [step, setStep] = useState(1);

  // Form Fields
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");

  // Phone existence state
  const [phoneChecking, setPhoneChecking] = useState(false);
  const [phoneChecked, setPhoneChecked] = useState(false);
  const [isExistingUser, setIsExistingUser] = useState(false);
  const [existingUserName, setExistingUserName] = useState("");

  // Payment settings & state
  const [paymentSettings, setPaymentSettings] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [uploadPhase, setUploadPhase] = useState(null); // 'converting' | 'uploading' | null
  const uploadingImage = !!uploadPhase;
  const [utrNumber, setUtrNumber] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [confirmationData, setConfirmationData] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  const prevIsOpenRef = useRef(false);

  // Extract service/plan properties
  const serviceId = service?.serviceId || service?.id || "muscle-training";
  const serviceTitle = service?.serviceTitle || service?.title || "Elite Training Program";
  const planId = service?.planId || service?.id || "standard-pass";
  const planTitle = service?.planTitle || service?.shortTitle || service?.title || "Pass";
  const interval = (service?.interval || service?.period || "MONTHLY").toUpperCase();
  const price = service?.price || "₹2,500";

  // Pre-populate ONLY when freshly opened (prevents reset on step 3)
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setStep(1);
      setSubmissionError("");
      setConfirmationData(null);
      setScreenshotFile(null);
      setScreenshotPreview("");
      setScreenshotUrl("");
      setUtrNumber("");
      setCopiedId(false);

      if (isLoggedIn && member) {
        setPhoneNumber(member.phone || "");
        setFullName(member.name || "");
        setIsExistingUser(true);
        setExistingUserName(member.name || "");
        setPhoneChecked(true);
      } else {
        const savedPhone = typeof window !== "undefined" ? localStorage.getItem("mg_user_phone") : "";
        const savedName = typeof window !== "undefined" ? localStorage.getItem("mg_user_name") : "";
        if (savedPhone) setPhoneNumber(savedPhone);
        if (savedName) setFullName(savedName);
      }

      // Fetch payment QR and UPI settings from backend
      fetchPaymentSettings();
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen]);

  const fetchPaymentSettings = async () => {
    setPaymentLoading(true);
    try {
      const res = await fetch("https://musclegreedbackend.weprixe.in/api/payment-settings");
      const json = await res.json();
      if (json.success && json.data) {
        setPaymentSettings(json.data);
      }
    } catch (err) {
      console.warn("Could not fetch payment settings:", err);
    } finally {
      setPaymentLoading(false);
    }
  };

  // Check phone existence when phone changes
  const checkPhoneExistence = async (rawPhone) => {
    if (!rawPhone || rawPhone.trim().length < 8) {
      setPhoneChecked(false);
      setIsExistingUser(false);
      return;
    }

    setPhoneChecking(true);
    try {
      const formattedPhone = rawPhone.startsWith("+") ? rawPhone : `${countryCode}${rawPhone.trim()}`;
      const res = await fetch("https://musclegreedbackend.weprixe.in/api/member/check-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: formattedPhone }),
      });
      const data = await res.json();
      if (data.success) {
        setPhoneChecked(true);
        setIsExistingUser(Boolean(data.exists));
        if (data.exists && data.name) {
          setExistingUserName(data.name);
          if (!fullName) setFullName(data.name);
        }
      }
    } catch (err) {
      console.warn("Check phone error:", err);
    } finally {
      setPhoneChecking(false);
    }
  };

  const handlePhoneBlur = () => {
    checkPhoneExistence(phoneNumber);
  };

  const handleCopyUpi = () => {
    if (paymentSettings?.upi_id) {
      navigator.clipboard.writeText(paymentSettings.upi_id);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2500);
    }
  };

  // Handle Screenshot Upload with AVIF/WebP conversion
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

  // Continue from Step 1 to Step 2
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      setSubmissionError("Phone number is required.");
      return;
    }
    if (!isExistingUser && !fullName.trim()) {
      setSubmissionError("Full Name is required for registration.");
      return;
    }
    if (!isExistingUser && (!password || password.length < 6)) {
      setSubmissionError("Please create a password (at least 6 characters).");
      return;
    }
    setSubmissionError("");
    setStep(2);
  };

  // Submit Payment Proof (Step 2 -> Step 3)
  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!utrNumber.trim()) {
      setSubmissionError("Please enter the 12-digit UTR / UPI Transaction Reference Number.");
      return;
    }
    if (!screenshotUrl) {
      setSubmissionError("Please upload the payment screenshot proof before submitting.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError("");

    const fullPhone = phoneNumber.startsWith("+") ? phoneNumber.trim() : `${countryCode}${phoneNumber.trim()}`;

    try {
      const res = await fetch("https://musclegreedbackend.weprixe.in/api/subscriptions/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName || existingUserName || "Gym Lifter",
          phone: fullPhone,
          password: password || undefined,
          serviceId,
          serviceTitle,
          planId,
          planTitle,
          interval,
          amount: price,
          utrNumber: utrNumber.trim(),
          screenshotUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to enroll subscription.");
      }

      // 1. Transition to Step 3 immediately with confirmation details
      setConfirmationData(data);
      setStep(3);

      // 2. Log member in if token returned
      if (data.token && data.user) {
        loginMember(data.user, data.token);
      }
    } catch (err) {
      setSubmissionError(err.message || "Failed to submit subscription order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <AnimatePresence>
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
            className="relative w-full max-w-[540px] bg-[#0c0c10] border border-white/15 rounded-[16px] shadow-[0_25px_70px_rgba(0,0,0,0.95)] z-10 text-white p-5 sm:p-7 my-auto"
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

            {/* Modal Header */}
            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/30 text-[var(--brand-primary,#FF1018)] text-[10px] font-black uppercase tracking-widest mb-2">
                <Sparkles className="w-3 h-3" />
                <span>STEP {step} OF 3 &bull; ENROL NOW</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
                {step === 1 && "ATHLETE DETAILS"}
                {step === 2 && "SCAN & SUBMIT PAYMENT"}
                {step === 3 && "PAYMENT RECORDED"}
              </h2>
              <p className="text-xs text-white/60 mt-0.5">
                {step === 1 && "Verify your account and discipline pass selection."}
                {step === 2 && "Scan the admin QR code, transfer amount, and attach UTR proof."}
                {step === 3 && "Your membership pass is queued for admin approval."}
              </p>
            </div>

            {/* Selected Plan Summary Banner (Always visible in Step 1 & 2) */}
            {step < 3 && (
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 mb-5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--brand-primary,#FF1018)]">
                    {interval} PASS
                  </span>
                  <div className="text-sm font-extrabold text-white">{planTitle}</div>
                  <div className="text-[11px] text-white/50">{serviceTitle}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-white/40 uppercase font-mono">DUE NOW</div>
                  <div className="text-xl font-black font-mono text-emerald-400">{price}</div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {submissionError && (
              <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0 mt-0.5" />
                <span>{submissionError}</span>
              </div>
            )}

            {/* ================= STEP 1: PHONE & CREDENTIALS ================= */}
            {step === 1 && (
              <form onSubmit={handleProceedToPayment} className="space-y-4">
                {/* Phone input with country code */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                    PHONE NUMBER
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-[100px] bg-white/5 border border-white/10 rounded-lg px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-[var(--brand-primary,#FF1018)]"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code} className="bg-[#121218] text-white">
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <div className="relative flex-1">
                      <Phone className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        placeholder="9876543210"
                        value={phoneNumber}
                        onChange={(e) => {
                          setPhoneNumber(e.target.value);
                          setPhoneChecked(false);
                        }}
                        onBlur={handlePhoneBlur}
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)] font-mono"
                      />
                    </div>
                  </div>
                  {phoneChecking && (
                    <p className="text-[10px] text-white/50 mt-1">Checking member database...</p>
                  )}
                </div>

                {/* Status Banner based on phone check */}
                {phoneChecked && (
                  <div
                    className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${isExistingUser
                      ? "bg-amber-950/40 border-amber-500/30 text-amber-200"
                      : "bg-emerald-950/40 border-emerald-500/30 text-emerald-200"
                      }`}
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <div>
                      {isExistingUser ? (
                        <span>
                          Welcome back, <strong>{existingUserName || "Member"}</strong>! This pass will be attached to your account as a new <strong>Membership ID</strong>.
                        </span>
                      ) : (
                        <span>
                          New athlete profile! Please enter your name and choose a password to complete registration.
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Full Name field (required for new user, shown/editable for existing) */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                    FULL NAME
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="Marcus Stone"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)]"
                    />
                  </div>
                </div>

                {/* Password field (Mandatory for new user; for existing user if not logged in) */}
                {(!isLoggedIn || !isExistingUser) && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70">
                        {isExistingUser ? "ACCOUNT PASSWORD" : "SET ACCOUNT PASSWORD"}
                      </label>
                      <span className="text-[10px] text-white/40">
                        {isExistingUser ? "To verify your account" : "Min 6 characters"}
                      </span>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)]"
                      />
                    </div>
                  </div>
                )}

                {/* PREFERRED TRAINING SLOT REMOVED AS REQUESTED */}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all shadow-[0_4px_25px_rgba(255,16,24,0.4)] flex items-center justify-center gap-2 cursor-pointer mt-4"
                >
                  <span>CONTINUE TO PAYMENT</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* ================= STEP 2: PAYMENT STAGE ================= */}
            {step === 2 && (
              <form onSubmit={handleSubmitPayment} className="space-y-4">
                {/* Payment Scanner & UPI Information */}
                <div className="p-4 rounded-xl bg-black/50 border border-white/10 text-center flex flex-col items-center">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--brand-primary,#FF1018)] font-black mb-2">
                    OFFICIAL UPI QR SCANNER
                  </div>

                  {/* Dynamic Scanner Image Uploaded by Admin */}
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

                  {/* UPI ID with Copy Button */}
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-mono">
                    <span className="text-white/60">UPI ID:</span>
                    <span className="text-white font-bold">{paymentSettings?.upi_id || "musclegreed@upi"}</span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="ml-1 p-1 text-white/70 hover:text-white transition-colors"
                      title="Copy UPI ID"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {paymentSettings?.merchant_name && (
                    <p className="text-[11px] text-white/50 mt-1.5 font-medium">
                      Payee: {paymentSettings.merchant_name}
                    </p>
                  )}
                </div>

                {/* Upload Payment Screenshot Proof */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                    UPLOAD PAYMENT SCREENSHOT *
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
                                <span className="text-emerald-400">Screenshot Attached</span>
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
                            <span className="text-xs text-white/80 font-medium">
                              Click or drag receipt screenshot here
                            </span>
                            <span className="text-[10px] text-white/40 mt-0.5">PNG, JPG, or WebP up to 15MB</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* UTR / Reference Number */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70 mb-1.5">
                    12-DIGIT UTR / UPI TRANSACTION ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 432190887123"
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--brand-primary,#FF1018)] font-mono tracking-wider"
                  />
                  <p className="text-[10px] text-white/40 mt-1">
                    You can find the 12-digit UPI Ref ID / UTR in your payment app transaction details.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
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
                        <span>SUBMITTING FOR APPROVAL...</span>
                      </>
                    ) : uploadPhase ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>{uploadPhase === 'converting' ? 'CONVERTING IMAGE...' : 'UPLOADING IMAGE...'}</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>SUBMIT PAYMENT FOR REVIEW</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* ================= STEP 3: PENDING APPROVAL CONFIRMATION ================= */}
            {step === 3 && confirmationData && (
              <div className="text-center py-2 space-y-4">
                <div className="w-14 h-14 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(245,158,11,0.3)]">
                  <ShieldCheck className="w-7 h-7" />
                </div>

                <div>
                  <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono text-[10px] font-extrabold uppercase tracking-widest">
                    PENDING PAYMENT REVIEW
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black uppercase text-white mt-2">
                    PAYMENT SUBMITTED SUCCESSFULLY!
                  </h3>
                  <p className="text-xs text-white/60 max-w-sm mx-auto mt-1">
                    Your payment proof and UTR reference have been recorded.
                  </p>
                </div>

                {/* Prominent Membership ID & Order Card */}
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 text-left space-y-3 max-w-md mx-auto">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div>
                      <span className="text-[10px] text-white/50 uppercase font-mono block">YOUR MEMBERSHIP ID</span>
                      <span className="text-xl font-black font-mono text-[var(--brand-primary,#FF1018)] tracking-wider">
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
                      <span className="text-white/40 block text-[10px] uppercase font-sans">Pass Tier</span>
                      <span className="font-bold text-white">{planTitle}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px] uppercase font-sans">Amount Paid</span>
                      <span className="font-bold text-emerald-400">{price}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px] uppercase font-sans">Discipline</span>
                      <span className="text-white/80">{serviceTitle}</span>
                    </div>
                    <div>
                      <span className="text-white/40 block text-[10px] uppercase font-sans">UTR Reference</span>
                      <span className="text-white/80">{utrNumber}</span>
                    </div>
                  </div>
                </div>

                {/* The Next Process & 24hr Review Assurance */}
                <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-left space-y-2.5 max-w-md mx-auto">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                    <Clock className="w-4 h-4" />
                    <span>THE NEXT PROCESS &amp; 24HR REVIEW ASSURANCE</span>
                  </div>
                  <div className="space-y-2 text-xs text-zinc-300">
                    <div className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-amber-500/30 text-amber-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        1
                      </span>
                      <p>
                        <strong>Guaranteed 24-Hour Review:</strong> Our administrative team will verify your screenshot and UTR proof against our bank terminal within <strong>24 hours</strong> (usually within 15–30 minutes during active gym hours).
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-amber-500/30 text-amber-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        2
                      </span>
                      <p>
                        <strong>Automatic Pass Activation:</strong> Once approved, this pass will instantly turn <strong>ACTIVE</strong> in your dashboard with unlimited facility access.
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-amber-500/30 text-amber-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        3
                      </span>
                      <p>
                        <strong>Never Canceled:</strong> If your pass expires after its duration, it will simply be <strong>PAUSED</strong>. You can self-renew using this exact Membership ID anytime without starting over.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contact Person & Help Desk Card */}
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-left space-y-2 max-w-md mx-auto">
                  <div className="flex items-center justify-between text-xs pb-1.5 border-b border-white/10">
                    <span className="font-bold text-white uppercase text-[11px] flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]" />
                      <span>CONTACT PERSON &amp; GYM DESK</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono">DESK ONLINE (6 AM - 10 PM)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-white/70 pt-1">
                    <div>
                      <span className="text-[10px] text-white/40 block uppercase">FRONT DESK HELPLINE</span>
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
                  <p className="text-[11px] text-white/50 pt-1 border-t border-white/5">
                    Need immediate door clearance or entered a wrong UTR? Call or show your <strong>Membership ID ({confirmationData.membershipId})</strong> directly to the desk coach on duty.
                  </p>
                </div>

                {/* Navigation Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2.5 justify-center max-w-md mx-auto pt-2">
                  <Link
                    href="/dashboard"
                    onClick={onClose}
                    className="px-5 py-3 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:bg-[#e00d14] text-white text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-[0_4px_20px_rgba(255,16,24,0.4)]"
                  >
                    <FileText className="w-4 h-4" />
                    <span>VIEW IN MY DASHBOARD</span>
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold uppercase transition-colors"
                  >
                    CLOSE
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
