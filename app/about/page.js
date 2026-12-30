import Link from "next/link";
import {
  ShieldCheck,
  Sprout,
  Scale,
  Truck,
  CreditCard,
  RefreshCcw,
  Users,
  ArrowRight,
} from "lucide-react";

const WORKFLOW_ROLES = [
  {
    role: "Verified Farmer Operators",
    icon: Sprout,
    points: [
      "Register with cooperative / farm name and origin district across Bangladesh.",
      "Get verified by KrishiHaat Admin before publishing upcoming seasonal harvest batches.",
      "Define total capacity (kg), harvest date, farm-gate BDT/kg price, minimum order, and flat delivery charge.",
      "Use Gemini AI Batch Advisor to benchmark fair pricing and craft clear orchard descriptions.",
      "Move batches from Open → Dispatched → Delivered, updating every confirmed household order automatically.",
    ],
  },
  {
    role: "Urban Household Buyers",
    icon: Users,
    points: [
      "Search and filter open batches by crop category, origin district, price per kg, or earliest harvest date.",
      "Reserve exact whole-kilogram quantities with server-verified pricing and SSLCommerz sandbox checkout.",
      "Download PDF invoices and follow order progression from Confirmed → Dispatched → Delivered.",
      "Rate and review delivered harvests (1–5 stars) to build cooperative reputation.",
      "Receive automatic Refund Pending protection if storms or floods force an operator to cancel an open batch.",
    ],
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-16 py-12 sm:py-16">
      {/* Intro Hero */}
      <section className="kh-container">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-brand-500">
            About KrishiHaat · Direct Harvest Ledger
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Rebuilding Bangladesh&apos;s seasonal harvest trade around transparency
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            Every summer and winter, prized Rajshahi mangoes, Dinajpur lychees and
            Chinigura paddy, Satkhira Khalisha honey, and Chandpur river Hilsa pass
            through 3 to 4 layers of wholesale intermediaries before reaching city
            families. Farmers accept uncertain farm-gate prices while buyers pay steep
            markups for produce they cannot trace. KrishiHaat connects verified grower
            cooperatives straight to households before harvest day.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/batches" className="kh-btn-primary">
              <span>Explore Open Batches</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <Link href="/register" className="kh-btn-secondary">
              Register as Buyer or Operator
            </Link>
          </div>
        </div>
      </section>

      {/* Step-by-Step Guarantees */}
      <section className="border-y border-line bg-surface py-14">
        <div className="kh-container grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-line bg-canvas p-5">
            <ShieldCheck className="h-5 w-5 text-brand-500" strokeWidth={1.75} />
            <h2 className="mt-3 text-base font-semibold text-ink">
              Admin-Verified Farms
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              New operator accounts remain locked from posting until an administrator
              verifies cooperative identity and origin district.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-canvas p-5">
            <Scale className="h-5 w-5 text-brand-500" strokeWidth={1.75} />
            <h2 className="mt-3 text-base font-semibold text-ink">
              Atomic Kg Protection
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              Available kilograms decrement strictly after server-side SSLCommerz
              validation using atomic conditional updates—never overselling a batch.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-canvas p-5">
            <CreditCard className="h-5 w-5 text-brand-500" strokeWidth={1.75} />
            <h2 className="mt-3 text-base font-semibold text-ink">
              SSLCommerz Checkout
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              Totals are calculated strictly on the server (`kg × pricePerKg +
              deliveryCharge`) and validated via SSLCommerz Validation API.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-canvas p-5">
            <RefreshCcw className="h-5 w-5 text-brand-500" strokeWidth={1.75} />
            <h2 className="mt-3 text-base font-semibold text-ink">
              Crop Failure Safeguard
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              If cyclones, floods, or hailstorms damage an unpicked crop, cancelling the
              batch transitions all confirmed orders to Refund Pending automatically.
            </p>
          </div>
        </div>
      </section>

      {/* Role Workflows */}
      <section className="kh-container">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {WORKFLOW_ROLES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                className="rounded-2xl border border-line bg-surface p-6 sm:p-8"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <h2 className="text-lg font-semibold text-ink">{item.role}</h2>
                </div>
                <ul className="mt-5 space-y-3 text-sm text-ink-soft">
                  {item.points.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-subtle font-mono text-[11px] font-semibold text-ink">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
              <Truck className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h3 className="text-base font-semibold text-ink">
                Unsure which seasonal batch suits your household?
              </h3>
              <p className="mt-0.5 text-sm text-ink-soft">
                Ask our Gemini-powered Harvest Assistant to compare live prices,
                districts, and upcoming harvest dates.
              </p>
            </div>
          </div>
          <Link href="/ai-assistant" className="kh-btn-primary shrink-0">
            Open AI Harvest Assistant
          </Link>
        </div>
      </section>
    </div>
  );
}
