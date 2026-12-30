"use client";

import Link from "next/link";
import { AlertTriangle, Inbox, X } from "lucide-react";

export function BrandLogo({ href = "/", subtitle = null }) {
  const inner = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white dark:text-[#09120B] shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3C7.8 3 4.5 6.4 4.5 10.6C4.5 12.2 5 13.7 5.8 14.9L12 8.7V15.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 3C16.2 3 19.5 6.4 19.5 10.6C19.5 12.2 19 13.7 18.2 14.9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M4 15.5H20L18.4 20.2C18.1 21 17.4 21.5 16.5 21.5H7.5C6.6 21.5 5.9 21 5.6 20.2L4 15.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[18px] font-semibold tracking-tight text-ink">
          Krishi<span className="text-brand-500">Haat</span>
        </span>
        {subtitle && (
          <span className="mt-0.5 text-[11px] font-normal text-ink-muted">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="focus:outline-none">
      {inner}
    </Link>
  );
}

const BADGE_STYLES = {
  // Batch & Order statuses
  open: {
    cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    dot: "bg-emerald-500",
    label: "Open",
  },
  confirmed: {
    cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    dot: "bg-emerald-500",
    label: "Confirmed",
  },
  dispatched: {
    cls: "bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/20",
    dot: "bg-sky-500",
    label: "Dispatched",
  },
  delivered: {
    cls: "bg-teal-500/12 text-teal-700 dark:text-teal-300 border-teal-500/20",
    dot: "bg-teal-500",
    label: "Delivered",
  },
  pending: {
    cls: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/20",
    dot: "bg-amber-500",
    label: "Pending",
  },
  cancelled: {
    cls: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/20",
    dot: "bg-rose-500",
    label: "Cancelled",
  },
  failed: {
    cls: "bg-red-500/12 text-red-700 dark:text-red-300 border-red-500/20",
    dot: "bg-red-500",
    label: "Failed",
  },
  sold_out: {
    cls: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25",
    dot: "bg-rose-500",
    label: "Sold Out",
  },

  // Payment statuses
  paid: {
    cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    dot: "bg-emerald-500",
    label: "Paid",
  },
  unpaid: {
    cls: "bg-zinc-500/12 text-zinc-700 dark:text-zinc-300 border-zinc-500/20",
    dot: "bg-zinc-400",
    label: "Unpaid",
  },
  refund_pending: {
    cls: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/25",
    dot: "bg-amber-500",
    label: "Refund Pending",
  },
  VALID: {
    cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    dot: "bg-emerald-500",
    label: "VALID",
  },
  FAILED: {
    cls: "bg-red-500/12 text-red-700 dark:text-red-300 border-red-500/20",
    dot: "bg-red-500",
    label: "FAILED",
  },
  CANCELLED: {
    cls: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/20",
    dot: "bg-amber-500",
    label: "CANCELLED",
  },

  // Roles & Account flags
  user: {
    cls: "bg-brand-50 text-brand-700 dark:text-emerald-300 border-brand-500/20",
    dot: "bg-brand-500",
    label: "User",
  },
  operator: {
    cls: "bg-harvest-50 text-harvest-600 dark:text-amber-300 border-harvest-500/25",
    dot: "bg-harvest-500",
    label: "Operator",
  },
  admin: {
    cls: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/20",
    dot: "bg-indigo-500",
    label: "Admin",
  },
  verified: {
    cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    dot: "bg-emerald-500",
    label: "Verified",
  },
  unverified: {
    cls: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/20",
    dot: "bg-amber-500",
    label: "Awaiting Verification",
  },
  active: {
    cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    dot: "bg-emerald-500",
    label: "Active",
  },
  inactive: {
    cls: "bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 border-zinc-500/20",
    dot: "bg-zinc-400",
    label: "Inactive",
  },
};

export function StatusBadge({ status, customLabel = null, showDot = true }) {
  const key = String(status || "");
  const entry = BADGE_STYLES[key] ||
    BADGE_STYLES[key.toLowerCase()] || {
      cls: "bg-subtle text-ink-soft border-line",
      dot: "bg-ink-muted",
      label: key || "Unknown",
    };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 ${entry.cls}`}
    >
      {showDot && <span className={`h-1.5 w-1.5 rounded-full ${entry.dot}`} />}
      <span>{customLabel || entry.label}</span>
    </span>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  warningNote = null,
  confirmLabel = "Confirm",
  cancelLabel = "Keep as is",
  variant = "danger",
  loading = false,
  onConfirm,
  onClose,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                variant === "danger"
                  ? "bg-red-500/12 text-red-600 dark:text-red-400"
                  : "bg-brand-50 text-brand-500"
              }`}
            >
              <AlertTriangle className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <h3 className="text-base font-semibold text-ink">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{description}</p>

        {warningNote && (
          <div className="mt-3.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
            {warningNote}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="kh-btn-secondary py-2 text-xs sm:text-sm"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={
              variant === "danger"
                ? "inline-flex items-center justify-center rounded-xl bg-red-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
                : "kh-btn-primary py-2 text-xs sm:text-sm"
            }
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon = Inbox,
  title = "No records found",
  description = "Nothing matches your current filters yet.",
  actionLabel = null,
  actionHref = null,
  onAction = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-subtle text-ink-muted">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-soft">{description}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="kh-btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button type="button" onClick={onAction} className="kh-btn-secondary mt-5">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function BatchGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex h-[440px] flex-col overflow-hidden rounded-2xl border border-line bg-surface animate-pulse"
        >
          <div className="h-48 w-full bg-subtle" />
          <div className="flex flex-1 flex-col justify-between p-5">
            <div className="space-y-3">
              <div className="h-3.5 w-24 rounded bg-subtle" />
              <div className="h-5 w-4/5 rounded bg-subtle" />
              <div className="h-3.5 w-3/5 rounded bg-subtle" />
            </div>
            <div className="space-y-3">
              <div className="h-2 w-full rounded-full bg-subtle" />
              <div className="flex items-center justify-between pt-1">
                <div className="h-6 w-24 rounded bg-subtle" />
                <div className="h-9 w-28 rounded-xl bg-subtle" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="border-b border-line bg-subtle/50 px-5 py-3.5">
        <div className="h-4 w-48 animate-pulse rounded bg-subtle" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 px-5 py-4 animate-pulse"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-subtle" />
              <div className="space-y-2">
                <div className="h-3.5 w-40 rounded bg-subtle" />
                <div className="h-3 w-24 rounded bg-subtle" />
              </div>
            </div>
            <div className="h-6 w-20 rounded-full bg-subtle" />
          </div>
        ))}
      </div>
    </div>
  );
}
