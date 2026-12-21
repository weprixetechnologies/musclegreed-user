import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ShopClient from "@/components/shop/ShopClient";
import { getShopApiBase } from "@/lib/shopApi";

export const metadata = {
  title: "Gym Shop — Supplements, Apparel & Gear | MUSCLEGREED",
  description:
    "Shop lab-tested supplements, oversized pump covers, and competition lifting gear. Enjoy coupon codes, automatic bundle offers, quick checkout, and free gym pickup.",
};

async function loadInitialShop() {
  const apiBase = getShopApiBase();
  try {
    const [bootRes, prodRes] = await Promise.all([
      fetch(`${apiBase}/shop/bootstrap`, { next: { revalidate: 30 } }),
      fetch(`${apiBase}/shop/products`, { next: { revalidate: 30 } }),
    ]);

    const bootstrap = bootRes.ok ? (await bootRes.json())?.data || null : null;
    const products = prodRes.ok ? (await prodRes.json())?.data || [] : [];
    return { bootstrap, products };
  } catch (err) {
    console.warn("Shop backend unreachable during SSR:", err.message);
    return { bootstrap: null, products: [] };
  }
}

async function ShopContent() {
  const { bootstrap, products } = await loadInitialShop();
  return <ShopClient initialProducts={products} initialBootstrap={bootstrap} />;
}

function ShopFallback() {
  return (
    <div className="pt-32 sm:pt-36 pb-16 space-y-8 animate-pulse">
      <div className="flex flex-col items-center gap-4">
        <div className="h-6 w-48 rounded-full bg-white/10" />
        <div className="h-12 w-full max-w-xl rounded-xl bg-white/10" />
        <div className="h-4 w-full max-w-md rounded bg-white/5" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-[#0e0e16] border border-white/10 overflow-hidden">
            <div className="aspect-[4/3] bg-white/5" />
            <div className="p-4 space-y-3">
              <div className="h-4 w-3/4 rounded bg-white/10" />
              <div className="h-3 w-full rounded bg-white/5" />
              <div className="h-9 w-full rounded-xl bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-white overflow-x-clip">
      <Header isFixed={true} />

      {/* Atmospheric Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] left-[8%] w-[650px] h-[650px] bg-radial from-[var(--brand-primary,#FF1018)]/15 via-transparent to-transparent blur-[120px]" />
        <div className="absolute top-[45%] -right-[10%] w-[600px] h-[600px] bg-radial from-[var(--brand-primary,#FF1018)]/10 via-transparent to-transparent blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 md:px-8 pb-20 sm:pb-24">
        <Suspense fallback={<ShopFallback />}>
          <ShopContent />
        </Suspense>
      </div>

      <Footer />
    </main>
  );
}
