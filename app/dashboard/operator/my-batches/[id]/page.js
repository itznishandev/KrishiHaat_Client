"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  ShoppingBag,
  Scale,
  PackageOpen,
  Wallet,
  Phone,
  MapPin,
} from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../../../lib/api";
import KpiCard from "../../../../components/dashboard/KpiCard";
import {
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../../../components/ui/Primitives";

export default function OperatorBatchOrdersPage({ params }) {
  const unwrapped = use(params);
  const batchId = unwrapped?.id;

  const [batch, setBatch] = useState(null);
  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!batchId) return;
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const res = await apiRequest(`/batches/${batchId}/orders`);
        if (active) {
          setBatch(res?.batch || null);
          setSummary(res?.summary || null);
          setOrders(Array.isArray(res?.orders) ? res.orders : []);
        }
      } catch (err) {
        if (active) toast.error(err?.message || "Failed to load batch orders.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [batchId]);

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/operator/my-batches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-brand-500 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        <span>Back to My Batches</span>
      </Link>

      {batch && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <img
              src={batch.image}
              alt={batch.title}
              className="h-14 w-14 rounded-xl object-cover bg-subtle"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-semibold text-ink">{batch.title}</h1>
                <StatusBadge status={batch.status} />
              </div>
              <p className="mt-0.5 text-xs text-ink-soft">
                {batch.cropName} · Harvest on {formatDate(batch.harvestDate)} ·{" "}
                {formatBDT(batch.pricePerKg)}/kg
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Orders"
          value={(summary?.totalOrders || 0).toLocaleString("en-IN")}
          note="Buyer pre-orders"
          icon={ShoppingBag}
        />
        <KpiCard
          label="Total Kg Sold"
          value={`${(summary?.totalKgSold || 0).toLocaleString("en-IN")} kg`}
          note="Confirmed allocations"
          icon={Scale}
        />
        <KpiCard
          label="Kg Left"
          value={`${(summary?.kgLeft || 0).toLocaleString("en-IN")} kg`}
          note="Remaining capacity"
          icon={PackageOpen}
        />
        <KpiCard
          label="Batch Revenue"
          value={formatBDT(summary?.revenue || 0)}
          note="Validated payments"
          icon={Wallet}
          isHero
        />
      </div>

      {/* Buyer Manifest Table */}
      {loading ? (
        <TableSkeleton rows={5} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No buyer orders recorded for this batch yet"
          description="As buyers complete SSLCommerz pre-orders, their delivery details and quantities appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-base font-semibold text-ink">
              Buyer Delivery Manifest ({orders.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-subtle/40 text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3.5">Buyer</th>
                  <th className="px-4 py-3.5">Phone</th>
                  <th className="px-4 py-3.5">Delivery District & Address</th>
                  <th className="px-4 py-3.5 text-right">Quantity</th>
                  <th className="px-4 py-3.5 text-right">Amount</th>
                  <th className="px-4 py-3.5">Order Status</th>
                  <th className="px-5 py-3.5">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-subtle/35 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink">{ord.buyerName}</p>
                      <p className="text-xs text-ink-muted">{ord.buyerEmail}</p>
                    </td>

                    <td className="px-4 py-4 text-xs text-ink-soft whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="h-3 w-3 text-ink-muted" />
                        {ord.buyerPhone}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-xs text-ink-soft max-w-[260px]">
                      <p className="inline-flex items-center gap-1 font-medium text-ink">
                        <MapPin className="h-3 w-3 text-brand-500" />
                        {ord.deliveryDistrict}
                      </p>
                      <p className="mt-0.5 text-ink-muted">{ord.deliveryAddress}</p>
                    </td>

                    <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                      {ord.quantityKg} kg
                    </td>

                    <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                      {formatBDT(ord.totalAmount)}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={ord.status} />
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={ord.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
