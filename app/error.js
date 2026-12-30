"use client";

import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function GlobalError({ error, reset }) {
  return (
    <div className="kh-container flex min-h-[65vh] items-center justify-center py-16">
      <div className="max-w-md rounded-2xl border border-line bg-surface p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400">
          <AlertCircle className="h-6 w-6" strokeWidth={1.75} />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-ink">
          Unable to load this harvest view
        </h2>
        <p className="mt-2 text-sm text-ink-soft">
          {error?.message ||
            "A temporary network issue interrupted the connection. Please try reloading."}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button type="button" onClick={() => reset()} className="kh-btn-primary">
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
            <span>Try again</span>
          </button>
          <Link href="/" className="kh-btn-secondary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
