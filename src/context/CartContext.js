"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { requestCartQuote, fetchShopBootstrap } from "@/lib/shopApi";
import { useMemberAuth } from "@/context/MemberAuthContext";

const CartContext = createContext(null);

const CART_KEY = "mg_shop_cart_v1";
const COUPON_KEY = "mg_shop_coupon_v1";

function buildItemKey(productId, variantId) {
  return `${productId}:${variantId || 0}`;
}

export function CartProvider({ children }) {
  const { member, token } = useMemberAuth();
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState("pickup");
  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  // Overlays
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickBuyItem, setQuickBuyItem] = useState(null); // optional single-item quick buy override

  // Shop metadata for drawer coupons/settings/upsells
  const [shopMeta, setShopMeta] = useState({
    settings: {
      shipping_fee: 99,
      free_shipping_threshold: 1999,
      tax_percent: 0,
      enable_cod: true,
      enable_pickup: true,
      enable_upi: true,
      pickup_address: "MuscleGreed Main Facility — Front Desk",
      pickup_hours: "Mon–Sat 6AM–10PM",
    },
    coupons: [],
    offers: [],
  });

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = "success") => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // Load persisted cart & bootstrap
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) setItems(JSON.parse(saved));
      const savedCoupon = localStorage.getItem(COUPON_KEY);
      if (savedCoupon) setCouponCode(savedCoupon);
    } catch {}
    setHydrated(true);

    fetchShopBootstrap()
      .then((json) => {
        if (json?.success && json.data) {
          setShopMeta((prev) => ({
            ...prev,
            settings: { ...prev.settings, ...(json.data.settings || {}) },
            coupons: json.data.coupons || [],
            offers: json.data.offers || [],
          }));
        }
      })
      .catch(() => {});
  }, []);

  // Save cart & coupon
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {}
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (couponCode) localStorage.setItem(COUPON_KEY, couponCode);
      else localStorage.removeItem(COUPON_KEY);
    } catch {}
  }, [couponCode, hydrated]);

  // Active items used for quote/checkout (quickBuy overrides cart while modal open)
  const activeCheckoutItems = useMemo(() => {
    return quickBuyItem ? [quickBuyItem] : items;
  }, [quickBuyItem, items]);

  // Fetch authoritative quote from server
  const refreshQuote = useCallback(
    async (overrideCoupon = couponCode, overrideFulfillment = fulfillmentType, overrideItems = null) => {
      const targetItems = overrideItems || activeCheckoutItems;
      if (!targetItems.length) {
        setQuote(null);
        setCouponError("");
        return null;
      }

      setQuoteLoading(true);
      try {
        const res = await requestCartQuote({
          items: targetItems.map((it) => ({
            product_id: it.product_id,
            variant_id: it.variant_id || null,
            quantity: it.quantity,
          })),
          couponCode: overrideCoupon,
          fulfillmentType: overrideFulfillment,
          customerPhone: member?.phone || "",
          token,
        });
        if (res?.success && res.data) {
          setQuote(res.data);
          setCouponError(res.data.coupon_error || "");
          return res.data;
        }
      } catch {
        // Offline fallback estimate
        const subtotal = targetItems.reduce((s, it) => s + Number(it.unit_price || 0) * it.quantity, 0);
        const shipFee =
          overrideFulfillment === "delivery" && subtotal < (shopMeta.settings.free_shipping_threshold || 1999)
            ? Number(shopMeta.settings.shipping_fee || 99)
            : 0;
        const fallback = {
          items: targetItems,
          subtotal,
          coupon: null,
          coupon_discount: 0,
          applied_offer: null,
          offer_discount: 0,
          shipping_fee: shipFee,
          free_shipping_threshold: shopMeta.settings.free_shipping_threshold || 1999,
          amount_for_free_shipping: Math.max(0, (shopMeta.settings.free_shipping_threshold || 1999) - subtotal),
          tax_amount: 0,
          total_discount: 0,
          total_amount: subtotal + shipFee,
          warnings: [],
        };
        setQuote(fallback);
        return fallback;
      } finally {
        setQuoteLoading(false);
      }
      return null;
    },
    [activeCheckoutItems, couponCode, fulfillmentType, member?.phone, token, shopMeta.settings]
  );

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      refreshQuote();
    }, 150);
    return () => clearTimeout(t);
  }, [activeCheckoutItems, couponCode, fulfillmentType, hydrated, member?.phone]);

  const addToCart = useCallback(
    (product, variant = null, qty = 1, openDrawer = true) => {
      if (!product) return;
      const isVar = product.product_type === "variable";
      if (isVar && !variant) {
        showToast("Please select a product option first.", "error");
        return;
      }
      const unitPrice = isVar
        ? Number(variant.effective_price ?? variant.sale_price ?? variant.price)
        : Number(product.effective_price ?? product.sale_price ?? product.price);
      const regularPrice = isVar ? Number(variant.price) : Number(product.price);
      const maxStock = product.track_inventory
        ? isVar
          ? Number(variant.stock_quantity || 0)
          : Number(product.stock_quantity || 0)
        : 99;

      if (product.track_inventory && maxStock <= 0) {
        showToast("This item is currently out of stock.", "error");
        return;
      }

      const key = buildItemKey(product.id, variant?.id);
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const next = [...prev];
          const newQty = Math.min(maxStock, next[idx].quantity + qty);
          next[idx] = { ...next[idx], quantity: newQty, max_stock: maxStock };
          return next;
        }
        return [
          ...prev,
          {
            key,
            product_id: product.id,
            variant_id: variant?.id || null,
            slug: product.slug,
            product_name: product.name,
            product_type: product.product_type,
            variant_label: variant?.label || null,
            sku: variant?.sku || product.sku || "",
            image_url: variant?.image_url || product.featured_image || "",
            unit_price: unitPrice,
            regular_price: regularPrice,
            quantity: Math.min(maxStock, Math.max(1, qty)),
            max_stock: maxStock,
          },
        ];
      });

      showToast(`Added ${product.name}${variant?.label ? ` (${variant.label})` : ""} to cart`);
      if (openDrawer) setIsDrawerOpen(true);
    },
    [showToast]
  );

  const buyNow = useCallback(
    (product, variant = null, qty = 1) => {
      if (!product) return;
      const isVar = product.product_type === "variable";
      if (isVar && !variant) {
        showToast("Please select a product option first.", "error");
        return;
      }
      const unitPrice = isVar
        ? Number(variant.effective_price ?? variant.sale_price ?? variant.price)
        : Number(product.effective_price ?? product.sale_price ?? product.price);
      const regularPrice = isVar ? Number(variant.price) : Number(product.price);
      const maxStock = product.track_inventory
        ? isVar
          ? Number(variant.stock_quantity || 0)
          : Number(product.stock_quantity || 0)
        : 99;

      if (product.track_inventory && maxStock <= 0) {
        showToast("This item is currently out of stock.", "error");
        return;
      }

      setQuickBuyItem({
        key: buildItemKey(product.id, variant?.id),
        product_id: product.id,
        variant_id: variant?.id || null,
        slug: product.slug,
        product_name: product.name,
        product_type: product.product_type,
        variant_label: variant?.label || null,
        sku: variant?.sku || product.sku || "",
        image_url: variant?.image_url || product.featured_image || "",
        unit_price: unitPrice,
        regular_price: regularPrice,
        quantity: Math.min(maxStock, Math.max(1, qty)),
        max_stock: maxStock,
      });
      setIsDrawerOpen(false);
      setIsCheckoutOpen(true);
    },
    [showToast]
  );

  const updateQuantity = useCallback((key, nextQty) => {
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.key !== key) return i;
        const clamped = Math.min(i.max_stock || 99, Math.max(1, nextQty));
        return { ...i, quantity: clamped };
      })
    );
  }, []);

  const removeFromCart = useCallback((key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback((clearCoupon = true) => {
    setItems([]);
    setQuote(null);
    if (clearCoupon) {
      setCouponCode("");
      setCouponError("");
    }
  }, []);

  const applyCoupon = useCallback(
    async (rawCode) => {
      const code = String(rawCode || "").trim().toUpperCase();
      if (!code) {
        setCouponError("Please enter a coupon code.");
        return false;
      }
      setCouponCode(code);
      const q = await refreshQuote(code, fulfillmentType);
      if (q && !q.coupon_error && q.coupon) {
        showToast(`Coupon ${code} applied!`);
        return true;
      }
      return false;
    },
    [refreshQuote, fulfillmentType, showToast]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode("");
    setCouponError("");
    refreshQuote("", fulfillmentType);
  }, [refreshQuote, fulfillmentType]);

  const openCheckoutFromCart = useCallback(() => {
    setQuickBuyItem(null);
    setIsDrawerOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const closeCheckout = useCallback(() => {
    setIsCheckoutOpen(false);
    setQuickBuyItem(null);
  }, []);

  const totalItems = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  const rawSubtotal = useMemo(() => items.reduce((s, i) => s + i.unit_price * i.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        activeCheckoutItems,
        quickBuyItem,
        totalItems,
        rawSubtotal,
        couponCode,
        couponError,
        fulfillmentType,
        setFulfillmentType,
        quote,
        quoteLoading,
        shopMeta,
        setShopMeta,
        isDrawerOpen,
        setIsDrawerOpen,
        isCheckoutOpen,
        openCheckoutFromCart,
        closeCheckout,
        addToCart,
        buyNow,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        refreshQuote,
        toast,
        showToast,
      }}
    >
      {children}
      {/* Subtle toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[120] px-4 py-2.5 rounded-full text-xs font-bold shadow-2xl border backdrop-blur-md transition-all ${
            toast.tone === "error"
              ? "bg-red-950/95 border-red-500/60 text-red-100"
              : "bg-[#111118]/95 border-[var(--brand-primary,#FF1018)]/60 text-white"
          }`}
        >
          {toast.message}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
