import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { ThemeProvider } from "@/lib/theme";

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
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-border bg-card/50 backdrop-blur-sm">
            <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-muted-foreground">
              <p>CivicPulse — Building bridges between academia, industry, and society.</p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
