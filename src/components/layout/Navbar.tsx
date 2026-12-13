"use client";

import Link from "next/link";
import { useTheme } from "@/lib/theme";
import { LayoutDashboard, Lightbulb, Users, Menu, Sun, Moon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { StyledLink } from "@/components/ui/StyledLink";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems = [
    { href: "/challenges", label: "Challenges", icon: Lightbulb },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/impact", label: "Impact", icon: Users },
  ];

  return (
    <header className="sticky top-0 z-50 bg-surface-primary/90 backdrop-blur-md border-b border-border-light">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex h-18 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3" aria-label="CivicConnect home">
            <div className="relative">
              <div className="h-10 w-10 rounded-xl bg-text-primary flex items-center justify-center">
                <svg className="h-6 w-6 text-surface-elevated" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              {/* Geometric accent */}
              <div className="absolute -top-1 -right-1 h-3 w-3 border-t-2 border-r-2 border-border-medium" />
            </div>
            <span className="font-heading font-semibold text-xl text-text-primary tracking-tight hidden sm:block">CivicConnect</span>
            <span className="font-heading font-semibold text-xl text-text-primary tracking-tight sm:hidden">CC</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:gap-6">
            <div className="flex items-center gap-1 bg-bg-muted rounded-xl px-2 py-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-all duration-200"
                >
                  <item.icon className="h-4.5 w-4.5" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="relative p-2.5 rounded-xl text-text-muted hover:text-text-primary hover:bg-bg-muted transition-all duration-200"
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            >
              {theme === "light" ? (
                <Moon className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Sun className="h-5 w-5" aria-hidden="true" />
              )}
              <span className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-border-medium" />
            </button>

            {/* Auth Links - Desktop */}
            <div className="hidden lg:flex lg:items-center lg:gap-2">
              <Link href="/login" className="px-5 py-2.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-muted rounded-lg transition-all duration-200">
                Sign In
              </Link>
              <StyledLink href="/signup" variant="primary" size="sm" className="gap-2">
                Get Started
              </StyledLink>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2.5 rounded-xl text-text-muted hover:text-text-primary hover:bg-bg-muted transition-all duration-200"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-6 border-t border-border-light animate-slide-down">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-text-secondary hover:text-text-primary hover:bg-bg-muted transition-all duration-200"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
              <div className="flex flex-col gap-2 pt-4 border-t border-border-light">
                <Link href="/login" className="px-4 py-3 rounded-xl text-base font-medium text-text-secondary hover:text-text-primary hover:bg-bg-muted transition-all duration-200 text-center">
                  Sign In
                </Link>
                <StyledLink href="/signup" variant="primary" className="gap-2" onClick={() => setMobileMenuOpen(false)}>
                  Get Started
                </StyledLink>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}