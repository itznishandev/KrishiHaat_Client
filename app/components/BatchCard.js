"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Calendar, Star, ArrowUpRight, Store } from "lucide-react";
import { formatBDT, formatDate } from "../lib/api";
import { usePreferences } from "../context/PreferencesContext";
import { StatusBadge } from "./ui/Primitives";

export default function BatchCard({ batch, index = 0 }) {
  const { t } = usePreferences();

  const totalKg = Math.max(1, Number(batch.totalKg) || 1);
  const availableKg = Math.max(0, Number(batch.availableKg) || 0);
  const soldOut = availableKg <= 0;
  const harvestPassed = new Date(batch.harvestDate) <= new Date();
  const soldRatio = Math.min(
    100,
    Math.max(0, Math.round(((totalKg - availableKg) / totalKg) * 100))
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{
        duration: 0.32,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-surface hover:border-brand-500/40 transition-colors duration-200"
    >
      {/* Uniform Fixed-Height Image Header */}
      <div className="relative h-48 w-full shrink-0 overflow-hidden bg-subtle">
        <img
          src={batch.image}
          alt={batch.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Top badges */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-lg bg-surface/92 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur-sm border border-line/60">
            {batch.cropName}
          </span>

          {soldOut ? (
            <StatusBadge status="sold_out" customLabel={t.card.soldOut} />
          ) : batch.reviewCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-surface/92 px-2 py-1 text-xs font-medium text-ink backdrop-blur-sm border border-line/60 tabular-nums">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span>{Number(batch.averageRating || 0).toFixed(1)}</span>
            </span>
          ) : null}
        </div>
      </div>

      {/* Equal-Height Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Farm & District */}
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1 truncate font-medium text-ink-soft">
              <Store className="h-3.5 w-3.5 shrink-0 text-brand-500" strokeWidth={1.75} />
              <span className="truncate">{batch.farmName}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} />
              <span>{batch.district}</span>
            </span>
          </div>

          {/* Uniform 2-line Title */}
          <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug text-ink group-hover:text-brand-500 transition-colors">
            <Link href={`/batches/${batch._id}`} className="focus:outline-none">
              {batch.title}
            </Link>
          </h3>

          {/* Harvest Date Row */}
          <div className="mt-2.5 flex items-center justify-between text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-harvest-500" strokeWidth={1.75} />
              <span>
                {t.card.harvestOn}:{" "}
                <strong className="font-medium text-ink">
                  {formatDate(batch.harvestDate)}
                </strong>
              </span>
            </span>
            <span className="text-ink-muted tabular-nums">
              {t.card.minOrder} {batch.minOrderKg} kg
            </span>
          </div>
        </div>

        {/* Capacity Meter + Price & CTA Footer */}
        <div className="mt-4 pt-3.5 border-t border-line">
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs">
              <span
                className={`font-medium tabular-nums ${
                  soldOut ? "text-rose-600 dark:text-rose-400" : "text-ink-soft"
                }`}
              >
                {soldOut
                  ? t.card.soldOut
                  : `${availableKg.toLocaleString("en-IN")} kg ${t.card.available} ${totalKg.toLocaleString(
                      "en-IN"
                    )} kg`}
              </span>
              <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                {soldRatio}% booked
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  soldOut ? "bg-rose-500" : "bg-brand-500"
                }`}
                style={{ width: `${Math.max(soldOut ? 100 : 6, soldRatio)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-lg font-semibold text-ink tabular-nums">
                {formatBDT(batch.pricePerKg)}
              </span>
              <span className="text-xs text-ink-muted">{t.card.perKg}</span>
            </div>

            {soldOut || harvestPassed ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled
                  className="cursor-not-allowed rounded-xl border border-line bg-subtle px-3 py-2 text-xs font-medium text-ink-muted"
                  title={soldOut ? "This batch is sold out" : "Harvest date passed"}
                >
                  {soldOut ? t.card.soldOut : "Closed"}
                </button>
                <Link
                  href={`/batches/${batch._id}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-surface text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
                  aria-label={`View details for ${batch.title}`}
                  title={t.card.viewDetails}
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            ) : (
              <Link
                href={`/batches/${batch._id}`}
                className="kh-btn-primary px-3.5 py-2 text-xs"
              >
                <span>{t.card.viewDetails}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
