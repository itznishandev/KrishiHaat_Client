"use client";

export function MiniMeter({ ratio = 0, isHero = false, ticks = 12 }) {
  const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
  const litCount = Math.round(clamped * ticks);

  return (
    <svg
      width="64"
      height="22"
      viewBox="0 0 64 22"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {Array.from({ length: ticks }).map((_, idx) => {
        const isLit = idx < litCount;
        const x = idx * 5.2 + 1;
        return (
          <rect
            key={idx}
            x={x}
            y={isLit ? 3 : 6}
            width="3.2"
            height={isLit ? 16 : 13}
            rx="1.6"
            fill={
              isHero
                ? isLit
                  ? "rgba(255,255,255,0.92)"
                  : "rgba(255,255,255,0.22)"
                : isLit
                  ? "rgb(var(--brand-500))"
                  : "rgb(var(--border-hairline))"
            }
          />
        );
      })}
    </svg>
  );
}

export function MiniBars({ values = [], isHero = false }) {
  if (!Array.isArray(values) || values.length === 0) return null;
  const nums = values.slice(-6).map((v) => Math.max(0, Number(v) || 0));
  const max = Math.max(1, ...nums);

  return (
    <svg
      width="62"
      height="28"
      viewBox="0 0 62 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {nums.map((val, idx) => {
        const h = Math.max(4, Math.round((val / max) * 24));
        const x = idx * 10 + 2;
        const isPeak = val === max && val > 0;
        return (
          <g key={idx}>
            <rect
              x={x}
              y="2"
              width="6"
              height="24"
              rx="3"
              fill={
                isHero
                  ? "rgba(255,255,255,0.18)"
                  : "rgb(var(--bg-subtle))"
              }
            />
            <rect
              x={x}
              y={26 - h}
              width="6"
              height={h}
              rx="3"
              fill={
                isHero
                  ? "rgba(255,255,255,0.95)"
                  : isPeak
                    ? "rgb(var(--brand-500))"
                    : "rgb(var(--text-muted))"
              }
            />
          </g>
        );
      })}
    </svg>
  );
}

export default function KpiCard({
  label,
  value,
  note = null,
  icon: Icon = null,
  isHero = false,
  meterRatio = null,
  barSeries = null,
}) {
  return (
    <div
      className={`flex h-full flex-col justify-between rounded-2xl border p-4 sm:p-[18px] transition-colors ${
        isHero
          ? "border-brand-600 bg-brand-500 text-white dark:text-[#09120B]"
          : "border-line bg-surface text-ink"
      }`}
    >
      {/* 1. Top Header Row */}
      <div className="flex items-start justify-between gap-3">
        <span
          className={`text-[13px] font-medium ${
            isHero ? "text-white/85 dark:text-[#09120B]/80" : "text-ink-soft"
          }`}
        >
          {label}
        </span>

        {Icon && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isHero
                ? "bg-white/20 text-white dark:bg-black/15 dark:text-[#09120B]"
                : "bg-brand-50 text-brand-500"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
        )}
      </div>

      {/* 2. Middle Figure + Corner Micro-Visual */}
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-2xl font-semibold tracking-tight tabular-nums sm:text-[26px]">
          {value}
        </p>

        {typeof meterRatio === "number" ? (
          <MiniMeter ratio={meterRatio} isHero={isHero} />
        ) : Array.isArray(barSeries) && barSeries.length > 0 ? (
          <MiniBars values={barSeries} isHero={isHero} />
        ) : null}
      </div>

      {/* 3. Bottom Contextual Footer */}
      {note && (
        <p
          className={`mt-2.5 text-xs ${
            isHero ? "text-white/80 dark:text-[#09120B]/75" : "text-ink-muted"
          }`}
        >
          {note}
        </p>
      )}
    </div>
  );
}
