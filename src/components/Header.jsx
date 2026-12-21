"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemberAuth } from "@/context/MemberAuthContext";
import { useBranding } from "@/context/BrandingContext";
import { useCart } from "@/context/CartContext";
import MemberLoginModal from "@/components/auth/MemberLoginModal";
import { User, LogOut, ShoppingBag } from "lucide-react";

const NAV_ITEMS = [
  { name: "HOME", href: "/" },
  { name: "SHOP", href: "/shop" },
  { name: "SERVICES", href: "/services" },
  { name: "SUBSCRIPTIONS", href: "/subscriptions" },
  { name: "ABOUT US", href: "/about" },
  { name: "CONTACT", href: "/contact" },
];

export default function Header({ isFixed = false, onLoginClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const { member, isLoggedIn, logoutMember } = useMemberAuth();
  const { branding } = useBranding();
  const { totalItems, setIsDrawerOpen } = useCart();
  const pathname = usePathname() || "/";

  const handleOpenLogin = () => {
    if (onLoginClick) {
      onLoginClick();
    } else {
      setLoginModalOpen(true);
    }
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`${
          isFixed ? "fixed" : "absolute"
        } top-[12px] md:top-[14px] left-1/2 -translate-x-1/2 w-[92%] sm:w-[88%] md:w-[86%] max-w-[1240px] h-[48px] md:h-[50px] bg-white rounded-[7px] z-50 px-4 md:px-5 flex items-center justify-between shadow-lg select-none`}
      >
      {/* Brand Logo */}
      <motion.div
        initial={{ opacity: 0, x: -15 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center"
      >
        <Link
          href="/"
          className="flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          {branding?.logoUrl ? (
            <img
              src={branding.logoUrl}
              alt={branding.logoText || "MuscleGreed"}
              className="h-7 sm:h-8 md:h-9 w-auto max-w-[170px] object-contain"
            />
          ) : (
            <span className="text-black font-extrabold text-[17px] sm:text-[19px] md:text-[20px] tracking-[-0.06em]">
              {branding?.logoText || "MUSCLE"}
              <span className="font-black text-brand-primary">
                {branding?.logoHighlight || "GREED"}
              </span>
            </span>
          )}
        </Link>
      </motion.div>

      {/* Desktop Navigation */}
      <div className="hidden md:flex items-center gap-6 lg:gap-8">
        <nav className="flex items-center gap-5 lg:gap-7">
          {NAV_ITEMS.map((link, idx) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(link.href);

            return (
              <motion.div
                key={link.name}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.25 + idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  href={link.href}
                  className={`text-[10px] lg:text-[11px] font-bold tracking-[-0.06em] transition-colors duration-200 uppercase relative ${
                    isActive
                      ? "text-brand-primary font-black"
                      : "text-[#181818] hover:text-brand-primary"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-brand-primary rounded-full" />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Cart Button */}
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label={`Open shopping cart (${totalItems} items)`}
          className="relative p-1.5 rounded-[5px] bg-zinc-100 hover:bg-zinc-200 text-black transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          {totalItems > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand-primary text-white text-[9px] font-black flex items-center justify-center leading-none">
              {totalItems > 99 ? "99+" : totalItems}
            </span>
          )}
        </button>

        {/* Login or User Dashboard Button */}
        {isLoggedIn ? (
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="bg-[#0c0c10] text-white hover:bg-[#1a1a24] text-[10px] font-bold tracking-[-0.04em] uppercase px-3 py-1.5 rounded-[4px] h-[28px] flex items-center gap-1.5 transition-all shadow border border-black/10"
            >
              <User className="w-3 h-3 text-brand-primary" />
              <span>DASHBOARD</span>
            </Link>
            <button
              onClick={logoutMember}
              title="Log Out"
              className="text-zinc-600 hover:text-black p-1 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <motion.button
            onClick={handleOpenLogin}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ scale: 1.05, backgroundColor: "#1f1f1f" }}
            whileTap={{ scale: 0.96 }}
            className="bg-black text-white text-[10px] font-bold tracking-[-0.06em] uppercase px-3 py-1.5 rounded-[4px] min-w-[76px] h-[28px] flex items-center justify-center transition-shadow cursor-pointer"
          >
            LOGIN NOW
          </motion.button>
        )}
      </div>

      {/* Mobile Cart + Menu Hamburger */}
      <div className="flex md:hidden items-center gap-1.5">
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label={`Open shopping cart (${totalItems} items)`}
          className="relative p-1.5 rounded-[5px] bg-zinc-100 text-black cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-brand-primary text-white text-[9px] font-black flex items-center justify-center leading-none">
              {totalItems}
            </span>
          )}
        </button>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Navigation Menu"
          className="text-black p-1.5 focus:outline-none cursor-pointer"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {mobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute top-[54px] left-0 right-0 bg-white rounded-[8px] p-4 shadow-xl flex flex-col gap-3 md:hidden z-50 border border-gray-100"
          >
            {NAV_ITEMS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href || pathname.startsWith(link.href);

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-[12px] font-bold uppercase tracking-[-0.06em] py-1 ${
                    isActive ? "text-brand-primary" : "text-black hover:text-brand-primary"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            {isLoggedIn ? (
              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="bg-black text-white text-[11px] font-bold uppercase py-2 px-3 rounded-[4px] flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-brand-primary" />
                  <span>MY DASHBOARD</span>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logoutMember();
                  }}
                  className="text-xs text-red-600 font-bold uppercase p-2"
                >
                  LOGOUT
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleOpenLogin();
                }}
                className="bg-black text-white text-[11px] font-bold uppercase py-2 rounded-[4px] mt-1 cursor-pointer"
              >
                LOGIN NOW
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>

    <MemberLoginModal
      isOpen={loginModalOpen}
      onClose={() => setLoginModalOpen(false)}
    />
  </>
);
}
