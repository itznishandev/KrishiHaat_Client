"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getDashboardPathForRole } from "../lib/constants";
import { BrandLogo } from "../components/ui/Primitives";

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.6 0 9.4-4 9.4-9.6 0-.6-.1-1.2-.2-1.7H12z"
      />
    </svg>
  );
}

const DEMO_ACCOUNTS = [
  {
    label: "Buyer",
    email: "buyer@krishihaat.com",
    password: "BuyerPass123",
  },
  {
    label: "Operator",
    email: "operator@krishihaat.com",
    password: "OperatorPass123",
  },
  {
    label: "Admin",
    email: "admin@krishihaat.com",
    password: "AdminPass123",
  },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, login, loginWithGoogle } = useAuth();

  const redirectParam = searchParams.get("redirect") || "";
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      const dest = safeRedirect || getDashboardPathForRole(user.role);
      router.replace(dest);
    }
  }, [loading, user, safeRedirect, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter both your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      toast.success(`Welcome back, ${res?.user?.name || "member"}!`);
      const dest = safeRedirect || getDashboardPathForRole(res?.user?.role);
      router.push(dest);
    } catch (err) {
      toast.error(err?.message || "Invalid email or password.");
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleSubmitting(true);
    try {
      const callbackTarget =
        typeof window !== "undefined"
          ? `${window.location.origin}${safeRedirect || "/dashboard/user"}`
          : safeRedirect || "/dashboard/user";
      await loginWithGoogle(callbackTarget);
    } catch (err) {
      toast.error(err?.message || "Google sign-in could not be started.");
      setGoogleSubmitting(false);
    }
  };

  const applyDemoCredentials = (acct) => {
    setEmail(acct.email);
    setPassword(acct.password);
    toast.info(`Filled ${acct.label} demo credentials.`);
  };

  return (
    <div className="kh-container flex min-h-[78vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="text-center">
          <div className="flex justify-center">
            <BrandLogo href="/" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink">
            Log in to your account
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Track harvest pre-orders, manage cooperative batches, or administer crops.
          </p>
        </div>

        {/* Quick Demo Credential Buttons for Examiner Testing */}
        <div className="mt-5 rounded-xl border border-line bg-canvas p-3">
          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1 font-medium text-ink-soft">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-500" />
              <span>Quick test accounts</span>
            </span>
            <span>Click to fill</span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.label}
                type="button"
                onClick={() => applyDemoCredentials(acct)}
                className="rounded-lg border border-line bg-surface py-1.5 text-xs font-medium text-ink hover:border-brand-500 hover:text-brand-500 transition-colors"
              >
                {acct.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="kh-input"
              required
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="kh-input pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                aria-label={showPass ? "Hide password" : "Show password"}
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="kh-btn-primary w-full py-2.5"
          >
            <LogIn className="h-4 w-4" strokeWidth={1.75} />
            <span>{submitting ? "Signing in..." : "Log in"}</span>
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-ink-muted">
          <div className="h-px flex-1 bg-line" />
          <span>or continue with</span>
          <div className="h-px flex-1 bg-line" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleSubmitting}
          className="kh-btn-secondary w-full py-2.5"
        >
          <GoogleIcon />
          <span>
            {googleSubmitting ? "Connecting Google..." : "Continue with Google"}
          </span>
        </button>

        <p className="mt-6 text-center text-xs text-ink-soft">
          New to KrishiHaat?{" "}
          <Link
            href={
              safeRedirect
                ? `/register?redirect=${encodeURIComponent(safeRedirect)}`
                : "/register"
            }
            className="font-semibold text-brand-500 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="kh-container flex min-h-[70vh] items-center justify-center">
          <div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-subtle" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
