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

export default async function ShopPage() {
  const { bootstrap, products } = await loadInitialShop();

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
        <ShopClient initialProducts={products} initialBootstrap={bootstrap} />
      </div>

      <Footer />
    </main>
  );
}
