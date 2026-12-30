"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, Upload, UserCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { uploadImageToImgBB } from "../../lib/api";
import { BANGLADESH_DISTRICTS } from "../../lib/constants";
import { StatusBadge } from "../../components/ui/Primitives";

export default function SharedProfilePage() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setImage(user.image || "");
      setPhone(user.phone || "");
      setDistrict(
        BANGLADESH_DISTRICTS.includes(user.district) ? user.district : "Dhaka"
      );
      setAddress(user.address || "");
      setFarmName(user.farmName || "");
    }
  }, [user]);

  if (!user) return null;

  const handlePhotoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Photo uploaded. Click Save Profile to apply.");
    } catch (err) {
      toast.error(err?.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    if (!phone.trim()) {
      toast.error("Phone number is required.");
      return;
    }
    if (user.role === "operator" && !farmName.trim()) {
      toast.error("Farm / Cooperative name is required for operators.");
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        image: image.trim(),
        phone: phone.trim(),
        district,
        address: address.trim(),
        ...(user.role === "operator" ? { farmName: farmName.trim() } : {}),
      });
      toast.success("Profile updated across navbar and dashboard!");
    } catch (err) {
      toast.error(err?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const initials = (name || user.name || "K")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-medium text-brand-500">Account Settings</p>
        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
          My Profile
        </h1>
        <p className="mt-0.5 text-sm text-ink-soft">
          Update your contact details, district, and profile photo. Email and role
          are read-only.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-line bg-surface p-6 sm:p-8 space-y-6"
      >
        {/* Top Avatar & Role Summary */}
        <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {image ? (
              <img
                src={image}
                alt={name}
                className="h-16 w-16 rounded-2xl object-cover border border-line bg-subtle"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 text-lg font-semibold text-white dark:text-[#09120B]">
                {initials || <UserCircle className="h-8 w-8" />}
              </span>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-ink">{user.name}</h2>
                <StatusBadge status={user.role} />
                {user.role === "operator" && (
                  <StatusBadge
                    status={user.isVerified ? "verified" : "unverified"}
                  />
                )}
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">{user.email}</p>
            </div>
          </div>

          <label className="kh-btn-secondary self-start sm:self-auto cursor-pointer py-2 text-xs">
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{uploading ? "Uploading..." : "Upload Photo (ImgBB)"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoFile}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>

        {/* Read-only Email & Role */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">
              Email Address (Read-only)
            </label>
            <input
              type="email"
              value={user.email}
              readOnly
              disabled
              className="kh-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">
              Account Role (Read-only)
            </label>
            <input
              type="text"
              value={user.role.toUpperCase()}
              readOnly
              disabled
              className="kh-input"
            />
          </div>
        </div>

        {/* Editable Fields */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-name"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Full Name *
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="kh-input"
              required
            />
          </div>

          <div>
            <label
              htmlFor="prof-phone"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Phone Number *
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="kh-input"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-district"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              District (64 Districts) *
            </label>
            <select
              id="prof-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="kh-select"
            >
              {BANGLADESH_DISTRICTS.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prof-img"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Photo URL
            </label>
            <input
              id="prof-img"
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://..."
              className="kh-input"
            />
          </div>
        </div>

        {user.role === "operator" && (
          <div>
            <label
              htmlFor="prof-farm"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Farm / Cooperative Group Name *
            </label>
            <input
              id="prof-farm"
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              placeholder="e.g. Barind Orchard Collective"
              className="kh-input"
              required
            />
          </div>
        )}

        <div>
          <label
            htmlFor="prof-address"
            className="mb-1.5 block text-xs font-medium text-ink"
          >
            {user.role === "operator" ? "Farm Address" : "Delivery Address"}
          </label>
          <textarea
            id="prof-address"
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House / Orchard, Road, Thana / Upazila..."
            className="kh-input resize-none"
          />
        </div>

        <div className="flex justify-end border-t border-line pt-4">
          <button
            type="submit"
            disabled={saving || uploading}
            className="kh-btn-primary"
          >
            <Save className="h-4 w-4" strokeWidth={1.75} />
            <span>{saving ? "Saving Profile..." : "Save Profile"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
