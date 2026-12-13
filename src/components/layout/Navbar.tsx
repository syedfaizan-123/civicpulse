"use client";

import Link from "next/link";
import { useTheme } from "@/lib/theme";
import { BookOpen, BarChart2, Lightbulb, Users, Menu, User, Sun, Moon } from "lucide-react";
import SignOutButton from "./SignOutButton";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { href: "/challenges", label: "Challenges", icon: Lightbulb },
    { href: "/dashboard", label: "Dashboard", icon: BarChart2 },
    { href: "/impact", label: "Impact", icon: Users },
  ];

  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2" aria-label="CivicPulse home">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
              </div>
              <span className="font-semibold text-foreground text-lg">CivicPulse</span>
            </Link>

            <div className="hidden md:flex md:gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            >
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
