import type { Metadata, Viewport } from "next";
import { DM_Sans, Inter, Manrope } from "next/font/google";

import { CartProvider } from "@/components/cart/cart-provider";

import "./globals.css";

const inter = Inter({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope-alt",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Farmacia San Melvin | Tu farmacia en línea",
    template: "%s | Farmacia San Melvin",
  },
  description:
    "Medicamentos, vitaminas y dermocosmética con asesoría farmacéutica en línea y envío directo a tu domicilio.",
  keywords: [
    "farmacia en línea",
    "medicamentos",
    "vitaminas",
    "dermocosmética",
    "salud",
    "San Melvin",
  ],
  authors: [{ name: "Farmacia San Melvin" }],
  openGraph: {
    title: "Farmacia San Melvin",
    description:
      "Tu bienestar, en buenas manos. Productos de farmacia con entrega a domicilio.",
    locale: "es_SV",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${dmSans.variable} ${manrope.variable} h-full`}
    >
      <body className="min-h-full bg-white text-ink antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
