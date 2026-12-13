import type { Metadata } from "next";
import { Cormorant, Montserrat } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { ThemeProvider } from "@/lib/theme";

const cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CivicConnect — Collaborate. Innovate. Transform.",
  description: "Turning societal challenges into collective solutions. Connect communities, universities and industries to discover problems, share expertise and build solutions that create measurable impact.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${montserrat.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background font-body text-text-primary">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-border-light bg-surface-primary/50">
            <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-text-muted">
              <p>CivicConnect — Collaborate. Innovate. Transform.</p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}