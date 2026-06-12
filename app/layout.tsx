import type { Metadata } from "next";
import { Inter, Syne, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { Analytics } from "@vercel/analytics/react";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Minecraft Modding Hub — Architecture & Workflow",
  description: "An interactive, educational portal detailing JVM architecture, obfuscation mappings, bytecode transformation, mod loaders comparison, and developer guides.",
  openGraph: {
    title: "Minecraft Modding Hub — Architecture & Workflow",
    description: "An interactive, educational portal detailing JVM architecture, obfuscation mappings, bytecode transformation, mod loaders comparison, and developer guides.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${syne.variable} ${jetbrainsMono.variable} dark scroll-smooth h-full`}>
      <body className="min-h-full flex flex-col font-sans antialiased bg-[#07080b] text-[#e5e2e1] grid-bg">
        <Header />
        <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-6 md:py-8 flex flex-col">
          {children}
        </main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
