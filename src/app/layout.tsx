import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CivicPulse — Societal Challenges, Collaborative Solutions",
  description: "A platform where universities and industry publish real societal challenges, and student teams collaborate to solve them.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-slate-500">
            <p>CivicPulse — Building bridges between academia, industry, and society.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}