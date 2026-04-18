import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CouponMarket - Buy & Sell Discount Coupons",
  description: "A demo marketplace for buying and selling discount coupons from Paytm, Google Pay, Amazon, and more. Save money on groceries, electronics, food, and travel.",
  keywords: ["coupons", "discounts", "Paytm", "Google Pay", "Amazon", "PhonePe", "marketplace", "save money"],
  authors: [{ name: "CouponMarket Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "CouponMarket - Buy & Sell Discount Coupons",
    description: "A demo marketplace for buying and selling discount coupons",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
