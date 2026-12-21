import { Montserrat } from "next/font/google";
import "./globals.css";
import { MemberAuthProvider } from "@/context/MemberAuthContext";
import { BrandingProvider } from "@/context/BrandingContext";
import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/shop/CartDrawer";
import QuickCheckoutModal from "@/components/shop/QuickCheckoutModal";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata = {
  title: "MUSCLEGREED — Reach Your Fitness Goals",
  description: "Redefine your life with the best guidance & true spirit gain. Premium fitness training and courses.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#050508] text-white overflow-x-clip">
        <BrandingProvider>
          <MemberAuthProvider>
            <CartProvider>
              {children}
              <CartDrawer />
              <QuickCheckoutModal />
            </CartProvider>
          </MemberAuthProvider>
        </BrandingProvider>
      </body>
    </html>
  );
}
