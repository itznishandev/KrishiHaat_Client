"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ban, ArrowLeft } from "lucide-react";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || "";
  const batchId = searchParams.get("batchId") || "";

  return (
    <div className="kh-container flex min-h-[72vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 sm:p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
          <Ban className="h-7 w-7" strokeWidth={1.75} />
        </span>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          You cancelled the SSLCommerz checkout session. Nothing was charged to your
          card or mobile wallet.
        </p>

        {tranId && (
          <div className="mt-5 rounded-xl border border-line bg-canvas px-4 py-2.5 text-xs text-ink-soft">
            Reference: <span className="font-mono text-ink">{tranId}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href={batchId ? `/batches/${batchId}` : "/batches"}
            className="kh-btn-primary"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Return to Harvest Batch</span>
          </Link>
          <Link href="/batches" className="kh-btn-secondary">
            Browse Other Batches
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="kh-container flex min-h-[70vh] items-center justify-center">
          <div className="h-72 w-full max-w-md animate-pulse rounded-2xl bg-subtle" />
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
