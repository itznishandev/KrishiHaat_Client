"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  PlusCircle,
  Pencil,
  Trash2,
  Power,
  Upload,
  X,
  Sprout,
} from "lucide-react";
import { apiRequest, uploadImageToImgBB } from "../../../lib/api";
import { CROP_CATEGORIES } from "../../../lib/constants";
import {
  ConfirmModal,
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../../components/ui/Primitives";

const EMPTY_FORM = {
  name: "",
  category: "Fruit",
  season: "",
  image: "",
  description: "",
  isActive: true,
};

export default function AdminManageCropsPage() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCrops = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/crops");
      setCrops(Array.isArray(res?.crops) ? res.crops : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load crops.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCrops();
  }, [loadCrops]);

  const openAddModal = () => {
    setEditingCrop(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (crop) => {
    setEditingCrop(crop);
    setForm({
      name: crop.name || "",
      category: crop.category || "Fruit",
      season: crop.season || "",
      image: crop.image || "",
      description: crop.description || "",
      isActive: Boolean(crop.isActive),
    });
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setForm((p) => ({ ...p, image: url }));
      toast.success("Crop image uploaded.");
    } catch (err) {
      toast.error(err?.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.season.trim() || !form.image.trim()) {
      toast.error("Please fill in name, season, and image URL.");
      return;
    }
    if (form.description.trim().length < 10) {
      toast.error("Please enter a short description of at least 10 characters.");
      return;
    }

    setSaving(true);
    try {
      if (editingCrop) {
        await apiRequest(`/crops/${editingCrop._id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: form.name.trim(),
            category: form.category,
            season: form.season.trim(),
            image: form.image.trim(),
            description: form.description.trim(),
            isActive: form.isActive,
          }),
        });
        toast.success(`Updated "${form.name.trim()}".`);
      } else {
        await apiRequest("/crops", {
          method: "POST",
          body: JSON.stringify({
            name: form.name.trim(),
            category: form.category,
            season: form.season.trim(),
            image: form.image.trim(),
            description: form.description.trim(),
            isActive: form.isActive,
          }),
        });
        toast.success(`Added "${form.name.trim()}" to master crop catalog.`);
      }
      setModalOpen(false);
      loadCrops();
    } catch (err) {
      toast.error(err?.message || "Could not save crop.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (crop) => {
    try {
      const nextActive = !crop.isActive;
      await apiRequest(`/crops/${crop._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextActive }),
      });
      toast.success(
        nextActive
          ? `"${crop.name}" activated for new batches.`
          : `"${crop.name}" deactivated.`
      );
      loadCrops();
    } catch (err) {
      toast.error(err?.message || "Status update failed.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/crops/${deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      loadCrops();
    } catch (err) {
      toast.error(
        err?.message ||
          "Cannot delete a crop that is referenced by existing harvest batches."
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-brand-500">Master Data Catalog</p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
            Manage Crops
          </h1>
          <p className="mt-0.5 text-sm text-ink-soft">
            Create, edit, activate, or deactivate master crops. Crops used by any
            harvest batch cannot be deleted.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="kh-btn-primary self-start sm:self-auto py-2 text-xs"
        >
          <PlusCircle className="h-4 w-4" strokeWidth={1.75} />
          <span>Add Crop</span>
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : crops.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title="No crops in master catalog"
          description="Add your first seasonal crop so verified operators can create harvest batches."
          actionLabel="Add First Crop"
          onAction={openAddModal}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-subtle/40 text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3.5">Crop</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Season</th>
                  <th className="px-4 py-3.5 text-right">Batches</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {crops.map((crop) => (
                  <tr
                    key={crop._id}
                    className="hover:bg-subtle/35 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={crop.image}
                          alt={crop.name}
                          className="h-11 w-11 shrink-0 rounded-xl object-cover bg-subtle"
                        />
                        <div className="min-w-0 max-w-xs">
                          <p className="font-medium text-ink">{crop.name}</p>
                          <p className="truncate text-xs text-ink-muted">
                            {crop.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs text-ink-soft">
                      {crop.category}
                    </td>

                    <td className="px-4 py-4 text-xs text-ink-soft">
                      {crop.season}
                    </td>

                    <td className="px-4 py-4 text-right font-mono text-xs text-ink tabular-nums">
                      {crop.batchCount || 0}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge
                        status={crop.isActive ? "active" : "inactive"}
                      />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(crop)}
                          className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleActive(crop)}
                          className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
                          title={
                            crop.isActive ? "Deactivate crop" : "Activate crop"
                          }
                        >
                          <Power className="h-3.5 w-3.5" />
                          <span>{crop.isActive ? "Deactivate" : "Activate"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(crop)}
                          className="inline-flex items-center justify-center rounded-lg border border-line bg-canvas p-1.5 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete crop"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Crop Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-line bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-semibold text-ink">
                {editingCrop ? `Edit ${editingCrop.name}` : "Add New Master Crop"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    Crop Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Fazli Mango"
                    className="kh-input"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value }))
                    }
                    className="kh-select"
                  >
                    {CROP_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink">
                    Harvest Season *
                  </label>
                  <input
                    type="text"
                    value={form.season}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, season: e.target.value }))
                    }
                    placeholder="e.g. June to August"
                    className="kh-input"
                    required
                  />
                </div>

                <div className="flex items-end pb-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, isActive: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-line accent-brand-500"
                    />
                    <span>Active for new batches</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink">
                  Image URL or ImgBB Upload *
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, image: e.target.value }))
                    }
                    placeholder="https://..."
                    className="kh-input flex-1"
                    required
                  />
                  <label className="kh-btn-secondary shrink-0 cursor-pointer py-2 text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? "..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink">
                  Short Description *
                </label>
                <textarea
                  rows={3}
                  minLength={10}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Describe variety characteristics, aroma, and regional growing belt..."
                  className="kh-input resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="kh-btn-secondary py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="kh-btn-primary py-2 text-xs"
                >
                  {saving ? "Saving..." : editingCrop ? "Update Crop" : "Add Crop"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Crop Confirmation */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name || ""}"?`}
        description="Crops referenced by any harvest batch cannot be deleted and must be deactivated instead."
        warningNote={
          deleteTarget?.batchCount > 0
            ? `Note: ${deleteTarget.batchCount} batch(es) currently use this crop.`
            : null
        }
        confirmLabel="Delete Crop"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
