"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatINR, fetchShopBootstrap, fetchShopProducts } from "@/lib/shopApi";
import ProductDetailModal from "./ProductDetailModal";
import OrderTrackerModal from "./OrderTrackerModal";
import {
  Search,
  ShoppingBag,
  Zap,
  Ticket,
  Sparkles,
  Copy,
  Check,
  Package,
  Layers,
  ShieldCheck,
  Truck,
  Store,
  RotateCcw,
  Eye,
  PackageSearch,
} from "lucide-react";

export default function ShopClient({ initialProducts = [], initialBootstrap = null }) {
  const { addToCart, buyNow, applyCoupon, couponCode, setShopMeta, shopMeta, showToast } = useCart();

  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialBootstrap?.categories || []);
  const [coupons, setCoupons] = useState(initialBootstrap?.coupons || []);
  const [offers, setOffers] = useState(initialBootstrap?.offers || []);

  // Sync SSR bootstrap metadata into CartContext & refresh live catalog client-side
  useEffect(() => {
    if (initialBootstrap) {
      setShopMeta((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...(initialBootstrap.settings || {}) },
        coupons: initialBootstrap.coupons || prev.coupons,
        offers: initialBootstrap.offers || prev.offers,
      }));
    }
    let cancelled = false;
    Promise.all([fetchShopBootstrap(), fetchShopProducts()])
      .then(([bootJson, prodJson]) => {
        if (cancelled) return;
        if (bootJson?.success && bootJson.data) {
          setCategories(bootJson.data.categories || []);
          setCoupons(bootJson.data.coupons || []);
          setOffers(bootJson.data.offers || []);
          setShopMeta((prev) => ({
            ...prev,
            settings: { ...prev.settings, ...(bootJson.data.settings || {}) },
            coupons: bootJson.data.coupons || prev.coupons,
            offers: bootJson.data.offers || prev.offers,
          }));
        }
        if (prodJson?.success && Array.isArray(prodJson.data)) {
          setProducts(prodJson.data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [initialBootstrap, setShopMeta]);

  // Filters
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("featured");

  // Modals
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState("");

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category_slug === activeCategory);
    }
    if (typeFilter !== "all") {
      list = list.filter((p) => p.product_type === typeFilter);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.in_stock);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.short_description || "").toLowerCase().includes(q) ||
          (p.category_name || "").toLowerCase().includes(q) ||
          (p.brand || "").toLowerCase().includes(q) ||
          (p.tags || []).some((t) => String(t).toLowerCase().includes(q))
      );
    }
    switch (sortBy) {
      case "price_asc":
        list.sort((a, b) => a.min_price - b.min_price);
        break;
      case "price_desc":
        list.sort((a, b) => b.min_price - a.min_price);
        break;
      case "discount":
        list.sort((a, b) => b.discount_percent - a.discount_percent);
        break;
      case "newest":
        list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      default:
        list.sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0) || (a.sort_order || 0) - (b.sort_order || 0));
        break;
    }
    return list;
  }, [products, activeCategory, typeFilter, inStockOnly, searchQuery, sortBy]);

  const handleCopyCoupon = (code) => {
    try {
      navigator.clipboard.writeText(code);
    } catch {}
    setCopiedCode(code);
    showToast(`Copied coupon code ${code}`);
    setTimeout(() => setCopiedCode(""), 1800);
  };

  const resetFilters = () => {
    setActiveCategory("all");
    setSearchQuery("");
    setTypeFilter("all");
    setInStockOnly(false);
    setSortBy("featured");
  };

  const announcement = shopMeta.settings?.announcement_text || initialBootstrap?.settings?.announcement_text;

  return (
    <div className="space-y-10 sm:space-y-12 tracking-normal">
      {/* Hero */}
      <div className="relative pt-28 sm:pt-32 md:pt-36 text-center flex flex-col items-center">
        {announcement && (
          <div className="mb-5 px-4 py-1.5 rounded-full bg-[var(--brand-primary,#FF1018)]/15 border border-[var(--brand-primary,#FF1018)]/35 text-white text-[11px] font-bold tracking-wide max-w-2xl">
            {announcement}
          </div>
        )}

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[var(--brand-primary,#FF1018)] text-[10px] sm:text-xs font-black uppercase tracking-widest mb-4">
          <span className="w-2 h-2 rounded-full bg-[var(--brand-primary,#FF1018)] animate-pulse" />
          <span>MUSCLEGREED OFFICIAL STORE</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-[-0.05em] leading-[0.95] max-w-[920px] mb-4 text-white">
          FUEL THE <span className="stroke-red-outline">GRIND</span>.
          <br />
          GEAR UP &amp; <span className="text-[var(--brand-primary,#FF1018)]">DOMINATE</span>.
        </h1>

        <p className="text-xs sm:text-sm md:text-base text-white/70 max-w-[640px] mb-6 leading-relaxed px-2">
          Lab-tested supplements, heavyweight pump covers, and competition lifting gear. Pick your variant, apply coupon codes, and check out in seconds—with free gym desk pickup or fast home delivery.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setTrackerOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <PackageSearch className="w-4 h-4 text-[var(--brand-primary,#FF1018)]" />
            <span>Track Shop Order</span>
          </button>
          <div className="inline-flex items-center gap-4 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-[11px] font-semibold text-white/70">
            <span className="inline-flex items-center gap-1.5"><Store className="w-3.5 h-3.5 text-emerald-400" /> Free 1-Hr Pickup</span>
            <span className="inline-flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 text-sky-400" /> Free Delivery ₹{shopMeta.settings?.free_shipping_threshold || 1999}+</span>
            <span className="hidden sm:inline-flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> 100% Authentic</span>
          </div>
        </div>
      </div>

      {/* Offers & Coupon Codes Strip */}
      {(offers.length > 0 || coupons.length > 0) && (
        <section aria-label="Active offers and coupons" className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/80">
            <Sparkles className="w-4 h-4 text-[var(--brand-primary,#FF1018)]" />
            <span>Live Offers &amp; Coupon Codes</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {offers.map((ofr) => (
              <div
                key={`ofr-${ofr.id}`}
                className="p-4 rounded-2xl bg-gradient-to-br from-[#14141d] to-[#0b0b10] border border-white/10 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase text-white"
                    style={{ backgroundColor: ofr.highlight_color || "#FF1018" }}
                  >
                    {ofr.badge_text}
                  </span>
                  <Sparkles className="w-4 h-4 text-white/30" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-white">{ofr.title}</h2>
                  <p className="text-[11px] text-white/60 mt-1 leading-relaxed">{ofr.subtitle}</p>
                </div>
              </div>
            ))}

            {coupons.map((cp) => {
              const isApplied = couponCode === cp.code;
              return (
                <div
                  key={`cp-${cp.id}`}
                  className="p-4 rounded-2xl bg-[#111119] border border-dashed border-[var(--brand-primary,#FF1018)]/45 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="inline-flex items-center gap-1.5 font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-[var(--brand-primary,#FF1018)]/15 text-white">
                        <Ticket className="w-3.5 h-3.5 text-[var(--brand-primary,#FF1018)]" />
                        {cp.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCoupon(cp.code)}
                        aria-label={`Copy coupon ${cp.code}`}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/70 hover:text-white cursor-pointer"
                      >
                        {copiedCode === cp.code ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <h2 className="text-sm font-bold text-white">{cp.title}</h2>
                    <p className="text-[11px] text-white/55 mt-0.5">{cp.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => applyCoupon(cp.code)}
                    className={`w-full py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider cursor-pointer transition-colors ${
                      isApplied
                        ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                        : "bg-white text-black hover:bg-zinc-200"
                    }`}
                  >
                    {isApplied ? "Applied in Cart" : "Apply to Cart"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <search className="space-y-4">
        <div className="p-4 rounded-2xl bg-[#0e0e15] border border-white/10 space-y-4">
          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap cursor-pointer transition-all shrink-0 ${
                activeCategory === "all"
                  ? "bg-[var(--brand-primary,#FF1018)] text-white shadow-brand-glow"
                  : "bg-white/5 text-white/70 hover:text-white hover:bg-white/10 border border-white/10"
              }`}
            >
              All Products ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-all shrink-0 ${
                  activeCategory === cat.slug
                    ? "bg-[var(--brand-primary,#FF1018)] text-white shadow-brand-glow"
                    : "bg-white/5 text-white/70 hover:text-white hover:bg-white/10 border border-white/10"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search + Filters Row */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search whey, creatine, pump cover, straps..."
                aria-label="Search shop products"
                className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[var(--brand-primary,#FF1018)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by product type"
                className="min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 text-xs font-semibold text-white"
              >
                <option value="all">All Types</option>
                <option value="variable">Variable (Options)</option>
                <option value="simple">Simple Products</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 text-xs font-semibold text-white"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="discount">Biggest Discount</option>
                <option value="newest">Newest Drops</option>
              </select>

              <label className="min-h-[42px] px-3 rounded-xl bg-black/50 border border-white/15 text-xs font-semibold text-white/80 flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[var(--brand-primary,#FF1018)]"
                />
                <span>In Stock</span>
              </label>

              {(activeCategory !== "all" || searchQuery || typeFilter !== "all" || inStockOnly) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[42px] px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white/70 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </search>

      {/* Product Grid */}
      <section aria-label="Product catalog">
        {filteredProducts.length === 0 ? (
          <div className="p-16 rounded-2xl bg-[#0e0e15] border border-white/10 text-center space-y-3">
            <Package className="w-10 h-10 text-white/25 mx-auto" />
            <h2 className="text-lg font-bold text-white">No matching products found</h2>
            <p className="text-xs text-white/55">Try clearing your search or switching category filters.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-xl bg-[var(--brand-primary,#FF1018)] text-white text-xs font-black uppercase cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetail={() => setSelectedProduct(product)}
                onAddToCart={addToCart}
                onBuyNow={buyNow}
              />
            ))}
          </div>
        )}
      </section>

      {/* Trust Footer Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/10">
        {[
          { icon: ShieldCheck, title: "Lab-Tested Authenticity", desc: "Every tub & batch verified with sealed authenticity codes." },
          { icon: Store, title: "Free 1-Hour Gym Pickup", desc: "Order online & grab your stack from the front desk before your workout." },
          { icon: Truck, title: "Fast Tracked Delivery", desc: `Flat ₹${shopMeta.settings?.shipping_fee ?? 99} shipping, FREE above ₹${shopMeta.settings?.free_shipping_threshold ?? 1999}.` },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="p-5 rounded-2xl bg-[#0d0d14] border border-white/10 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary,#FF1018)]/15 flex items-center justify-center text-[var(--brand-primary,#FF1018)] shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-white/55 mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Modals */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
      />
      <OrderTrackerModal isOpen={trackerOpen} onClose={() => setTrackerOpen(false)} />
    </div>
  );
}

function ProductCard({ product, onOpenDetail, onAddToCart, onBuyNow }) {
  const isVariable = product.product_type === "variable";

  const [selectedOptions, setSelectedOptions] = useState(() => {
    if (!isVariable || !product.variants?.length) return {};
    const def = product.variants.find((v) => v.is_default) || product.variants[0];
    return { ...(def.option_values || {}) };
  });

  const activeVariant = useMemo(() => {
    if (!isVariable) return null;
    const attrs = product.attributes || [];
    return (
      (product.variants || []).find((v) =>
        attrs.every((a) => (v.option_values || {})[a.name] === selectedOptions[a.name])
      ) || product.variants?.find((v) => v.is_default) || product.variants?.[0] || null
    );
  }, [isVariable, product, selectedOptions]);

  const price = isVariable
    ? activeVariant?.effective_price ?? product.min_price
    : product.effective_price;
  const comparePrice = isVariable
    ? activeVariant?.sale_price && activeVariant.sale_price < activeVariant.price
      ? activeVariant.price
      : null
    : product.compare_price;
  const discountPct =
    comparePrice && comparePrice > price
      ? Math.round(((comparePrice - price) / comparePrice) * 100)
      : 0;
  const inStock = product.track_inventory
    ? isVariable
      ? (activeVariant?.stock_quantity || 0) > 0
      : (product.stock_quantity || 0) > 0
    : true;

  // Show first attribute directly on card for quick switching!
  const primaryAttr = isVariable ? (product.attributes || [])[0] : null;

  return (
    <article className="group rounded-2xl bg-[#0e0e16] border border-white/10 hover:border-[var(--brand-primary,#FF1018)]/60 overflow-hidden flex flex-col transition-all duration-300 shadow-lg hover:shadow-[0_12px_40px_rgba(255,16,24,0.12)]">
      {/* Image */}
      <button
        type="button"
        onClick={onOpenDetail}
        className="relative aspect-[4/3] w-full bg-black/50 overflow-hidden text-left cursor-pointer"
      >
        <img
          src={activeVariant?.image_url || product.featured_image || "https://placehold.co/600x450/111118/ff1018?text=MUSCLEGREED"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="px-2 py-0.5 rounded-md bg-[var(--brand-primary,#FF1018)] text-white text-[10px] font-black uppercase tracking-wider">
              {product.badge}
            </span>
          )}
          {discountPct > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-black text-[10px] font-black uppercase">
              -{discountPct}%
            </span>
          )}
        </div>

        <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur border border-white/15 text-[10px] font-bold text-white/90 inline-flex items-center gap-1">
          {isVariable ? <Layers className="w-3 h-3 text-purple-300" /> : <Package className="w-3 h-3 text-sky-300" />}
          {isVariable ? `${product.variants?.length || 0} opts` : "Simple"}
        </span>

        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/75 border border-white/15 text-[10px] font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
          <Eye className="w-3 h-3" /> Quick View
        </span>
      </button>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-white/50">
            <span className="text-[var(--brand-primary,#FF1018)] truncate">{product.category_name || "Gear"}</span>
            {product.dietary_type === "veg" || product.dietary_type === "vegan" ? (
              <span className="inline-flex items-center gap-1 text-emerald-400 shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> {product.dietary_type.toUpperCase()}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onOpenDetail}
            className="text-left block w-full cursor-pointer"
          >
            <h2 className="text-sm sm:text-base font-black text-white leading-snug line-clamp-2 group-hover:text-[var(--brand-primary,#FF1018)] transition-colors">
              {product.name}
            </h2>
          </button>

          <p className="text-[11px] text-white/55 line-clamp-2 leading-relaxed">
            {product.short_description}
          </p>
        </div>

        {/* Inline quick variant selector for Variable Products */}
        {primaryAttr && (
          <div className="space-y-1.5 pt-1">
            <div className="text-[10px] font-semibold text-white/50 uppercase">
              {primaryAttr.name}: <span className="text-white/90">{selectedOptions[primaryAttr.name]}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(primaryAttr.values || []).slice(0, 4).map((val) => {
                const active = selectedOptions[primaryAttr.name] === val;
                const isColor = primaryAttr.type === "color";
                const hex = primaryAttr.swatches?.[val] || "#222";
                return isColor ? (
                  <button
                    key={val}
                    type="button"
                    title={val}
                    aria-label={`Select ${primaryAttr.name} ${val}`}
                    onClick={() => setSelectedOptions((prev) => ({ ...prev, [primaryAttr.name]: val }))}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                      active ? "border-[var(--brand-primary,#FF1018)] scale-110" : "border-white/25 hover:border-white/60"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ) : (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSelectedOptions((prev) => ({ ...prev, [primaryAttr.name]: val }))}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer transition-colors ${
                      active
                        ? "bg-white text-black border-white"
                        : "bg-white/5 text-white/75 border-white/15 hover:border-white/40"
                    }`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Price & Buttons */}
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-black text-white">{formatINR(price)}</span>
              {comparePrice && (
                <span className="text-xs text-white/40 line-through">{formatINR(comparePrice)}</span>
              )}
            </div>
            {!inStock && (
              <span className="text-[10px] font-bold text-red-400 uppercase">Out of stock</span>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={() => onAddToCart(product, activeVariant, 1, true)}
              className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white hover:text-black border border-white/15 text-white text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-35"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
            <button
              type="button"
              disabled={!inStock}
              onClick={() => onBuyNow(product, activeVariant, 1)}
              className="flex-1 py-2.5 rounded-xl bg-[var(--brand-primary,#FF1018)] hover:brightness-110 text-white text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-35"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Quick Buy</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
