"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  PlusCircle,
  Pencil,
  Trash2,
  Truck,
  CheckCircle2,
  Ban,
  Users,
  Calendar,
  X,
} from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../../lib/api";
import { BANGLADESH_DISTRICTS } from "../../../lib/constants";
import { useAuth } from "../../../context/AuthContext";
import {
  ConfirmModal,
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../../components/ui/Primitives";

export default function OperatorMyBatchesPage() {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit modal state
  const [editBatch, setEditBatch] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    image: "",
    district: "Rajshahi",
    harvestDate: "",
    totalKg: "",
    pricePerKg: "",
    minOrderKg: "",
    deliveryCharge: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Confirmation modal state (Delete / Cancel / Status transition)
  const [confirmAction, setConfirmAction] = useState(null);
  const [processingAction, setProcessingAction] = useState(false);

  const loadBatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/operator/batches");
      setBatches(Array.isArray(res?.batches) ? res.batches : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load your batches.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  const openEditModal = (batch) => {
    setEditBatch(batch);
    setEditForm({
      title: batch.title || "",
      description: batch.description || "",
      image: batch.image || "",
      district: batch.district || "Rajshahi",
      harvestDate: batch.harvestDate
        ? new Date(batch.harvestDate).toISOString().split("T")[0]
        : "",
      totalKg: String(batch.totalKg || ""),
      pricePerKg: String(batch.pricePerKg || ""),
      minOrderKg: String(batch.minOrderKg || ""),
      deliveryCharge: String(batch.deliveryCharge || ""),
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editBatch) return;

    const soldKg = Math.max(0, (editBatch.totalKg || 0) - (editBatch.availableKg || 0));
    const nextTotal = Number(editForm.totalKg);

    if (!Number.isInteger(nextTotal) || nextTotal < Math.max(1, soldKg)) {
      toast.error(
        `Total Kg must be a whole number and cannot be lower than ${soldKg} kg already sold.`
      );
      return;
    }

    const nextMin = Number(editForm.minOrderKg);
    if (!Number.isInteger(nextMin) || nextMin <= 0 || nextMin > nextTotal) {
      toast.error(
        "Minimum order kg must be a positive whole number not exceeding Total Kg."
      );
      return;
    }

    const nextHarvestDate = new Date(editForm.harvestDate);
    if (Number.isNaN(nextHarvestDate.getTime()) || nextHarvestDate <= new Date()) {
      toast.error("Harvest date must be a valid future date.");
      return;
    }

    setSavingEdit(true);
    try {
      await apiRequest(`/batches/${editBatch._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: editForm.title.trim(),
          description: editForm.description.trim(),
          image: editForm.image.trim(),
          district: editForm.district,
          harvestDate: editForm.harvestDate,
          totalKg: nextTotal,
          pricePerKg: Number(editForm.pricePerKg),
          minOrderKg: Number(editForm.minOrderKg),
          deliveryCharge: Number(editForm.deliveryCharge),
        }),
      });
      toast.success("Harvest batch updated.");
      setEditBatch(null);
      loadBatches();
    } catch (err) {
      toast.error(err?.message || "Could not update batch.");
    } finally {
      setSavingEdit(false);
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction) return;
    setProcessingAction(true);

    try {
      if (confirmAction.type === "delete") {
        await apiRequest(`/batches/${confirmAction.batch._id}`, {
          method: "DELETE",
        });
        toast.success("Harvest batch deleted.");
      } else if (confirmAction.type === "status") {
        const res = await apiRequest(
          `/batches/${confirmAction.batch._id}/status`,
          {
            method: "PATCH",
            body: JSON.stringify({ status: confirmAction.targetStatus }),
          }
        );
        toast.success(
          res?.message ||
            `Batch marked as ${confirmAction.targetStatus} (${
              res?.affectedOrders || 0
            } order(s) updated).`
        );
      }
      setConfirmAction(null);
      loadBatches();
    } catch (err) {
      toast.error(err?.message || "Operation could not be completed.");
    } finally {
      setProcessingAction(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-brand-500">
            Cooperative Operations
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
            My Harvest Batches
          </h1>
          <p className="mt-0.5 text-sm text-ink-soft">
            Edit open lots, advance harvest fulfilment (Open → Dispatched →
            Delivered), or inspect buyer manifests.
          </p>
        </div>

        {user?.isVerified && (
          <Link
            href="/dashboard/operator/add-batch"
            className="kh-btn-primary self-start sm:self-auto py-2 text-xs"
          >
            <PlusCircle className="h-4 w-4" strokeWidth={1.75} />
            <span>Add a Batch</span>
          </Link>
        )}
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : batches.length === 0 ? (
        <EmptyState
          title="You have not posted any harvest batches yet"
          description={
            user?.isVerified
              ? "Create your first seasonal harvest batch to accept direct pre-orders."
              : "You can post batches once an administrator verifies your operator account."
          }
          actionLabel={user?.isVerified ? "Add a Batch" : null}
          actionHref={user?.isVerified ? "/dashboard/operator/add-batch" : null}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-subtle/40 text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3.5">Harvest Batch</th>
                  <th className="px-4 py-3.5">Crop</th>
                  <th className="px-4 py-3.5">Harvest Date</th>
                  <th className="px-4 py-3.5">Sold / Total Kg</th>
                  <th className="px-4 py-3.5 text-right">Price/Kg</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {batches.map((b) => {
                  const soldKg = Math.max(0, (b.totalKg || 0) - (b.availableKg || 0));
                  const pct =
                    b.totalKg > 0 ? Math.min(100, Math.round((soldKg / b.totalKg) * 100)) : 0;

                  return (
                    <tr key={b._id} className="hover:bg-subtle/35 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.image}
                            alt={b.title}
                            className="h-11 w-11 shrink-0 rounded-xl object-cover bg-subtle"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink max-w-[230px]">
                              {b.title}
                            </p>
                            <p className="text-xs text-ink-muted">{b.district}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-xs text-ink-soft">
                        {b.cropName}
                      </td>

                      <td className="px-4 py-4 text-xs text-ink-soft whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-harvest-500" />
                          {formatDate(b.harvestDate)}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="w-32">
                          <div className="flex justify-between font-mono text-xs text-ink tabular-nums">
                            <span>
                              {soldKg} / {b.totalKg} kg
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                            <div
                              className="h-full rounded-full bg-brand-500"
                              style={{ width: `${Math.max(soldKg > 0 ? 8 : 0, pct)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                        {formatBDT(b.pricePerKg)}
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge
                          status={
                            b.status === "open" && b.availableKg <= 0
                              ? "sold_out"
                              : b.status
                          }
                        />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {/* View Orders */}
                          <Link
                            href={`/dashboard/operator/my-batches/${b._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
                            title="View buyer order list"
                          >
                            <Users className="h-3.5 w-3.5" />
                            <span>Orders</span>
                          </Link>

                          {/* Open Batch Actions: Edit, Mark Dispatched, Cancel Batch */}
                          {b.status === "open" && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(b)}
                                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
                                title="Edit open batch"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({
                                    type: "status",
                                    targetStatus: "dispatched",
                                    batch: b,
                                    title: "Mark Batch as Dispatched?",
                                    description: `This moves "${b.title}" to Dispatched and updates all confirmed buyer orders to Dispatched.`,
                                    variant: "primary",
                                    confirmLabel: "Mark Dispatched",
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-sky-500/25 bg-sky-500/10 px-2.5 py-1.5 text-xs font-medium text-sky-700 dark:text-sky-300 hover:bg-sky-500/18 transition-colors"
                              >
                                <Truck className="h-3.5 w-3.5" />
                                <span>Dispatch</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({
                                    type: "status",
                                    targetStatus: "cancelled",
                                    batch: b,
                                    title: "Cancel Harvest Batch?",
                                    description: `Are you sure you want to cancel "${b.title}"? This action is final and cannot be undone.`,
                                    warningNote:
                                      "All confirmed paid orders for this batch will automatically move to Cancelled with payment status set to Refund Pending.",
                                    variant: "danger",
                                    confirmLabel: "Cancel Batch",
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-500/18 transition-colors"
                              >
                                <Ban className="h-3.5 w-3.5" />
                                <span>Cancel</span>
                              </button>
                            </>
                          )}

                          {/* Dispatched Batch Action: Mark Delivered */}
                          {b.status === "dispatched" && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({
                                  type: "status",
                                  targetStatus: "delivered",
                                  batch: b,
                                  title: "Mark Batch as Delivered?",
                                  description: `Confirming delivery marks "${b.title}" and all its dispatched buyer orders as Delivered.`,
                                  variant: "primary",
                                  confirmLabel: "Mark Delivered",
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-500/12 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Mark Delivered</span>
                            </button>
                          )}

                          {/* Delete (only when batch has no confirmed orders) */}
                          <button
                            type="button"
                            disabled={b.hasConfirmedOrders}
                            onClick={() =>
                              setConfirmAction({
                                type: "delete",
                                batch: b,
                                title: "Delete Harvest Batch?",
                                description: `Permanently delete "${b.title}"? This batch has no confirmed orders.`,
                                variant: "danger",
                                confirmLabel: "Delete Batch",
                              })
                            }
                            className="inline-flex items-center justify-center rounded-lg border border-line bg-canvas p-1.5 text-red-600 dark:text-red-400 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-30 transition-colors"
                            title={
                              b.hasConfirmedOrders
                                ? "Cannot delete a batch with confirmed orders"
                                : "Delete batch"
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Open Batch Modal */}
      {editBatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-ink">
                  Edit Open Harvest Batch
                </h3>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {editBatch.cropName} ·{" "}
                  {Math.max(0, editBatch.totalKg - editBatch.availableKg)} kg
                  already sold
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditBatch(null)}
                className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink">
                  Batch Title
                </label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="kh-input"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="kh-input resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    District
                  </label>
                  <select
                    value={editForm.district}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, district: e.target.value }))
                    }
                    className="kh-select"
                  >
                    {BANGLADESH_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    Harvest Date
                  </label>
                  <input
                    type="date"
                    min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                    value={editForm.harvestDate}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, harvestDate: e.target.value }))
                    }
                    className="kh-input"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    Image URL
                  </label>
                  <input
                    type="url"
                    value={editForm.image}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, image: e.target.value }))
                    }
                    className="kh-input"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    Total Kg (min{" "}
                    {Math.max(1, editBatch.totalKg - editBatch.availableKg)})
                  </label>
                  <input
                    type="number"
                    min={Math.max(1, editBatch.totalKg - editBatch.availableKg)}
                    step="1"
                    value={editForm.totalKg}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, totalKg: e.target.value }))
                    }
                    className="kh-input font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    Price/Kg (BDT)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editForm.pricePerKg}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, pricePerKg: e.target.value }))
                    }
                    className="kh-input font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    Min Order (kg)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={editForm.minOrderKg}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, minOrderKg: e.target.value }))
                    }
                    className="kh-input font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    Delivery (BDT)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editForm.deliveryCharge}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        deliveryCharge: e.target.value,
                      }))
                    }
                    className="kh-input font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditBatch(null)}
                  className="kh-btn-secondary py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="kh-btn-primary py-2 text-xs"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Delete / Status Transitions */}
      <ConfirmModal
        open={Boolean(confirmAction)}
        title={confirmAction?.title || ""}
        description={confirmAction?.description || ""}
        warningNote={confirmAction?.warningNote || null}
        variant={confirmAction?.variant || "danger"}
        confirmLabel={confirmAction?.confirmLabel || "Confirm"}
        loading={processingAction}
        onConfirm={executeConfirmedAction}
        onClose={() => !processingAction && setConfirmAction(null)}
      />
    </div>
  );
}
