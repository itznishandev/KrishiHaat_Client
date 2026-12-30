"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  UserPlus,
  ShoppingBasket,
  Sprout,
  Upload,
  Check,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { uploadImageToImgBB } from "../lib/api";
import {
  BANGLADESH_DISTRICTS,
  getDashboardPathForRole,
} from "../lib/constants";
import { BrandLogo } from "../components/ui/Primitives";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, register } = useAuth();

  const redirectParam = searchParams.get("redirect") || "";
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : "";

  const [role, setRole] = useState("user"); // strictly 'user' | 'operator'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [passTouched, setPassTouched] = useState(false);
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [farmName, setFarmName] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(safeRedirect || getDashboardPathForRole(user.role));
    }
  }, [loading, user, safeRedirect, router]);

  // Password validation rules (shown under field)
  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const passwordValid = hasMinLen && hasUpper && hasLower;

  const passwordErrors = [];
  if (passTouched || password.length > 0) {
    if (!hasMinLen) passwordErrors.push("Must be at least 6 characters");
    if (!hasUpper) passwordErrors.push("Must include at least one uppercase letter");
    if (!hasLower) passwordErrors.push("Must include at least one lowercase letter");
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Profile photo uploaded.");
    } catch (err) {
      toast.error(err?.message || "Image upload failed.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPassTouched(true);

    if (!name.trim() || name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!passwordValid) {
      toast.error("Please meet all password requirements listed under the password field.");
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      toast.error("Please enter a valid phone number.");
      return;
    }
    if (role === "operator" && !farmName.trim()) {
      toast.error("Farm / Group Name is required for operator accounts.");
      return;
    }

    setSubmitting(true);
    try {
      const safeRole = role === "operator" ? "operator" : "user";
      const res = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        district,
        role: safeRole,
        farmName: safeRole === "operator" ? farmName.trim() : "",
        address: address.trim(),
        image: image.trim(),
      });

      toast.success(
        safeRole === "operator"
          ? "Operator account created! Awaiting admin verification."
          : "Buyer account registered! Welcome to KrishiHaat."
      );

      const dest =
        safeRole === "user" && safeRedirect
          ? safeRedirect
          : getDashboardPathForRole(res?.user?.role || safeRole);
      router.push(dest);
    } catch (err) {
      toast.error(err?.message || "Registration failed.");
      setSubmitting(false);
    }
  };

  return (
    <div className="kh-container flex items-center justify-center py-10 sm:py-12">
      <div className="w-full max-w-xl rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="text-center">
          <div className="flex justify-center">
            <BrandLogo href="/" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
            Create your KrishiHaat account
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Join as a city household buyer or register your farmer cooperative.
          </p>
        </div>

        {/* Account Type Selector (Admin cannot be chosen) */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("user")}
            className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
              role === "user"
                ? "border-brand-500 bg-brand-50/60"
                : "border-line bg-canvas hover:bg-subtle"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                role === "user"
                  ? "bg-brand-500 text-white dark:text-[#09120B]"
                  : "bg-surface text-ink-muted"
              }`}
            >
              <ShoppingBasket className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">User (Buyer)</p>
              <p className="mt-0.5 text-xs text-ink-soft">
                Pre-order harvests in kg
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole("operator")}
            className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
              role === "operator"
                ? "border-brand-500 bg-brand-50/60"
                : "border-line bg-canvas hover:bg-subtle"
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                role === "operator"
                  ? "bg-brand-500 text-white dark:text-[#09120B]"
                  : "bg-surface text-ink-muted"
              }`}
            >
              <Sprout className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">
                Operator (Farmer group)
              </p>
              <p className="mt-0.5 text-xs text-ink-soft">
                Sell upcoming harvests
              </p>
            </div>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Farhana Rahman"
                className="kh-input"
                required
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="kh-input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-phone"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Phone Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="kh-input"
                required
              />
            </div>

            <div>
              <label
                htmlFor="reg-district"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                District (64 Districts)
              </label>
              <select
                id="reg-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="kh-select"
                required
              >
                {BANGLADESH_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {role === "operator" && (
            <div className="rounded-xl border border-harvest-500/25 bg-harvest-50/50 p-4 space-y-3">
              <div>
                <label
                  htmlFor="reg-farm"
                  className="mb-1.5 block text-xs font-medium text-ink"
                >
                  Farm / Cooperative Group Name *
                </label>
                <input
                  id="reg-farm"
                  type="text"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="e.g. Barind Mango Growers Cooperative"
                  className="kh-input"
                  required
                />
              </div>
              <p className="text-[11px] text-ink-soft">
                Note: New operator accounts start unverified and require admin
                approval before posting harvest batches.
              </p>
            </div>
          )}

          {/* Password with live validation under field */}
          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPass ? "text" : "password"}
                value={password}
                onBlur={() => setPassTouched(true)}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 chars, 1 uppercase, 1 lowercase"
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

            {/* Inline Password Validation Errors / Checklist */}
            <div className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-3 text-[11px]">
              {[
                { ok: hasMinLen, text: "6+ characters" },
                { ok: hasUpper, text: "1 uppercase (A–Z)" },
                { ok: hasLower, text: "1 lowercase (a–z)" },
              ].map((rule) => (
                <span
                  key={rule.text}
                  className={`inline-flex items-center gap-1 ${
                    rule.ok
                      ? "text-emerald-600 dark:text-emerald-400"
                      : passTouched || password.length > 0
                        ? "text-red-600 dark:text-red-400"
                        : "text-ink-muted"
                  }`}
                >
                  {rule.ok ? (
                    <Check className="h-3 w-3 shrink-0" />
                  ) : (
                    <X className="h-3 w-3 shrink-0" />
                  )}
                  <span>{rule.text}</span>
                </span>
              ))}
            </div>
            {passwordErrors.length > 0 && (
              <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                {passwordErrors[0]}
              </p>
            )}
          </div>

          {/* Optional Address & Photo */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-address"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                {role === "operator"
                  ? "Farm Address (optional)"
                  : "Delivery Address (optional)"}
              </label>
              <input
                id="reg-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Road, Area, Upazila..."
                className="kh-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink">
                Profile Photo (ImgBB, optional)
              </label>
              <div className="flex items-center gap-2">
                <label className="kh-btn-secondary flex-1 cursor-pointer py-2 text-xs">
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>
                    {uploadingPhoto
                      ? "Uploading..."
                      : image
                        ? "Change photo"
                        : "Upload photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={uploadingPhoto}
                  />
                </label>
                {image && (
                  <img
                    src={image}
                    alt="Preview"
                    className="h-9 w-9 rounded-xl object-cover border border-line"
                  />
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || uploadingPhoto}
            className="kh-btn-primary w-full py-2.5"
          >
            <UserPlus className="h-4 w-4" strokeWidth={1.75} />
            <span>
              {submitting ? "Creating account..." : "Create KrishiHaat Account"}
            </span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-soft">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-500 hover:underline">
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="kh-container flex min-h-[70vh] items-center justify-center">
          <div className="h-[520px] w-full max-w-xl animate-pulse rounded-2xl bg-subtle" />
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
