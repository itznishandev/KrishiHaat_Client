import Link from "next/link";
import { ArrowLeft, Sprout } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="kh-container flex min-h-[72vh] items-center justify-center py-16">
      <div className="max-w-lg text-center">
        {/* Custom Farm-Themed Harvest Crate & Field Sign Illustration */}
        <div className="mx-auto mb-6 flex h-36 w-52 items-center justify-center rounded-3xl border border-line bg-surface p-4">
          <svg
            viewBox="0 0 220 140"
            className="h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            {/* Horizon field lines */}
            <path
              d="M18 110C58 96 95 96 135 110C165 120 188 118 204 110"
              stroke="rgb(var(--border-strong))"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M28 122C74 112 126 112 192 122"
              stroke="rgb(var(--border-hairline))"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Wooden signpost */}
            <rect
              x="44"
              y="36"
              width="6"
              height="72"
              rx="3"
              fill="rgb(var(--harvest-500))"
            />
            <rect
              x="24"
              y="44"
              width="58"
              height="24"
              rx="5"
              fill="rgb(var(--harvest-50))"
              stroke="rgb(var(--harvest-500))"
              strokeWidth="1.75"
            />
            <text
              x="53"
              y="60"
              textAnchor="middle"
              fill="rgb(var(--harvest-600))"
              fontSize="11"
              fontWeight="600"
              fontFamily="monospace"
            >
              404 KM
            </text>
            {/* Empty woven harvest crate */}
            <rect
              x="104"
              y="64"
              width="76"
              height="44"
              rx="6"
              fill="rgb(var(--brand-50))"
              stroke="rgb(var(--brand-500))"
              strokeWidth="2"
            />
            <line
              x1="104"
              y1="79"
              x2="180"
              y2="79"
              stroke="rgb(var(--brand-500))"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <line
              x1="104"
              y1="93"
              x2="180"
              y2="93"
              stroke="rgb(var(--brand-500))"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Sprout rising from crate */}
            <path
              d="M142 64V44"
              stroke="rgb(var(--brand-500))"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M142 52C142 43 132 37 124 39C124 47 132 52 142 52Z"
              fill="rgb(var(--brand-500))"
            />
            <path
              d="M142 47C142 38 152 32 160 34C160 42 152 47 142 47Z"
              fill="rgb(var(--brand-500))"
            />
          </svg>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/20 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-500">
          <Sprout className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>404 · Unplanted field path</span>
        </span>

        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          This harvest plot could not be found
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
          The page or harvest batch you requested may have been moved, closed, or
          never existed on KrishiHaat. Browse our open seasonal harvests instead.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="kh-btn-primary">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Back to Home</span>
          </Link>
          <Link href="/batches" className="kh-btn-secondary">
            Browse Open Harvests
          </Link>
        </div>
      </div>
    </div>
  );
}
