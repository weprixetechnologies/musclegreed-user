"use client";

import React, { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useMemberAuth } from "@/context/MemberAuthContext";
import {
  formatINR,
  fetchPaymentSettings,
  uploadProofFile,
  submitShopOrder,
} from "@/lib/shopApi";
import {
  X,
  Store,
  Truck,
  QrCode,
  Wallet,
  Upload,
  CheckCircle2,
  Copy,
  Check,
  Loader2,
  Ticket,
  Sparkles,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

export default function QuickCheckoutModal() {
  const {
    activeCheckoutItems,
    quickBuyItem,
    isCheckoutOpen,
    closeCheckout,
    fulfillmentType,
    setFulfillmentType,
    couponCode,
    couponError,
    applyCoupon,
    removeCoupon,
    quote,
    quoteLoading,
    shopMeta,
    clearCart,
    showToast,
  } = useCart();

  const { member, token, isLoggedIn } = useMemberAuth();
  const dialogRef = useRef(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingPincode, setShippingPincode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [utrNumber, setUtrNumber] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [paymentSettings, setPaymentSettings] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [copiedOrder, setCopiedOrder] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (isCheckoutOpen && !dlg.open) {
      setFormError("");
      setConfirmation(null);
      setUtrNumber("");
      setScreenshotUrl("");
      if (isLoggedIn && member) {
        setCustomerName((v) => v || member.name || "");
        setCustomerPhone((v) => v || member.phone || "");
      } else if (typeof window !== "undefined") {
        setCustomerName((v) => v || localStorage.getItem("mg_user_name") || "");
        setCustomerPhone((v) => v || localStorage.getItem("mg_user_phone") || "");
      }
      fetchPaymentSettings()
        .then((res) => {
          if (res?.success && res.data) setPaymentSettings(res.data);
        })
        .catch(() => {});
      dlg.showModal();
    } else if (!isCheckoutOpen && dlg.open) {
      dlg.close();
    }
  }, [isCheckoutOpen, isLoggedIn, member]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onClose = () => {
      dlg.returnValue = "";
      closeCheckout();
    };
    dlg.addEventListener("close", onClose);
    return () => dlg.removeEventListener("close", onClose);
  }, [closeCheckout]);

  const handleFulfillmentChange = (type) => {
    setFulfillmentType(type);
    if (type === "delivery" && paymentMethod === "pay_at_pickup") {
      setPaymentMethod(shopMeta.settings?.enable_upi ? "upi" : "cod");
    } else if (type === "pickup" && paymentMethod === "cod") {
      setPaymentMethod(shopMeta.settings?.enable_upi ? "upi" : "pay_at_pickup");
    }
  };

  const handleScreenshotUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setFormError("");
    try {
      const res = await uploadProofFile(file);
      const url = res?.data?.url || res?.url;
      if (url) {
        setScreenshotUrl(url);
        showToast("Payment receipt uploaded.");
      } else {
        setFormError("Could not upload receipt. Please try again.");
      }
    } catch {
      setFormError("Upload failed. Check your connection.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!customerName.trim()) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, "").length < 8) {
      setFormError("Please enter a valid mobile number.");
      return;
    }
    if (fulfillmentType === "delivery" && !shippingAddress.trim()) {
      setFormError("Please enter your complete delivery address.");
      return;
    }
    if (paymentMethod === "upi" && !utrNumber.trim()) {
      setFormError("Please enter your UPI UTR / Transaction Reference number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitShopOrder(
        {
          items: activeCheckoutItems.map((it) => ({
            product_id: it.product_id,
            variant_id: it.variant_id || null,
            quantity: it.quantity,
          })),
          couponCode,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          fulfillmentType,
          shippingAddress: shippingAddress.trim(),
          shippingCity: shippingCity.trim(),
          shippingState: shippingState.trim(),
          shippingPincode: shippingPincode.trim(),
          notes: notes.trim(),
          paymentMethod,
          utrNumber: utrNumber.trim(),
          screenshotUrl,
        },
        token
      );

      if (res?.success && res.data) {
        setConfirmation(res.data);
        if (!quickBuyItem) {
          clearCart(true);
        }
        try {
          localStorage.setItem("mg_user_name", customerName.trim());
          localStorage.setItem("mg_user_phone", customerPhone.trim());
        } catch {}
      } else {
        setFormError(res?.message || "Could not place your order. Please try again.");
      }
    } catch {
      setFormError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const displaySubtotal = quote?.subtotal ?? activeCheckoutItems.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const displayTotal = quote?.total_amount ?? displaySubtotal;
  const qrUrl = paymentSettings?.qr_image_url;
  const upiId = paymentSettings?.upi_id || "musclegreed@upi";

  return (
    <dialog
      ref={dialogRef}
      closedby="closerequest"
      aria-labelledby="quick-checkout-title"
      className="m-auto w-[96vw] max-w-4xl max-h-[92dvh] rounded-2xl bg-[#0a0a0f] text-white border border-white/15 p-0 shadow-2xl tracking-normal"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 px-5 sm:px-6 py-4 bg-[#0f0f17] border-b border-white/10 flex items-center justify-between">
        <div>
          <h1 id="quick-checkout-title" className="text-base sm:text-lg font-black uppercase tracking-tight">
            {confirmation ? "Order Confirmed" : quickBuyItem ? "Express Buy Now" : "Quick Checkout"}
          </h1>
          <p className="text-[11px] text-white/55">
            {confirmation ? "Save your order number to track status anytime." : "One-page checkout • Coupon & auto-offers applied server-side"}
          </p>
        </div>
        <button
          type="button"
          onClick={closeCheckout}
          aria-label="Close checkout"
          className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Confirmation View */}
      {confirmation ? (
        <div className="p-6 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-white">Thanks, {confirmation.customer_name}!</h2>
            <p className="text-xs sm:text-sm text-white/65 max-w-md mx-auto">
              {confirmation.payment_method === "upi"
                ? "We received your UPI reference & order. Our team will verify and confirm it shortly."
                : confirmation.fulfillment_type === "pickup"
                ? "Your order is reserved for Gym Desk Pickup! Pay when you collect."
                : "Your Cash on Delivery order has been placed successfully."}
            </p>
          </div>

          <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-white/5 border border-white/15">
            <span className="text-xs text-white/50 uppercase font-bold">Order ID</span>
            <span className="font-mono text-lg font-black text-[var(--brand-primary,#FF1018)]">
              {confirmation.order_number}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(confirmation.order_number);
                setCopiedOrder(true);
                setTimeout(() => setCopiedOrder(false), 1800);
              }}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              aria-label="Copy Order ID"
            >
              {copiedOrder ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          <div className="max-w-md mx-auto p-4 rounded-xl bg-[#12121a] border border-white/10 text-left text-xs space-y-2">
            <div className="flex justify-between text-white/70"><span>Subtotal</span><span>{formatINR(confirmation.subtotal)}</span></div>
            {confirmation.coupon_discount > 0 && (
              <div className="flex justify-between text-emerald-400"><span>Coupon ({confirmation.coupon_code})</span><span>-{formatINR(confirmation.coupon_discount)}</span></div>
            )}
            {confirmation.offer_discount > 0 && (
              <div className="flex justify-between text-emerald-400"><span>Auto Offer</span><span>-{formatINR(confirmation.offer_discount)}</span></div>
            )}
            <div className="flex justify-between text-white/70"><span>Shipping</span><span>{confirmation.shipping_fee > 0 ? formatINR(confirmation.shipping_fee) : "FREE"}</span></div>
            <div className="flex justify-between font-black text-white text-sm pt-2 border-t border-white/10"><span>Total Payable</span><span>{formatINR(confirmation.total_amount)}</span></div>
            {confirmation.pickup_address && (
              <div className="pt-2 border-t border-white/10 text-emerald-300">
                <strong>Pickup:</strong> {confirmation.pickup_address} ({confirmation.pickup_hours})
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={closeCheckout}
            className="px-8 py-3 rounded-xl bg-white text-black text-xs font-black uppercase tracking-wider hover:bg-zinc-200 cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Form */}
          <div className="lg:col-span-7 p-5 sm:p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-white/10">
            {formError && (
              <div role="alert" className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Contact Info */}
            <fieldset className="space-y-3">
              <legend className="text-xs font-black uppercase tracking-wider text-white/80">1. Contact Details</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="co-name" className="block text-[11px] font-semibold text-white/70 mb-1">Full Name *</label>
                  <input
                    id="co-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Arjun Sharma"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-black/50 border border-white/15 text-base sm:text-sm text-white focus:outline-none focus:border-[var(--brand-primary,#FF1018)]"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block text-[11px] font-semibold text-white/70 mb-1">Phone Number *</label>
                  <input
                    id="co-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-black/50 border border-white/15 text-base sm:text-sm text-white focus:outline-none focus:border-[var(--brand-primary,#FF1018)]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="co-email" className="block text-[11px] font-semibold text-white/70 mb-1">Email (optional, for receipts)</label>
                <input
                  id="co-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-black/50 border border-white/15 text-base sm:text-sm text-white focus:outline-none focus:border-[var(--brand-primary,#FF1018)]"
                />
              </div>
            </fieldset>

            {/* Fulfillment */}
            <fieldset className="space-y-3">
              <legend className="text-xs font-black uppercase tracking-wider text-white/80">2. Pickup or Delivery</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shopMeta.settings?.enable_pickup !== false && (
                  <button
                    type="button"
                    onClick={() => handleFulfillmentChange("pickup")}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                      fulfillmentType === "pickup"
                        ? "border-emerald-500 bg-emerald-500/10"
                        : "border-white/15 bg-white/[0.03] hover:border-white/30"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-white">
                      <span className="flex items-center gap-1.5"><Store className="w-4 h-4 text-emerald-400" /> Gym Desk Pickup</span>
                      <span className="text-emerald-400 font-black">FREE</span>
                    </div>
                    <p className="text-[11px] text-white/55 mt-1">Ready in ~1 hr at front desk</p>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleFulfillmentChange("delivery")}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                    fulfillmentType === "delivery"
                      ? "border-[var(--brand-primary,#FF1018)] bg-[var(--brand-primary,#FF1018)]/10"
                      : "border-white/15 bg-white/[0.03] hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-[var(--brand-primary,#FF1018)]" /> Home Delivery</span>
                    <span className="text-white/80 font-black">
                      {displaySubtotal >= (shopMeta.settings?.free_shipping_threshold || 1999)
                        ? "FREE"
                        : formatINR(shopMeta.settings?.shipping_fee ?? 99)}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/55 mt-1">Delivered to your doorstep</p>
                </button>
              </div>

              {fulfillmentType === "delivery" && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label htmlFor="co-address" className="block text-[11px] font-semibold text-white/70 mb-1">Full Street Address *</label>
                    <textarea
                      id="co-address"
                      name="street-address"
                      rows={2}
                      required
                      autoComplete="street-address"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="House/Flat No., Building, Street, Landmark"
                      className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-base sm:text-sm text-white focus:outline-none focus:border-[var(--brand-primary,#FF1018)]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label htmlFor="co-city" className="block text-[11px] font-semibold text-white/70 mb-1">City</label>
                      <input
                        id="co-city"
                        name="city"
                        type="text"
                        autoComplete="address-level2"
                        value={shippingCity}
                        onChange={(e) => setShippingCity(e.target.value)}
                        className="w-full min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="co-state" className="block text-[11px] font-semibold text-white/70 mb-1">State</label>
                      <input
                        id="co-state"
                        name="state"
                        type="text"
                        autoComplete="address-level1"
                        value={shippingState}
                        onChange={(e) => setShippingState(e.target.value)}
                        className="w-full min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="co-pin" className="block text-[11px] font-semibold text-white/70 mb-1">PIN Code</label>
                      <input
                        id="co-pin"
                        name="postal-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        value={shippingPincode}
                        onChange={(e) => setShippingPincode(e.target.value)}
                        className="w-full min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                      />
                    </div>
                  </div>
                </div>
              )}
            </fieldset>

            {/* Payment Method */}
            <fieldset className="space-y-3">
              <legend className="text-xs font-black uppercase tracking-wider text-white/80">3. Payment Method</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shopMeta.settings?.enable_upi !== false && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2 cursor-pointer ${
                      paymentMethod === "upi"
                        ? "border-[var(--brand-primary,#FF1018)] bg-[var(--brand-primary,#FF1018)]/10 text-white"
                        : "border-white/15 bg-white/[0.03] text-white/75"
                    }`}
                  >
                    <QrCode className="w-4 h-4 text-[var(--brand-primary,#FF1018)]" />
                    <span>Pay via UPI QR</span>
                  </button>
                )}
                {fulfillmentType === "pickup" ? (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("pay_at_pickup")}
                    className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2 cursor-pointer ${
                      paymentMethod === "pay_at_pickup"
                        ? "border-emerald-500 bg-emerald-500/10 text-white"
                        : "border-white/15 bg-white/[0.03] text-white/75"
                    }`}
                  >
                    <Wallet className="w-4 h-4 text-emerald-400" />
                    <span>Pay at Gym Desk</span>
                  </button>
                ) : (
                  shopMeta.settings?.enable_cod !== false && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2 cursor-pointer ${
                        paymentMethod === "cod"
                          ? "border-emerald-500 bg-emerald-500/10 text-white"
                          : "border-white/15 bg-white/[0.03] text-white/75"
                      }`}
                    >
                      <Wallet className="w-4 h-4 text-emerald-400" />
                      <span>Cash on Delivery</span>
                    </button>
                  )
                )}
              </div>

              {paymentMethod === "upi" && (
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    {qrUrl ? (
                      <img src={qrUrl} alt="UPI QR Code" className="w-28 h-28 rounded-xl bg-white p-1.5 object-contain shrink-0" />
                    ) : (
                      <div className="w-28 h-28 rounded-xl bg-white/10 flex items-center justify-center text-white/40 text-xs shrink-0">
                        UPI QR
                      </div>
                    )}
                    <div className="space-y-2 text-xs text-center sm:text-left">
                      <div className="text-white/70">Scan &amp; pay exactly <strong className="text-white text-sm">{formatINR(displayTotal)}</strong></div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(upiId);
                          setCopiedUpi(true);
                          setTimeout(() => setCopiedUpi(false), 1800);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-mono font-bold text-white cursor-pointer"
                      >
                        <span>{upiId}</span>
                        {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <p className="text-[11px] text-white/50">Then enter your 12-digit UTR &amp; optionally upload screenshot.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="co-utr" className="block text-[11px] font-semibold text-white/70 mb-1">UTR / Reference # *</label>
                      <input
                        id="co-utr"
                        type="text"
                        required
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        placeholder="e.g. 432198765432"
                        className="w-full min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 font-mono text-sm text-white"
                      />
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold text-white/70 mb-1">Screenshot (Optional)</span>
                      <label className="w-full min-h-[42px] px-3 rounded-xl bg-black/50 border border-dashed border-white/25 hover:border-[var(--brand-primary,#FF1018)] flex items-center justify-center gap-2 text-xs text-white/80 cursor-pointer">
                        {uploading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : screenshotUrl ? (
                          <span className="text-emerald-400 font-bold flex items-center gap-1"><Check className="w-4 h-4" /> Uploaded</span>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" /> <span>Upload Receipt</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleScreenshotUpload(e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </fieldset>

            <div>
              <label htmlFor="co-notes" className="block text-[11px] font-semibold text-white/70 mb-1">Order Notes (optional)</label>
              <input
                id="co-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred pickup time, landmark, etc."
                className="w-full min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
              />
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-[#0f0f17] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h2 className="text-xs font-black uppercase tracking-wider text-white/80">
                Order Summary ({activeCheckoutItems.reduce((s, i) => s + i.quantity, 0)} items)
              </h2>

              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {activeCheckoutItems.map((it) => (
                  <div key={it.key} className="flex items-center gap-3 text-xs">
                    <img src={it.image_url || "https://placehold.co/64x64/111/f00?text=MG"} alt={it.product_name} className="w-12 h-12 rounded-lg object-cover border border-white/10 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-white truncate">{it.product_name}</div>
                      <div className="text-[11px] text-white/50">
                        {it.variant_label ? `${it.variant_label} • ` : ""}Qty {it.quantity}
                      </div>
                    </div>
                    <div className="font-bold text-white shrink-0">{formatINR(it.unit_price * it.quantity)}</div>
                  </div>
                ))}
              </div>

              {/* Coupon inline */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                {quote?.coupon ? (
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
                    <span className="font-mono font-bold flex items-center gap-1.5"><Ticket className="w-3.5 h-3.5" /> {quote.coupon.code}</span>
                    <button type="button" onClick={removeCoupon} className="text-[11px] text-red-400 font-bold cursor-pointer">Remove</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Promo code"
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs font-mono text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (couponInput.trim()) applyCoupon(couponInput);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {couponError && <p className="text-[11px] text-amber-300">{couponError}</p>}
              </div>

              {/* Breakdown */}
              <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs">
                <div className="flex justify-between text-white/70"><span>Subtotal</span><span>{formatINR(displaySubtotal)}</span></div>
                {Number(quote?.coupon_discount) > 0 && (
                  <div className="flex justify-between text-emerald-400"><span>Coupon Discount</span><span>-{formatINR(quote.coupon_discount)}</span></div>
                )}
                {quote?.applied_offer && Number(quote?.offer_discount) > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> {quote.applied_offer.title}</span>
                    <span>-{formatINR(quote.offer_discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/70">
                  <span>{fulfillmentType === "pickup" ? "Gym Pickup" : "Delivery"}</span>
                  <span className={Number(quote?.shipping_fee) === 0 ? "text-emerald-400 font-bold" : ""}>
                    {Number(quote?.shipping_fee) > 0 ? formatINR(quote.shipping_fee) : "FREE"}
                  </span>
                </div>
                {Number(quote?.tax_amount) > 0 && (
                  <div className="flex justify-between text-white/70"><span>Tax ({quote.tax_percent}%)</span><span>{formatINR(quote.tax_amount)}</span></div>
                )}
                <div className="flex justify-between text-lg font-black text-white pt-3 border-t border-white/10">
                  <span>Total</span>
                  <span className="text-[var(--brand-primary,#FF1018)]">
                    {quoteLoading ? "..." : formatINR(displayTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="submit"
                disabled={submitting || uploading || !activeCheckoutItems.length}
                className="w-full py-3.5 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:brightness-110 active:scale-[0.99] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-brand-glow cursor-pointer disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{paymentMethod === "upi" ? `Confirm Order • ${formatINR(displayTotal)}` : `Place Order • ${formatINR(displayTotal)}`}</span>
              </button>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-white/45">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Verified prices &amp; stock reserved on checkout</span>
              </div>
            </div>
          </div>
        </form>
      )}
    </dialog>
  );
}
