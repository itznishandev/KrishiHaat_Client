"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import {
  Menu,
  X,
  Sun,
  Moon,
  LayoutDashboard,
  UserCircle,
  LogOut,
  Sparkles,
  ChevronDown,
  Languages,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { usePreferences } from "../context/PreferencesContext";
import { getDashboardPathForRole } from "../lib/constants";
import { BrandLogo, StatusBadge } from "./ui/Primitives";

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme, lang, toggleLang, t } = usePreferences();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const navItems = [
    { href: "/", label: t.nav.home },
    { href: "/batches", label: t.nav.batches },
    { href: "/ai-assistant", label: t.nav.aiAssistant, isAi: true },
    { href: "/about", label: t.nav.about },
  ];

  const isRouteActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    await logout();
    toast.success("Logged out of KrishiHaat.");
  };

  const dashboardHref = user ? getDashboardPathForRole(user.role) : "/dashboard/user";
  const initials = (user?.name || "K")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-line bg-surface/95 backdrop-blur-md">
      <div className="kh-container flex h-16 items-center justify-between gap-4">
        <BrandLogo href="/" />

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand-50 text-brand-500"
                    : "text-ink-soft hover:bg-subtle hover:text-ink"
                }`}
              >
                {item.isAi && (
                  <Sparkles className="h-3.5 w-3.5 text-brand-500" strokeWidth={1.75} />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Language Switcher (Optional Requirement: Bangla / English toggle) */}
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 text-xs font-medium text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
            title="Switch between English and Bangla"
            aria-label="Toggle language"
          >
            <Languages className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{lang === "en" ? "বাং" : "EN"}</span>
          </button>

          {/* Theme Toggle (Optional Requirement: Dark / Light mode) */}
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
            aria-label="Toggle dark and light theme"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          {/* Auth Controls */}
          {loading ? (
            <div className="h-9 w-24 animate-pulse rounded-xl bg-subtle" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl border border-line bg-surface p-1 pr-2.5 hover:bg-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-xs font-semibold text-white dark:text-[#09120B]">
                    {initials}
                  </span>
                )}
                <span className="hidden sm:inline max-w-[110px] truncate text-xs font-medium text-ink">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-line bg-surface p-2 shadow-lg"
                >
                  <div className="border-b border-line px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {user.name}
                      </p>
                      <StatusBadge status={user.role} showDot={false} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {user.email}
                    </p>
                  </div>

                  <div className="mt-1.5 space-y-0.5">
                    <Link
                      href={dashboardHref}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
                    >
                      <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
                      <span>{t.nav.dashboard}</span>
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
                    >
                      <UserCircle className="h-4 w-4" strokeWidth={1.75} />
                      <span>{t.nav.profile}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="h-4 w-4" strokeWidth={1.75} />
                      <span>{t.nav.logout}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
              >
                {t.nav.login}
              </Link>
              <Link href="/register" className="kh-btn-primary py-2">
                {t.nav.register}
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink md:hidden"
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-line bg-surface px-4 pb-4 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-brand-50 text-brand-500"
                      : "text-ink-soft hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {item.isAi && (
                    <Sparkles className="h-4 w-4 text-brand-500" strokeWidth={1.75} />
                  )}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {!user && !loading && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
              <Link href="/login" className="kh-btn-secondary py-2 text-center">
                {t.nav.login}
              </Link>
              <Link href="/register" className="kh-btn-primary py-2 text-center">
                {t.nav.register}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
