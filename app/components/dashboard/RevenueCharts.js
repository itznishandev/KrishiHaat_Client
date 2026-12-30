"use client";

import { useState } from "react";
import { formatBDT } from "../../lib/api";

export function CategoryRevenueChart({ data = [], totalRevenue = 0 }) {
  const categories =
    Array.isArray(data) && data.length > 0
      ? data.slice(0, 6)
      : [{ category: "No data", revenue: 0, transactions: 0 }];

  const maxRev = Math.max(1, ...categories.map((d) => Number(d.revenue) || 0));
  const peakIdx = categories.reduce(
    (best, cur, i, arr) =>
      (Number(cur.revenue) || 0) > (Number(arr[best]?.revenue) || 0) ? i : best,
    0
  );

  const [focusedIdx, setFocusedIdx] = useState(null);
  const activeIdx = focusedIdx !== null ? focusedIdx : peakIdx;
  const activeItem = categories[activeIdx] || categories[0];

  const gridSteps = [1, 0.75, 0.5, 0.25, 0];

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5">
      {/* Header with Headline Number */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-medium text-ink-soft">
            Validated Revenue by Crop Category
          </p>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
              {formatBDT(totalRevenue)}
            </span>
            <span className="text-xs text-ink-muted">
              MongoDB $lookup + $group aggregation
            </span>
          </div>
        </div>

        {/* Focused Category Readout Tag */}
        {activeItem && (
          <div className="rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs">
            <span className="font-medium text-ink">{activeItem.category}: </span>
            <span className="font-mono font-semibold text-brand-500 tabular-nums">
              {formatBDT(activeItem.revenue)}
            </span>
            <span className="text-ink-muted">
              {" "}
              ({activeItem.transactions || 0} tx)
            </span>
          </div>
        )}
      </div>

      {/* Crafted Gradient Columns Plot */}
      <div className="relative mt-6 h-56 w-full select-none">
        {/* Whisper Dashed Grid Hairlines */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-7">
          {gridSteps.map((step) => (
            <div key={step} className="flex items-center gap-2">
              <span className="w-12 text-right font-mono text-[10px] text-ink-muted tabular-nums">
                {step === 0
                  ? "৳0"
                  : `৳${Math.round((maxRev * step) / 1000)}k`}
              </span>
              <div className="h-px flex-1 border-b border-dashed border-line" />
            </div>
          ))}
        </div>

        {/* Columns */}
        <div
          className="relative z-10 flex h-full items-end gap-3 pl-14 pr-2 pb-7"
          role="img"
          aria-label="Validated revenue by crop category bar chart"
        >
          {categories.map((item, idx) => {
            const rev = Number(item.revenue) || 0;
            const heightPct = maxRev > 0 ? Math.max(rev > 0 ? 6 : 1, (rev / maxRev) * 100) : 1;
            const isFocus = idx === activeIdx;
            const isDimmed = focusedIdx !== null && focusedIdx !== idx;

            return (
              <button
                key={item.category}
                type="button"
                onMouseEnter={() => setFocusedIdx(idx)}
                onMouseLeave={() => setFocusedIdx(null)}
                onFocus={() => setFocusedIdx(idx)}
                onBlur={() => setFocusedIdx(null)}
                className={`group relative flex h-full flex-1 flex-col items-center justify-end focus:outline-none transition-opacity ${
                  isDimmed ? "opacity-45" : "opacity-100"
                }`}
              >
                {/* Dashed vertical focus guide */}
                {isFocus && rev > 0 && (
                  <span className="pointer-events-none absolute inset-y-0 w-px border-l border-dashed border-brand-500/50" />
                )}

                {/* Column Mark (rounded top, flat baseline) */}
                <div
                  className={`relative w-full max-w-[54px] rounded-t-xl transition-all duration-300 ${
                    isFocus
                      ? "bg-gradient-to-b from-brand-500 to-brand-500/25 border-t-2 border-brand-500"
                      : "bg-subtle hover:bg-brand-500/30"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />

                {/* Axis Label */}
                <span
                  className={`absolute -bottom-6 truncate max-w-[84px] rounded-md px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                    isFocus
                      ? "bg-brand-50 text-brand-500"
                      : "text-ink-muted"
                  }`}
                >
                  {item.category.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Accessible screen-reader data table */}
        <table className="sr-only">
          <caption>Validated Revenue by Crop Category</caption>
          <thead>
            <tr>
              <th>Category</th>
              <th>Revenue (BDT)</th>
              <th>Transactions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.category}>
                <td>{c.category}</td>
                <td>{c.revenue}</td>
                <td>{c.transactions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const STATUS_PALETTE = {
  open: { color: "rgb(var(--brand-500))", label: "Open" },
  dispatched: { color: "#0ea5e9", label: "Dispatched" },
  delivered: { color: "#14b8a6", label: "Delivered" },
  cancelled: { color: "#f43f5e", label: "Cancelled" },
};

export function BatchStatusDonut({ batchesByStatus = [], totalBatches = 0 }) {
  const orderedKeys = ["open", "dispatched", "delivered", "cancelled"];
  const map = new Map(batchesByStatus.map((b) => [b.status, b]));

  const rows = orderedKeys
    .map((key) => ({
      status: key,
      label: STATUS_PALETTE[key]?.label || key,
      color: STATUS_PALETTE[key]?.color || "#64748b",
      count: map.get(key)?.count || 0,
      soldKg: map.get(key)?.soldKg || 0,
    }))
    .filter((r) => r.count > 0);

  const sum = Math.max(1, rows.reduce((a, b) => a + b.count, 0));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const gapPx = rows.length > 1 ? 5 : 0;

  let cumulativeOffset = 0;
  const segments = rows.map((r) => {
    const rawLen = (r.count / sum) * circumference;
    const drawLen = Math.max(2, rawLen - gapPx);
    const seg = {
      ...r,
      strokeDasharray: `${drawLen} ${circumference - drawLen}`,
      strokeDashoffset: -cumulativeOffset,
      pct: Math.round((r.count / sum) * 100),
    };
    cumulativeOffset += rawLen;
    return seg;
  });

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5">
      <div>
        <p className="text-xs font-medium text-ink-soft">
          Harvest Lifecycle Mix
        </p>
        <p className="mt-1 text-lg font-semibold text-ink">
          Batches by Status
        </p>
      </div>

      {/* Segmented Donut Ring */}
      <div className="my-4 flex items-center justify-center">
        <div className="relative flex h-36 w-36 items-center justify-center">
          <svg
            viewBox="0 0 140 140"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label="Harvest batches by status segmented donut"
          >
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="rgb(var(--bg-subtle))"
              strokeWidth="14"
            />
            {segments.map((seg) => (
              <circle
                key={seg.status}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="14"
                strokeDasharray={seg.strokeDasharray}
                strokeDashoffset={seg.strokeDashoffset}
                strokeLinecap="butt"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-2xl font-semibold text-ink tabular-nums">
              {totalBatches}
            </span>
            <span className="text-[11px] text-ink-muted">Total lots</span>
          </div>
        </div>
      </div>

      {/* Tabular Legend */}
      <div className="space-y-2 border-t border-line pt-3 text-xs">
        {segments.length === 0 ? (
          <p className="text-center text-ink-muted">No batches recorded yet</p>
        ) : (
          segments.map((seg) => (
            <div
              key={seg.status}
              className="flex items-center justify-between gap-2"
            >
              <span className="inline-flex items-center gap-2 text-ink-soft">
                <span
                  className="h-2.5 w-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span>{seg.label}</span>
              </span>
              <span className="font-mono text-ink tabular-nums">
                {seg.count} ({seg.pct}%)
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
