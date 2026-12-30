"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  PlusCircle,
  Package,
  Sprout,
  Users,
  Layers,
  Receipt,
  UserCircle,
  Home,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { usePreferences } from "../context/PreferencesContext";
import { getDashboardPathForRole } from "../lib/constants";
import { BrandLogo, StatusBadge } from "../components/ui/Primitives";

const NAV_BY_ROLE = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/payments", label: "Payment History", icon: CreditCard },
    { href: "/ai-assistant", label: "AI Harvest Assistant", icon: Sparkles },
    { href: "/dashboard/profile", label: "My Profile", icon: UserCircle },
  ],
  operator: [
    {
      href: "/dashboard/operator",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    { href: "/dashboard/operator/add-batch", label: "Add a Batch", icon: PlusCircle },
    { href: "/dashboard/operator/my-batches", label: "My Batches", icon: Package },
    { href: "/dashboard/profile", label: "My Profile", icon: UserCircle },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview Analytics", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/crops", label: "Manage Crops", icon: Sprout },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "All Batches", icon: Layers },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/profile", label: "My Profile", icon: UserCircle },
  ],
};

function requiredRoleForPathname(pathname) {
  if (!pathname) return null;
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/operator")) return "operator";
  if (pathname.startsWith("/dashboard/user")) return "user";
  return null; // /dashboard/profile or /dashboard
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = usePreferences();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Redirect logged-out users ONLY after auth hydration completes (never redirects prematurely on reload!)
  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [loading, user, pathname, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-canvas">
        <div className="hidden w-60 border-r border-line bg-surface p-5 lg:block animate-pulse">
          <div className="h-9 w-36 rounded-xl bg-subtle" />
          <div className="mt-8 space-y-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-9 rounded-xl bg-subtle" />
            ))}
          </div>
        </div>
        <div className="flex-1 p-6 sm:p-8 animate-pulse space-y-6">
          <div className="h-10 w-56 rounded-xl bg-subtle" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-2xl bg-surface border border-line" />
            ))}
          </div>
          <div className="h-80 rounded-2xl bg-surface border border-line" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const expectedRole = requiredRoleForPathname(pathname);
  const isForbiddenRole = expectedRole && user.role !== expectedRole;
  const menuItems = NAV_BY_ROLE[user.role] || NAV_BY_ROLE.user;
  const ownDashboard = getDashboardPathForRole(user.role);

  const initials = (user.name || "K")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully.");
  };

  const isNavActive = (item) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname?.startsWith(`${item.href}/`);
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          {!collapsed || isMobile ? (
            <BrandLogo href="/" subtitle="Harvest Console" />
          ) : (
            <Link
              href="/"
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white dark:text-[#09120B] font-semibold"
              title="KrishiHaat Home"
            >
              K
            </Link>
          )}

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-subtle hover:text-ink"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Role Section Label */}
        {(!collapsed || isMobile) && (
          <div className="px-4 pt-5 pb-2">
            <p className="text-xs font-medium text-ink-muted">
              {user.role === "admin"
                ? "Platform Governance"
                : user.role === "operator"
                  ? "Cooperative Operations"
                  : "Buyer Workspace"}
            </p>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="space-y-1 px-3 pt-2" aria-label="Dashboard navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed && !isMobile ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand-500 text-white dark:text-[#09120B]"
                    : "text-ink-soft hover:bg-subtle hover:text-ink"
                } ${collapsed && !isMobile ? "justify-center px-0" : ""}`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer Links */}
      <div className="border-t border-line p-3 space-y-1">
        <Link
          href="/"
          title={collapsed && !isMobile ? "Back to Home" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-subtle hover:text-ink transition-colors ${
            collapsed && !isMobile ? "justify-center px-0" : ""
          }`}
        >
          <Home className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
          {(!collapsed || isMobile) && <span>Back to Home</span>}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title={collapsed && !isMobile ? "Log out" : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors ${
            collapsed && !isMobile ? "justify-center px-0" : ""
          }`}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
          {(!collapsed || isMobile) && <span>Log out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-canvas text-ink">
      {/* Desktop Docked Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-line bg-surface transition-[width] duration-200 lg:block ${
          collapsed ? "w-[72px]" : "w-[248px]"
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-line bg-surface">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Utility Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-canvas text-ink lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="hidden h-9 w-9 items-center justify-center rounded-xl border border-line bg-canvas text-ink-soft hover:bg-subtle hover:text-ink lg:inline-flex"
              aria-label="Toggle sidebar width"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>

            <Link
              href="/batches"
              className="hidden sm:inline-flex items-center rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
            >
              Browse Harvests
            </Link>
          </div>

          {/* Right User Profile & Theme */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-canvas text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>

            <Link
              href="/dashboard/profile"
              className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas px-2.5 py-1.5 hover:bg-subtle transition-colors"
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
              <div className="hidden sm:block text-left leading-tight">
                <p className="max-w-[140px] truncate text-xs font-semibold text-ink">
                  {user.name}
                </p>
                <p className="text-[11px] text-ink-muted capitalize">
                  {user.role}
                  {user.role === "operator"
                    ? user.isVerified
                      ? " · Verified"
                      : " · Pending"
                    : ""}
                </p>
              </div>
              <StatusBadge status={user.role} showDot={false} />
            </Link>
          </div>
        </header>

        {/* Page Content or Forbidden Role Guard */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isForbiddenRole ? (
            <div className="mx-auto my-12 max-w-md rounded-2xl border border-line bg-surface p-8 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/12 text-red-600 dark:text-red-400">
                <ShieldAlert className="h-6 w-6" strokeWidth={1.75} />
              </span>
              <h1 className="mt-4 text-xl font-semibold text-ink">
                403 · Forbidden Route
              </h1>
              <p className="mt-2 text-sm text-ink-soft">
                You are signed in as <strong className="capitalize">{user.role}</strong>{" "}
                and do not have permission to open the{" "}
                <strong className="capitalize">{expectedRole}</strong> workspace.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link href={ownDashboard} className="kh-btn-primary">
                  Go to Your Dashboard
                </Link>
                <Link href="/" className="kh-btn-secondary">
                  Home
                </Link>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-[1400px]">{children}</div>
          )}
        </main>
      </div>
    </div>
  );
}
