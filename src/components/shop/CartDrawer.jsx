"use client";

import React, { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/shopApi";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Ticket,
  Sparkles,
  ArrowRight,
  Truck,
  Check,
  Loader2,
} from "lucide-react";
import Link from "next/link";

export default function CartDrawer() {
  const {
    items,
    totalItems,
    rawSubtotal,
    couponCode,
    couponError,
    quote,
    quoteLoading,
    shopMeta,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    openCheckoutFromCart,
  } = useCart();

  const dialogRef = useRef(null);
  const [codeInput, setCodeInput] = useState("");
  const [applyingCode, setApplyingCode] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (isDrawerOpen && !dlg.open) {
      dlg.showModal();
    } else if (!isDrawerOpen && dlg.open) {
      dlg.close();
    }
  }, [isDrawerOpen]);

  // Light-dismiss fallback for browsers without closedBy
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onClose = () => {
      dlg.returnValue = "";
      setIsDrawerOpen(false);
    };
    dlg.addEventListener("close", onClose);

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e) => { pressedOutside = outside(e); };
      const onUp = (e) => { if (pressedOutside && outside(e)) dlg.close(); };
      dlg.addEventListener("pointerdown", onDown);
      dlg.addEventListener("pointerup", onUp);
      return () => {
        dlg.removeEventListener("close", onClose);
        dlg.removeEventListener("pointerdown", onDown);
        dlg.removeEventListener("pointerup", onUp);
      };
    }
    return () => dlg.removeEventListener("close", onClose);
  }, [setIsDrawerOpen]);

  const handleApplyCode = async (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setApplyingCode(true);
    const ok = await applyCoupon(codeInput);
    setApplyingCode(false);
    if (ok) setCodeInput("");
  };

  const displaySubtotal = quote?.subtotal ?? rawSubtotal;
  const freeThreshold = Number(quote?.free_shipping_threshold ?? shopMeta.settings?.free_shipping_threshold ?? 1999);
  const freeProgress = freeThreshold > 0 ? Math.min(100, Math.round((displaySubtotal / freeThreshold) * 100)) : 100;
  const remaining = Math.max(0, freeThreshold - displaySubtotal);
  const displayTotal = quote?.total_amount ?? rawSubtotal;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-[440px] bg-[#0a0a0f] text-white border-l border-white/10 p-0 shadow-2xl tracking-normal"
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#0f0f17]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[var(--brand-primary,#FF1018)]" />
            <h1 id="cart-drawer-title" className="text-base font-black uppercase tracking-tight">
              Your Cart ({totalItems})
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close cart"
            className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {items.length > 0 && freeThreshold > 0 && (
          <div className="px-5 py-3 bg-white/[0.03] border-b border-white/10">
            <div className="flex items-center gap-2 text-xs font-semibold mb-1.5">
              <Truck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {remaining > 0 ? (
                <span className="text-white/80">
                  Add <strong className="text-white">{formatINR(remaining)}</strong> more for <strong className="text-emerald-400">FREE delivery</strong>
                </span>
              ) : (
                <span className="text-emerald-400 font-bold">Unlocked! FREE Home Delivery on this order</span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--brand-primary,#FF1018)] to-emerald-400 transition-all duration-300"
                style={{ width: `${freeProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Your cart is empty</h2>
                <p className="text-xs text-white/50 mt-1 max-w-[240px] mx-auto">
                  Fuel your training with lab-tested supplements, pump covers &amp; lifting gear.
                </p>
              </div>
              <Link
                href="/shop"
                onClick={() => setIsDrawerOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--brand-primary,#FF1018)] text-white text-xs font-black uppercase tracking-wider"
              >
                <span>Browse Shop</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              {quote?.warnings?.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-1">
                  {quote.warnings.map((w, i) => (
                    <div key={i}>{w}</div>
                  ))}
                </div>
              )}

              {/* Items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="p-3 rounded-xl bg-[#12121a] border border-white/10 flex gap-3"
                  >
                    <img
                      src={item.image_url || "https://placehold.co/100x100/111118/ff1018?text=MG"}
                      alt={item.product_name}
                      className="w-18 h-18 rounded-lg object-cover border border-white/10 shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-xs font-bold text-white truncate">{item.product_name}</h3>
                          {item.variant_label && (
                            <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-white/10 text-[10px] font-semibold text-white/80">
                              {item.variant_label}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Remove ${item.product_name}`}
                          className="p-1 text-white/40 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center rounded-lg border border-white/15 bg-black/40">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-white/70 hover:text-white cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-white/70 hover:text-white cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <div className="text-sm font-black text-white">
                            {formatINR(item.unit_price * item.quantity)}
                          </div>
                          {item.regular_price > item.unit_price && (
                            <div className="text-[10px] text-white/40 line-through">
                              {formatINR(item.regular_price * item.quantity)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Box */}
              <div className="p-3.5 rounded-xl bg-[#12121a] border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-white/80 flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]" />
                    <span>Coupon Code</span>
                  </span>
                  {quote?.coupon && (
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[11px] font-bold text-red-400 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {quote?.coupon ? (
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
                    <span className="font-mono font-black flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" /> {quote.coupon.code}
                    </span>
                    <span className="font-bold">
                      {quote.coupon.grants_free_shipping
                        ? "Free Shipping"
                        : `-${formatINR(quote.coupon_discount)}`}
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCode} className="flex gap-2">
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                      placeholder="Enter code (e.g. MUSCLE10)"
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs font-mono text-white placeholder:text-white/35 focus:outline-none focus:border-[var(--brand-primary,#FF1018)]"
                    />
                    <button
                      type="submit"
                      disabled={applyingCode || quoteLoading}
                      className="px-4 py-2 rounded-lg bg-white text-black text-xs font-black uppercase hover:bg-zinc-200 cursor-pointer disabled:opacity-50"
                    >
                      {applyingCode ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Apply"}
                    </button>
                  </form>
                )}

                {couponError && (
                  <p role="alert" className="text-[11px] text-amber-300">{couponError}</p>
                )}

                {/* Public quick-apply coupons */}
                {!quote?.coupon && shopMeta.coupons?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {shopMeta.coupons.slice(0, 3).map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        onClick={() => applyCoupon(cp.code)}
                        className="px-2.5 py-1 rounded-md border border-dashed border-[var(--brand-primary,#FF1018)]/50 bg-[var(--brand-primary,#FF1018)]/10 text-[10px] font-mono font-bold text-white hover:bg-[var(--brand-primary,#FF1018)]/20 cursor-pointer"
                      >
                        Tap: {cp.code}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Applied Auto Offer */}
              {quote?.applied_offer && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span className="truncate font-bold">{quote.applied_offer.title}</span>
                  </div>
                  <span className="font-black shrink-0">
                    {quote.offer_discount > 0 ? `-${formatINR(quote.offer_discount)}` : "ACTIVE"}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {items.length > 0 && (
          <div className="p-5 border-t border-white/10 bg-[#0f0f17] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-white/70">
                <span>Subtotal</span>
                <span className="font-semibold text-white">{formatINR(displaySubtotal)}</span>
              </div>
              {Number(quote?.coupon_discount) > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Coupon ({quote?.coupon?.code || couponCode})</span>
                  <span>-{formatINR(quote.coupon_discount)}</span>
                </div>
              )}
              {Number(quote?.offer_discount) > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Auto Offer Discount</span>
                  <span>-{formatINR(quote.offer_discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-white/60">
                <span>Shipping / Pickup</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex justify-between text-base font-black text-white pt-2 border-t border-white/10">
                <span>Estimated Total</span>
                <span className="text-[var(--brand-primary,#FF1018)]">
                  {quoteLoading ? "..." : formatINR(displayTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={openCheckoutFromCart}
              className="w-full py-3.5 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:brightness-110 active:scale-[0.99] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-brand-glow cursor-pointer transition-all"
            >
              <span>Quick Checkout • {formatINR(displayTotal)}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
