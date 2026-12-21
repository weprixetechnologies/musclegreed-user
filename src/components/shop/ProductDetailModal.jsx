"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/shopApi";
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Check,
  Layers,
  Package,
  Ticket,
} from "lucide-react";

export default function ProductDetailModal({ product, isOpen, onClose }) {
  const { addToCart, buyNow, shopMeta } = useCart();
  const dialogRef = useRef(null);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [activeImage, setActiveImage] = useState("");
  const [qty, setQty] = useState(1);
  const [activeInfoTab, setActiveInfoTab] = useState("nutrition");

  useEffect(() => {
    if (!product) return;
    setQty(1);
    setActiveInfoTab("nutrition");
    setActiveImage(product.featured_image || product.gallery_images?.[0] || "");
    if (product.product_type === "variable" && product.variants?.length) {
      const def = product.variants.find((v) => v.is_default) || product.variants[0];
      setSelectedOptions({ ...(def.option_values || {}) });
    } else {
      setSelectedOptions({});
    }
  }, [product]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (isOpen && product && !dlg.open) {
      dlg.showModal();
    } else if ((!isOpen || !product) && dlg.open) {
      dlg.close();
    }
  }, [isOpen, product]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onCloseEvt = () => {
      dlg.returnValue = "";
      onClose();
    };
    dlg.addEventListener("close", onCloseEvt);
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressed = false;
      const down = (e) => { pressed = outside(e); };
      const up = (e) => { if (pressed && outside(e)) dlg.close(); };
      dlg.addEventListener("pointerdown", down);
      dlg.addEventListener("pointerup", up);
      return () => {
        dlg.removeEventListener("close", onCloseEvt);
        dlg.removeEventListener("pointerdown", down);
        dlg.removeEventListener("pointerup", up);
      };
    }
    return () => dlg.removeEventListener("close", onCloseEvt);
  }, [onClose]);

  const activeVariant = useMemo(() => {
    if (!product || product.product_type !== "variable") return null;
    const attrs = product.attributes || [];
    return (
      (product.variants || []).find((v) =>
        attrs.every((a) => (v.option_values || {})[a.name] === selectedOptions[a.name])
      ) || null
    );
  }, [product, selectedOptions]);

  useEffect(() => {
    if (activeVariant?.image_url) {
      setActiveImage(activeVariant.image_url);
    }
  }, [activeVariant]);

  const isVariable = product?.product_type === "variable";
  const displayPrice = product
    ? isVariable
      ? activeVariant?.effective_price ?? product.min_price
      : product.effective_price
    : 0;
  const comparePrice = product
    ? isVariable
      ? activeVariant?.sale_price && activeVariant.sale_price < activeVariant.price
        ? activeVariant.price
        : null
      : product.compare_price
    : null;
  const discountPct =
    comparePrice && comparePrice > displayPrice
      ? Math.round(((comparePrice - displayPrice) / comparePrice) * 100)
      : 0;
  const stockQty = product
    ? !product.track_inventory
      ? 99
      : isVariable
      ? Number(activeVariant?.stock_quantity || 0)
      : Number(product.stock_quantity || 0)
    : 0;
  const canBuy = product ? (isVariable ? Boolean(activeVariant) && stockQty > 0 : stockQty > 0) : false;

  const images = useMemo(() => {
    if (!product) return [];
    const list = [product.featured_image, ...(product.gallery_images || [])].filter(Boolean);
    return [...new Set(list)];
  }, [product]);

  const dietaryColor =
    product?.dietary_type === "veg" || product?.dietary_type === "vegan"
      ? "border-emerald-500 text-emerald-400"
      : product?.dietary_type === "non-veg"
      ? "border-red-500 text-red-400"
      : null;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="product-detail-title"
      className="m-auto w-[96vw] max-w-4xl max-h-[92dvh] rounded-2xl bg-[#0a0a0f] text-white border border-white/15 p-0 shadow-2xl tracking-normal"
    >
      {product && (
        <div className="relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute top-3.5 right-3.5 z-20 p-2 rounded-full bg-black/70 border border-white/15 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Gallery */}
            <div className="md:col-span-5 p-4 sm:p-5 bg-[#0f0f17] border-b md:border-b-0 md:border-r border-white/10 space-y-3">
              <div className="relative aspect-square rounded-xl overflow-hidden bg-black/60 border border-white/10">
                <img
                  src={activeImage || "https://placehold.co/600x600/111118/ff1018?text=MG"}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {product.badge && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[var(--brand-primary,#FF1018)] text-white text-[10px] font-black uppercase tracking-wider">
                    {product.badge}
                  </span>
                )}
                {discountPct > 0 && (
                  <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-md bg-emerald-500 text-black text-[10px] font-black uppercase">
                    SAVE {discountPct}%
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImage(img)}
                      className={`w-16 h-16 rounded-lg overflow-hidden border shrink-0 cursor-pointer ${
                        activeImage === img ? "border-[var(--brand-primary,#FF1018)]" : "border-white/10 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Trust Badges */}
              {product.trust_badges?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {product.trust_badges.map((b) => (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/[0.04] border border-white/10 text-[10px] font-semibold text-white/75"
                    >
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      {b}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Info & Actions */}
            <div className="md:col-span-7 p-5 sm:p-6 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-white/55 mb-1.5">
                  <span className="text-[var(--brand-primary,#FF1018)]">{product.category_name || "Gym Gear"}</span>
                  {product.brand && <span>• {product.brand}</span>}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 text-white/80">
                    {isVariable ? <Layers className="w-3 h-3" /> : <Package className="w-3 h-3" />}
                    {isVariable ? "Variable" : "Simple"}
                  </span>
                  {dietaryColor && (
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border ${dietaryColor}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {product.dietary_type.toUpperCase()}
                    </span>
                  )}
                </div>
                <h1 id="product-detail-title" className="text-xl sm:text-2xl font-black text-white leading-tight pr-8">
                  {product.name}
                </h1>
                {product.serving_info && (
                  <p className="text-xs text-white/55 mt-1">{product.serving_info}</p>
                )}
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-white">{formatINR(displayPrice)}</span>
                {comparePrice && (
                  <span className="text-base text-white/40 line-through">{formatINR(comparePrice)}</span>
                )}
                {product.track_inventory && (
                  <span
                    className={`ml-auto text-xs font-bold px-2.5 py-1 rounded-full ${
                      stockQty === 0
                        ? "bg-red-500/15 text-red-400"
                        : stockQty <= 5
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-emerald-500/15 text-emerald-400"
                    }`}
                  >
                    {stockQty === 0
                      ? "Out of Stock"
                      : stockQty <= 5
                      ? `Only ${stockQty} left!`
                      : "In Stock"}
                  </span>
                )}
              </div>

              {/* Active coupon hint */}
              {shopMeta.coupons?.[0] && (
                <div className="px-3 py-2 rounded-lg bg-[var(--brand-primary,#FF1018)]/10 border border-dashed border-[var(--brand-primary,#FF1018)]/40 text-xs flex items-center gap-2 text-white/90">
                  <Ticket className="w-4 h-4 text-[var(--brand-primary,#FF1018)] shrink-0" />
                  <span>
                    Use code <strong className="font-mono text-white">{shopMeta.coupons[0].code}</strong>: {shopMeta.coupons[0].title}
                  </span>
                </div>
              )}

              {/* Variable Option Selectors */}
              {isVariable && (product.attributes || []).length > 0 && (
                <div className="space-y-4">
                  {product.attributes.map((attr) => (
                    <div key={attr.name} className="space-y-2">
                      <div className="text-xs font-bold text-white/80 uppercase tracking-wider">
                        {attr.name}: <span className="text-white">{selectedOptions[attr.name] || "Select"}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(attr.values || []).map((val) => {
                          const isSelected = selectedOptions[attr.name] === val;
                          const isColor = attr.type === "color";
                          const hex = attr.swatches?.[val] || "#333";

                          // Check if combination exists and is in stock
                          const matchingVar = (product.variants || []).find(
                            (v) =>
                              (v.option_values || {})[attr.name] === val &&
                              (product.attributes || []).every(
                                (other) =>
                                  other.name === attr.name ||
                                  (v.option_values || {})[other.name] === selectedOptions[other.name]
                              )
                          );
                          const isAvailable = Boolean(matchingVar) && (!product.track_inventory || matchingVar.stock_quantity > 0);

                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setSelectedOptions((prev) => ({ ...prev, [attr.name]: val }))}
                              className={`px-3 py-2 rounded-lg border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                                isSelected
                                  ? "border-[var(--brand-primary,#FF1018)] bg-[var(--brand-primary,#FF1018)]/15 text-white ring-1 ring-[var(--brand-primary,#FF1018)]"
                                  : isAvailable
                                  ? "border-white/15 bg-white/[0.04] text-white/80 hover:border-white/40"
                                  : "border-white/10 bg-white/[0.02] text-white/35 line-through"
                              }`}
                            >
                              {isColor && (
                                <span
                                  className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                                  style={{ backgroundColor: hex }}
                                />
                              )}
                              <span>{val}</span>
                              {isSelected && <Check className="w-3 h-3 text-[var(--brand-primary,#FF1018)]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  {!activeVariant && (
                    <p className="text-xs text-amber-300">This exact option combination isn&apos;t available—pick another option.</p>
                  )}
                </div>
              )}

              {/* Qty & Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <div className="inline-flex items-center justify-between sm:justify-start rounded-xl border border-white/15 bg-black/40 px-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-3 text-white/75 hover:text-white cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-black">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, stockQty), q + 1))}
                    aria-label="Increase quantity"
                    className="p-3 text-white/75 hover:text-white cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => {
                    addToCart(product, activeVariant, qty, true);
                    onClose();
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-white text-black hover:bg-zinc-200 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => {
                    onClose();
                    buyNow(product, activeVariant, qty);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:brightness-110 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-brand-glow cursor-pointer disabled:opacity-40"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Buy Now</span>
                </button>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                {product.description || product.short_description}
              </p>

              {/* Tabbed Specs */}
              <div className="border-t border-white/10 pt-4 space-y-3">
                <div className="flex gap-2">
                  {[
                    { id: "nutrition", label: "Facts & Specs" },
                    { id: "ingredients", label: "Ingredients / Material" },
                    { id: "usage", label: "How to Use / Care" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveInfoTab(t.id)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        activeInfoTab === t.id
                          ? "bg-white/15 text-white"
                          : "text-white/50 hover:text-white"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {activeInfoTab === "nutrition" && (
                  <div className="grid grid-cols-2 gap-2">
                    {(product.nutrition_facts || []).map((row, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-between text-xs"
                      >
                        <span className="text-white/60">{row.label}</span>
                        <span className="font-bold text-white">{row.value}</span>
                      </div>
                    ))}
                    {(!product.nutrition_facts || product.nutrition_facts.length === 0) && (
                      <p className="text-xs text-white/40 col-span-2">Standard MuscleGreed specification.</p>
                    )}
                  </div>
                )}

                {activeInfoTab === "ingredients" && (
                  <p className="text-xs text-white/70 leading-relaxed">
                    {product.ingredients || "Details printed on product packaging."}
                  </p>
                )}

                {activeInfoTab === "usage" && (
                  <p className="text-xs text-white/70 leading-relaxed">
                    {product.usage_instructions || "Follow label directions."}
                  </p>
                )}
              </div>

              {(activeVariant?.sku || product.sku) && (
                <div className="text-[10px] font-mono text-white/35">
                  SKU: {activeVariant?.sku || product.sku}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
