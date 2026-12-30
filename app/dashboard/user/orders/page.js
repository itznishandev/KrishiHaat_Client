"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Download, Star, Calendar, X, ExternalLink } from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../../lib/api";
import { downloadOrderInvoicePdf } from "../../../lib/invoicePdf";
import {
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../../components/ui/Primitives";

const ORDER_FILTERS = [
  { key: "All", label: "All" },
  { key: "confirmed", label: "Confirmed" },
  { key: "dispatched", label: "Dispatched" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "failed", label: "Failed" },
];

export default function MyOrdersPage() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review modal state
  const [reviewOrder, setReviewOrder] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs =
        statusFilter !== "All"
          ? `?status=${encodeURIComponent(statusFilter)}`
          : "";
      const res = await apiRequest(`/orders/my${qs}`);
      setOrders(Array.isArray(res?.orders) ? res.orders : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openReviewModal = (ord) => {
    setReviewOrder(ord);
    setRating(ord.rating || 5);
    setReviewComment(ord.reviewComment || "");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewOrder) return;
    if (!reviewComment.trim() || reviewComment.trim().length < 3) {
      toast.error("Please write a short comment about your delivered harvest.");
      return;
    }

    setSubmittingReview(true);
    try {
      await apiRequest(`/orders/${reviewOrder._id}/review`, {
        method: "PATCH",
        body: JSON.stringify({
          rating,
          reviewComment: reviewComment.trim(),
        }),
      });
      toast.success("Harvest rating & review saved!");
      setReviewOrder(null);
      loadOrders();
    } catch (err) {
      toast.error(err?.message || "Could not submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-brand-500">Buyer Workspace</p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
            My Orders
          </h1>
          <p className="mt-0.5 text-sm text-ink-soft">
            Track your pre-ordered harvest allocations, download invoices, and rate
            delivered produce.
          </p>
        </div>
        <Link href="/batches" className="kh-btn-primary self-start sm:self-auto py-2 text-xs">
          New Pre-Order
        </Link>
      </div>

      {/* Unified Status Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-surface p-3">
        {ORDER_FILTERS.map((f) => {
          const active = statusFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setStatusFilter(f.key)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-brand-500 text-white dark:text-[#09120B]"
                  : "text-ink-soft hover:bg-subtle hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : orders.length === 0 ? (
        <EmptyState
          title={
            statusFilter === "All"
              ? "You have not placed any harvest orders yet"
              : `No ${statusFilter} orders found`
          }
          description="Explore open seasonal batches across Bangladesh to reserve farm-direct produce."
          actionLabel={statusFilter === "All" ? "Browse Harvests" : "Show All Orders"}
          actionHref={statusFilter === "All" ? "/batches" : null}
          onAction={statusFilter !== "All" ? () => setStatusFilter("All") : null}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-subtle/40 text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3.5">Harvest Batch</th>
                  <th className="px-4 py-3.5">Farm Cooperative</th>
                  <th className="px-4 py-3.5 text-right">Kg</th>
                  <th className="px-4 py-3.5 text-right">Total Amount</th>
                  <th className="px-4 py-3.5">Harvest Date</th>
                  <th className="px-4 py-3.5">Order Status</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="hover:bg-subtle/35 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={order.image}
                          alt={order.cropName}
                          className="h-11 w-11 shrink-0 rounded-xl object-cover bg-subtle"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/batches/${order.batchId}`}
                            className="inline-flex items-center gap-1 font-medium text-ink hover:text-brand-500 max-w-[240px]"
                          >
                            <span className="truncate">{order.batchTitle}</span>
                            <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                          </Link>
                          <p className="font-mono text-[11px] text-ink-muted">
                            {order.tranId}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs text-ink-soft">
                      <p className="font-medium text-ink">{order.farmName}</p>
                      <p className="text-ink-muted">{order.deliveryDistrict}</p>
                    </td>

                    <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                      {order.quantityKg} kg
                    </td>

                    <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                      {formatBDT(order.totalAmount)}
                    </td>

                    <td className="px-4 py-4 text-xs text-ink-soft whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-harvest-500" />
                        {formatDate(order.harvestDate)}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={order.status} />
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={order.paymentStatus} />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {(order.paymentStatus === "paid" ||
                          order.paymentStatus === "refund_pending") && (
                          <button
                            type="button"
                            onClick={() => {
                              downloadOrderInvoicePdf(order);
                              toast.success("Invoice PDF downloaded.");
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
                            title="Download PDF Invoice"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>PDF</span>
                          </button>
                        )}

                        {order.status === "delivered" && (
                          <button
                            type="button"
                            onClick={() => openReviewModal(order)}
                            className="inline-flex items-center gap-1 rounded-lg border border-brand-500/25 bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-500 hover:bg-brand-100/60 transition-colors"
                          >
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            <span>{order.rating ? `${order.rating}★` : "Review"}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Rating & Review Modal for Delivered Orders */}
      {reviewOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-ink">
                  Rate Delivered Harvest
                </h3>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {reviewOrder.batchTitle} · {reviewOrder.farmName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewOrder(null)}
                className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-ink">
                  Star Rating (1–5)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                        rating >= num
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-500"
                          : "border-line bg-canvas text-ink-muted"
                      }`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          rating >= num ? "fill-amber-500 text-amber-500" : ""
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-text"
                  className="mb-1.5 block text-xs font-medium text-ink"
                >
                  Your Review
                </label>
                <textarea
                  id="review-text"
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how fresh the harvest arrived, packing quality, and taste..."
                  className="kh-input resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewOrder(null)}
                  className="kh-btn-secondary py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="kh-btn-primary py-2 text-xs"
                >
                  {submittingReview ? "Publishing..." : "Save Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
