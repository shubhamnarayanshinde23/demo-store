import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ShoppingBagLoader from '@/components/ShoppingBagLoader';


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Baxi's Vastrawali — Belagavi Boutique",
  description:
    "Curated ethnic wear, festive luxury, and everyday apparel in Belagavi. Order online via WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="antialiased bg-stone-50 text-stone-900">
        <ShoppingBagLoader />
        {children}
      </body>
    </html>
  );
}
