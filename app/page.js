"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Sprout,
  Scale,
  Truck,
  CreditCard,
  MapPin,
  Sparkles,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "./lib/api";
import { usePreferences } from "./context/PreferencesContext";
import BatchCard from "./components/BatchCard";
import { BatchGridSkeleton, EmptyState } from "./components/ui/Primitives";

const SEASONAL_BELTS = [
  {
    name: "Himsagar & Amrapali Mango",
    category: "Fruit",
    belt: "Rajshahi & Chapainawabganj",
    window: "May – July",
    note: "Zero-carbide orchard crates picked at natural physiological maturity.",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Chinigura & Kataribhog Rice",
    category: "Rice & Grain",
    belt: "Dinajpur & Naogaon",
    window: "November – March",
    note: "Unwaxed newly milled aromatic polao and table grains from Biral paddies.",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Wild Khalisha Honey & Desi Ghee",
    category: "Honey & Dairy",
    belt: "Satkhira & Pabna",
    window: "April – June · Year-round",
    note: "Forest-permit raw mangrove honey and slow-churned bathan pasture ghee.",
    image:
      "https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Padma-Meghna Silver Hilsa",
    category: "Fish",
    belt: "Chandpur & Barishal",
    window: "July – October",
    note: "Day-boat river landings packed immediately in insulated flake-ice boxes.",
    image:
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Crimson Bombai Lychee",
    category: "Fruit",
    belt: "Dinajpur & Ishwardi",
    window: "May – June",
    note: "Dawn-harvested thick-flesh lychee bunches shipped within 18 hours.",
    image:
      "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Char-Land Red Chilli & New Potato",
    category: "Spice",
    belt: "Bogura & Munshiganj",
    window: "December – April",
    note: "Sun-dried Jamuna char spices and freshly dug sandy-loam winter produce.",
    image:
      "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=700&q=80",
  },
];

export default function HomePage() {
  const { t } = usePreferences();
  const [featuredBatches, setFeaturedBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest("/batches?featured=true&limit=6");
        if (active && Array.isArray(res?.batches)) {
          setFeaturedBatches(res.batches.slice(0, 6));
        }
      } catch {
        if (active) setFeaturedBatches([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const spotlightBatch = featuredBatches[0] || null;

  const steps = [
    {
      num: "01",
      icon: Sprout,
      title: t.home.step1Title,
      desc: t.home.step1Desc,
    },
    {
      num: "02",
      icon: Scale,
      title: t.home.step2Title,
      desc: t.home.step2Desc,
    },
    {
      num: "03",
      icon: CreditCard,
      title: t.home.step3Title,
      desc: t.home.step3Desc,
    },
    {
      num: "04",
      icon: Truck,
      title: t.home.step4Title,
      desc: t.home.step4Desc,
    },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Asymmetric Editorial Hero / Banner Section with Motion */}
      <section className="border-b border-line bg-surface">
        <div className="kh-container py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-500">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                <span>{t.hero.eyebrow}</span>
              </span>

              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
                {t.hero.title}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">
                {t.hero.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/batches" className="kh-btn-primary px-5 py-3 text-sm">
                  <span>{t.hero.browseBtn}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
                <Link href="/register" className="kh-btn-secondary px-5 py-3 text-sm">
                  <span>{t.hero.sellBtn}</span>
                </Link>
              </div>

              {/* Quiet Verified Trust Indicators */}
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6 max-w-xl">
                <div>
                  <p className="font-mono text-lg font-semibold text-ink tabular-nums">
                    64 Districts
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {t.hero.statCooperatives}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-lg font-semibold text-ink tabular-nums">
                    0 Middlemen
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {t.hero.statTraceable}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-lg font-semibold text-ink tabular-nums">
                    BDT Escrow
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {t.hero.statPayment}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right Live Harvest Weighbridge Ledger Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-2xl border border-line bg-canvas p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="font-mono text-xs font-medium text-ink-soft">
                      Live Cooperative Dispatch Lot
                    </span>
                  </div>
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-[11px] font-medium text-brand-500">
                    Verified Farm
                  </span>
                </div>

                <div className="mt-3.5 overflow-hidden rounded-xl border border-line bg-surface">
                  <div className="relative h-52 w-full bg-subtle">
                    <img
                      src={
                        spotlightBatch?.image ||
                        "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80"
                      }
                      alt={
                        spotlightBatch?.title ||
                        "Rajshahi Puthia Himsagar Mango Harvest"
                      }
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg bg-surface/92 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur-sm">
                      <MapPin className="h-3.5 w-3.5 text-brand-500" />
                      <span>{spotlightBatch?.district || "Rajshahi"}</span>
                      <span className="text-ink-muted">·</span>
                      <span>
                        {spotlightBatch?.farmName || "Barind Orchard Collective"}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h2 className="text-base font-semibold text-ink line-clamp-1">
                      {spotlightBatch?.title ||
                        "Rajshahi Puthia Himsagar Mango — First Orchard Pick"}
                    </h2>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-canvas p-3 text-xs">
                      <div>
                        <span className="text-ink-muted">Farm price</span>
                        <p className="mt-0.5 font-semibold text-ink tabular-nums">
                          {formatBDT(spotlightBatch?.pricePerKg || 125)}/kg
                        </p>
                      </div>
                      <div>
                        <span className="text-ink-muted">Min order</span>
                        <p className="mt-0.5 font-semibold text-ink tabular-nums">
                          {spotlightBatch?.minOrderKg || 10} kg
                        </p>
                      </div>
                      <div>
                        <span className="text-ink-muted">Harvest date</span>
                        <p className="mt-0.5 font-semibold text-ink tabular-nums">
                          {spotlightBatch
                            ? formatDate(spotlightBatch.harvestDate)
                            : "Upcoming"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-harvest-500" />
                        <span>
                          {spotlightBatch
                            ? `${spotlightBatch.availableKg.toLocaleString(
                                "en-IN"
                              )} kg remaining`
                            : "1,320 kg remaining"}
                        </span>
                      </span>
                      <Link
                        href={
                          spotlightBatch
                            ? `/batches/${spotlightBatch._id}`
                            : "/batches"
                        }
                        className="text-xs font-semibold text-brand-500 hover:underline"
                      >
                        Reserve kg →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Dynamic Section: 6 Latest Open Harvest Batches */}
      <section className="kh-container">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-brand-500">
              {t.home.openBatchesEyebrow}
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              {t.home.openBatchesTitle}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-ink-soft">
              {t.home.openBatchesSub}
            </p>
          </div>
          <Link
            href="/batches"
            className="kh-btn-secondary shrink-0 self-start sm:self-auto"
          >
            <span>{t.home.viewAllBatches}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <BatchGridSkeleton count={6} />
          ) : featuredBatches.length === 0 ? (
            <EmptyState
              title="No open harvest batches right now"
              description="Verified farmer cooperatives are preparing new seasonal lots. Check all batches or ask the AI assistant."
              actionLabel="View Harvest Archive"
              actionHref="/batches"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredBatches.map((batch, idx) => (
                <BatchCard key={batch._id} batch={batch} index={idx} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Extra Section 1: How KrishiHaat Works (4 Steps) */}
      <section className="border-y border-line bg-surface py-16">
        <div className="kh-container">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-brand-500">{t.home.howEyebrow}</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              {t.home.howTitle}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                  className="flex h-full flex-col justify-between rounded-2xl border border-line bg-canvas p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <span className="font-mono text-xs font-semibold text-ink-muted">
                        Step {step.num}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Extra Section 2: Crops in Season Across Bangladesh Belts */}
      <section className="kh-container">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-brand-500">
              {t.home.seasonEyebrow}
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              {t.home.seasonTitle}
            </h2>
          </div>
          <Link href="/ai-assistant" className="kh-btn-secondary self-start sm:self-auto">
            <Sparkles className="h-4 w-4 text-brand-500" strokeWidth={1.75} />
            <span>Ask AI Harvest Advisor</span>
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SEASONAL_BELTS.map((item) => (
            <Link
              key={item.name}
              href={`/batches?category=${encodeURIComponent(item.category)}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface hover:border-brand-500/40 transition-colors"
            >
              <div className="relative h-44 w-full overflow-hidden bg-subtle">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 rounded-lg bg-surface/92 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur-sm">
                  {item.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between text-xs text-ink-muted">
                    <span>{item.belt}</span>
                    <span className="font-mono">{item.window}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-ink group-hover:text-brand-500 transition-colors">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    {item.note}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-500">
                  <span>Filter {item.category} batches</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Extra Section 3: Direct Supply-Chain Ledger vs Middlemen */}
      <section className="kh-container">
        <div className="rounded-2xl border border-line bg-surface p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-brand-500">
                {t.home.trustEyebrow}
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
                {t.home.trustTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                In conventional wet markets, seasonal fruit, aromatic paddy, and river
                fish change hands across local farias, district beparis, Dhaka aratdars,
                and retail stalls. By the time produce reaches your kitchen, farmers earn
                barely half the retail price and chemical preservatives often enter the
                chain.
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-ink">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-500"
                    strokeWidth={1.75}
                  />
                  <span>
                    Every operator cooperative is manually verified by KrishiHaat Admin
                    before posting a single batch.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-500"
                    strokeWidth={1.75}
                  />
                  <span>
                    Atomic kilogram tracking prevents overselling—if storms cancel a
                    harvest, paid orders automatically enter Refund Pending protection.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-500"
                    strokeWidth={1.75}
                  />
                  <span>
                    Need quantity or budget advice? Our Gemini-powered Harvest Assistant
                    recommends real live batches in Bangla or English.
                  </span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-canvas p-5">
                  <span className="text-xs font-medium text-ink-muted">
                    Conventional Chain
                  </span>
                  <p className="mt-1 text-base font-semibold text-ink">
                    4 Middleman Markups
                  </p>
                  <div className="mt-4 space-y-2 text-xs text-ink-soft">
                    <div className="flex justify-between border-b border-line pb-1.5">
                      <span>Farmer receives</span>
                      <span className="font-mono tabular-nums">~48% of retail</span>
                    </div>
                    <div className="flex justify-between border-b border-line pb-1.5">
                      <span>Transit & storage lag</span>
                      <span className="font-mono tabular-nums">4 – 7 days</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Orchard traceability</span>
                      <span className="font-mono">None</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-500/30 bg-brand-50/50 p-5">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-500">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>KrishiHaat Pre-Order</span>
                  </span>
                  <p className="mt-1 text-base font-semibold text-ink">
                    Direct Cooperative Dispatch
                  </p>
                  <div className="mt-4 space-y-2 text-xs text-ink-soft">
                    <div className="flex justify-between border-b border-brand-500/15 pb-1.5">
                      <span>Cooperative receives</span>
                      <span className="font-mono font-semibold text-ink tabular-nums">
                        100% batch rate
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-brand-500/15 pb-1.5">
                      <span>Harvest-to-doorstep</span>
                      <span className="font-mono font-semibold text-ink tabular-nums">
                        18 – 36 hours
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Origin & grower named</span>
                      <span className="font-mono font-semibold text-brand-500">
                        Verified
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
