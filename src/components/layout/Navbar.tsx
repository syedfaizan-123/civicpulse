import Link from "next/link";
import { getSession } from "@/lib/session";
import { BookOpen, BarChart2, Lightbulb, Users, Menu, User } from "lucide-react";
import SignOutButton from "./SignOutButton";

export default async function Navbar() {
  const session = await getSession();
  const navItems = [
    { href: "/challenges", label: "Challenges", icon: Lightbulb },
    { href: "/dashboard", label: "Dashboard", icon: BarChart2 },
    { href: "/impact", label: "Impact", icon: Users },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2" aria-label="CivicPulse home">
              <div className="h-8 w-8 rounded-lg bg-amber-600 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <span className="font-semibold text-slate-900 text-lg">CivicPulse</span>
            </Link>

            <div className="hidden md:flex md:gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {session && session.role !== "STUDENT" && (
              <Link
                href="/challenges/new"
                className="hidden sm:inline-flex px-3 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium hover:bg-amber-700"
              >
                Post Challenge
              </Link>
            )}

            {session ? (
              <details className="relative">
                <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                  <User className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline max-w-[10rem] truncate">{session.name.split(" ")[0]}</span>
                </summary>
                <div className="absolute right-0 mt-2 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-sm font-medium text-slate-900 truncate">{session.name}</p>
                    <p className="text-xs text-slate-500 truncate">{session.orgName || session.email}</p>
                  </div>
                  <Link href="/dashboard" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Dashboard</Link>
                  <SignOutButton />
                </div>
              </details>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-slate-900">Sign in</Link>
                <Link href="/signup" className="px-3 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium hover:bg-amber-700">Sign up</Link>
              </div>
            )}

            <details className="md:hidden relative">
              <summary className="list-none [&::-webkit-details-marker]:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer">
                <Menu className="h-6 w-6" aria-label="Open menu" />
              </summary>
              <div className="absolute right-0 mt-2 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                {navItems.map((item) => (
                  <Link key={item.href} href={item.href} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                    <item.icon className="h-4 w-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                ))}
                {session && session.role !== "STUDENT" && (
                  <Link href="/challenges/new" className="block px-4 py-2 text-sm font-medium text-amber-700 hover:bg-slate-50">
                    Post Challenge
                  </Link>
                )}
              </div>
            </details>
          </div>
        </div>
      </nav>
    </header>
  );
}