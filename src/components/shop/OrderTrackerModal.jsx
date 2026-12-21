"use client";

import React, { useEffect, useRef, useState } from "react";
import { trackShopOrderApi, formatINR } from "@/lib/shopApi";
import { X, Search, Loader2, PackageCheck, Truck, Store, AlertCircle } from "lucide-react";

export default function OrderTrackerModal({ isOpen, onClose }) {
  const dialogRef = useRef(null);
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (isOpen && !dlg.open) {
      setError("");
      dlg.showModal();
    } else if (!isOpen && dlg.open) {
      dlg.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onCloseEvt = () => {
      dlg.returnValue = "";
      onClose();
    };
    dlg.addEventListener("close", onCloseEvt);
    return () => dlg.removeEventListener("close", onCloseEvt);
  }, [onClose]);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await trackShopOrderApi(orderNumber.trim().toUpperCase(), phone.trim());
      if (res?.success && res.data) {
        setResult(res.data);
      } else {
        setError(res?.message || "Order not found.");
      }
    } catch {
      setError("Could not reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="track-order-title"
      className="m-auto w-[94vw] max-w-lg rounded-2xl bg-[#0a0a0f] text-white border border-white/15 p-0 shadow-2xl tracking-normal"
    >
      <div className="px-5 py-4 bg-[#0f0f17] border-b border-white/10 flex items-center justify-between">
        <h1 id="track-order-title" className="text-base font-black uppercase tracking-tight">
          Track Your Order
        </h1>
        <button type="button" onClick={onClose} aria-label="Close tracker" className="p-1.5 rounded-lg text-white/60 hover:text-white cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-5 space-y-4">
        <form onSubmit={handleTrack} className="space-y-3">
          <div>
            <label htmlFor="tr-id" className="block text-[11px] font-semibold text-white/70 mb-1">Order ID</label>
            <input
              id="tr-id"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="MGSH-12345"
              className="w-full min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 font-mono text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="tr-phone" className="block text-[11px] font-semibold text-white/70 mb-1">Phone Number (or last 4 digits)</label>
            <input
              id="tr-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 4321"
              className="w-full min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[var(--brand-primary,#FF1018)] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Track Order</span>
          </button>
        </form>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        {result && (
          <div className="p-4 rounded-xl bg-[#12121a] border border-white/10 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-black text-white">{result.order_number}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--brand-primary,#FF1018)]/20 border border-[var(--brand-primary,#FF1018)]/40 text-white font-bold uppercase text-[10px]">
                {result.order_status.replaceAll("_", " ")}
              </span>
            </div>
            <div className="flex items-center gap-2 text-white/70">
              {result.fulfillment_type === "delivery" ? <Truck className="w-4 h-4 text-sky-400" /> : <Store className="w-4 h-4 text-emerald-400" />}
              <span className="capitalize">{result.fulfillment_type}</span>
              <span>•</span>
              <span className="uppercase">Payment: {result.payment_status.replaceAll("_", " ")}</span>
            </div>
            {result.tracking_info && (
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-2">
                <PackageCheck className="w-4 h-4 shrink-0" />
                <span>{result.tracking_info}</span>
              </div>
            )}
            <div className="divide-y divide-white/10 pt-1">
              {result.items.map((it) => (
                <div key={it.id} className="py-2 flex justify-between gap-2">
                  <span className="text-white/80">{it.product_name}{it.variant_label ? ` (${it.variant_label})` : ""} × {it.quantity}</span>
                  <span className="font-bold text-white shrink-0">{formatINR(it.line_total)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-black text-sm pt-2 border-t border-white/10">
              <span>Total</span>
              <span className="text-[var(--brand-primary,#FF1018)]">{formatINR(result.total_amount)}</span>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
