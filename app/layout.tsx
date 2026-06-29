import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SessionProvider from "@/components/layout/SessionProvider";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ZeroBite — Smart Surplus Food Redistribution",
    template: "%s — ZeroBite",
  },
  description:
    "ZeroBite connects food donors with verified NGOs in real-time to eliminate hunger and reduce food waste. Join the movement.",
  keywords: ["food donation", "food waste", "NGO", "hunger", "surplus food", "food redistribution"],
  authors: [{ name: "Aniket Pranjan" }],
  creator: "Aniket Pranjan",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://zerobite.vercel.app"),
  openGraph: {
    title: "ZeroBite — Smart Surplus Food Redistribution",
    description:
      "Connect surplus food with communities who need it most. Built for HH305 Hackathon.",
    type: "website",
    url: "/",
    siteName: "ZeroBite",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZeroBite — Smart Surplus Food Redistribution",
    description: "Connect surplus food with communities who need it most.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        <SessionProvider>
          <ToastProvider>{children}</ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
