"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  Sparkles,
  Upload,
  PlusCircle,
  Check,
} from "lucide-react";
import { apiRequest, formatBDT, uploadImageToImgBB } from "../../../lib/api";
import { BANGLADESH_DISTRICTS } from "../../../lib/constants";
import { useAuth } from "../../../context/AuthContext";

export default function AddBatchPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [crops, setCrops] = useState([]);
  const [loadingCrops, setLoadingCrops] = useState(true);

  const [cropId, setCropId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [district, setDistrict] = useState(user?.district || "Rajshahi");
  const [harvestDate, setHarvestDate] = useState("");
  const [totalKg, setTotalKg] = useState("500");
  const [pricePerKg, setPricePerKg] = useState("120");
  const [minOrderKg, setMinOrderKg] = useState("5");
  const [deliveryCharge, setDeliveryCharge] = useState("120");

  // AI Batch Advisor state
  const [aiKeywords, setAiKeywords] = useState(
    "naturally matured, zero carbide, ventilated crate packing"
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPriceBenchmark, setAiPriceBenchmark] = useState(null);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Set default future harvest date (+15 days)
  useEffect(() => {
    const d = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000);
    setHarvestDate(d.toISOString().split("T")[0]);
  }, []);

  useEffect(() => {
    if (user?.district && BANGLADESH_DISTRICTS.includes(user.district)) {
      setDistrict(user.district);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest("/crops?activeOnly=true");
        if (active && Array.isArray(res?.crops)) {
          setCrops(res.crops);
          if (res.crops.length > 0) {
            setCropId(res.crops[0]._id);
            setImage(res.crops[0].image || "");
          }
        }
      } catch (err) {
        if (active) toast.error(err?.message || "Could not load active crops.");
      } finally {
        if (active) setLoadingCrops(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const selectedCrop = crops.find((c) => c._id === cropId) || null;

  const handleCropChange = (nextCropId) => {
    setCropId(nextCropId);
    const found = crops.find((c) => c._id === nextCropId);
    if (found && !image) {
      setImage(found.image || "");
    } else if (found && crops.some((c) => c.image === image)) {
      setImage(found.image || "");
    }
  };

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Batch photo uploaded to ImgBB.");
    } catch (err) {
      toast.error(err?.message || "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRunAiAdvisor = async () => {
    if (!selectedCrop) {
      toast.error("Please choose a crop first.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await apiRequest("/ai/operator-assist", {
        method: "POST",
        body: JSON.stringify({
          cropId: selectedCrop._id,
          cropName: selectedCrop.name,
          category: selectedCrop.category,
          district,
          harvestDate,
          keywords: aiKeywords,
        }),
      });

      if (res?.suggestion) {
        if (res.suggestion.suggestedTitle) setTitle(res.suggestion.suggestedTitle);
        if (res.suggestion.description) setDescription(res.suggestion.description);
        setAiPriceBenchmark(res.suggestion);
        toast.success("Gemini AI generated title, description, and fair price range!");
      }
    } catch (err) {
      toast.error(
        err?.message ||
          "AI advisor could not respond right now. You can fill the fields manually."
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Block Add Batch page until operator is verified
  if (!user?.isVerified) {
    return (
      <div className="mx-auto my-10 max-w-xl rounded-2xl border border-amber-500/30 bg-surface p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
          <AlertTriangle className="h-6 w-6" strokeWidth={1.75} />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-ink">
          Verification Required to Post Batches
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Your account is waiting for admin verification. You can create batches
          after you are verified.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard/operator" className="kh-btn-primary">
            Back to Overview
          </Link>
          <Link href="/dashboard/profile" className="kh-btn-secondary">
            Complete Farm Profile
          </Link>
        </div>
      </div>
    );
  }

  const minTomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const handleSubmit = async (e) => {
    e.preventDefault();

    const numTotal = Number(totalKg);
    const numPrice = Number(pricePerKg);
    const numMin = Number(minOrderKg);
    const numDelivery = Number(deliveryCharge);
    const pickedDate = new Date(harvestDate);

    if (!cropId) {
      toast.error("Please choose an active crop.");
      return;
    }
    if (!title.trim() || title.trim().length < 5) {
      toast.error("Batch title must be at least 5 characters.");
      return;
    }
    if (!description.trim() || description.trim().length < 15) {
      toast.error("Please provide at least 15 characters describing quality and packing.");
      return;
    }
    if (!image.trim()) {
      toast.error("Please upload or paste a batch image URL.");
      return;
    }
    if (Number.isNaN(pickedDate.getTime()) || pickedDate <= new Date()) {
      toast.error("Harvest date must be in the future.");
      return;
    }
    if (!Number.isInteger(numTotal) || numTotal <= 0) {
      toast.error("Total Kg must be a positive whole number.");
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      toast.error("Price per Kg must be a positive number.");
      return;
    }
    if (!Number.isInteger(numMin) || numMin <= 0 || numMin > numTotal) {
      toast.error("Minimum Order Kg must be a positive whole number not exceeding Total Kg.");
      return;
    }
    if (!Number.isFinite(numDelivery) || numDelivery <= 0) {
      toast.error("Delivery Charge must be a positive number.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/batches", {
        method: "POST",
        body: JSON.stringify({
          cropId,
          title: title.trim(),
          description: description.trim(),
          image: image.trim(),
          district,
          harvestDate,
          totalKg: numTotal,
          pricePerKg: numPrice,
          minOrderKg: numMin,
          deliveryCharge: numDelivery,
        }),
      });
      toast.success("Harvest batch published with Open status!");
      router.push("/dashboard/operator/my-batches");
    } catch (err) {
      toast.error(err?.message || "Could not create harvest batch.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-medium text-brand-500">Verified Operator</p>
        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
          Add a Harvest Batch
        </h1>
        <p className="mt-0.5 text-sm text-ink-soft">
          List an upcoming harvest from an active crop. Available kilograms start
          equal to Total Kg and decrease only after validated SSLCommerz payments.
        </p>
      </div>

      {/* Gemini AI Batch Description & Fair Price Advisor */}
      <div className="rounded-2xl border border-brand-500/25 bg-surface p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
              <Sparkles className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">
                AI Batch Description Writer & Fair Price Advisor
              </h2>
              <p className="text-xs text-ink-soft">
                Enter a few orchard keywords to draft your listing and benchmark BDT/kg
                rates against live KrishiHaat batches.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRunAiAdvisor}
            disabled={aiLoading || loadingCrops}
            className="kh-btn-secondary shrink-0 py-2 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-500" />
            <span>{aiLoading ? "Drafting with Gemini..." : "Generate with AI"}</span>
          </button>
        </div>

        <div className="mt-3.5">
          <input
            type="text"
            value={aiKeywords}
            onChange={(e) => setAiKeywords(e.target.value)}
            placeholder="Keywords: e.g. 30-year orchard, chemical-free, morning harvest, cushioned crate..."
            className="kh-input text-xs"
          />
        </div>

        {aiPriceBenchmark && (
          <div className="mt-3.5 flex flex-col justify-between gap-3 rounded-xl border border-line bg-canvas p-3.5 text-xs sm:flex-row sm:items-center">
            <div>
              <p className="font-medium text-ink">
                Suggested Farm-Direct Rate:{" "}
                <strong className="font-mono text-brand-500">
                  {formatBDT(aiPriceBenchmark.recommendedPricePerKg)}/kg
                </strong>{" "}
                <span className="text-ink-muted">
                  (Platform range: {formatBDT(aiPriceBenchmark.rangeMin)} –{" "}
                  {formatBDT(aiPriceBenchmark.rangeMax)}/kg)
                </span>
              </p>
              <p className="mt-0.5 text-ink-soft">
                {aiPriceBenchmark.pricingRationale}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setPricePerKg(String(aiPriceBenchmark.recommendedPricePerKg));
                toast.info(
                  `Applied ${formatBDT(aiPriceBenchmark.recommendedPricePerKg)}/kg.`
                );
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 font-medium text-brand-500 hover:bg-brand-100/70 transition-colors"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Apply Price</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Add Batch Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-line bg-surface p-6 space-y-5"
      >
        {/* Read-only Operator Identity from Session */}
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-canvas p-4 sm:grid-cols-3">
          <div>
            <label className="block text-[11px] font-medium text-ink-muted">
              Operator Name (Session)
            </label>
            <p className="mt-0.5 text-sm font-medium text-ink">{user.name}</p>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-ink-muted">
              Operator Email (Session)
            </label>
            <p className="mt-0.5 truncate text-sm font-medium text-ink">
              {user.email}
            </p>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-ink-muted">
              Farm / Cooperative
            </label>
            <p className="mt-0.5 text-sm font-medium text-ink">
              {user.farmName || `${user.name}'s Farm`}
            </p>
          </div>
        </div>

        {/* Crop, District, Harvest Date */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="batch-crop"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Active Crop *
            </label>
            <select
              id="batch-crop"
              value={cropId}
              onChange={(e) => handleCropChange(e.target.value)}
              className="kh-select"
              disabled={loadingCrops}
              required
            >
              {crops.length === 0 && (
                <option value="">No active crops available</option>
              )}
              {crops.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="batch-district"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Origin District *
            </label>
            <select
              id="batch-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="kh-select"
              required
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
              htmlFor="batch-date"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Expected Harvest Date *
            </label>
            <input
              id="batch-date"
              type="date"
              min={minTomorrow}
              value={harvestDate}
              onChange={(e) => setHarvestDate(e.target.value)}
              className="kh-input"
              required
            />
          </div>
        </div>

        {/* Batch Title */}
        <div>
          <label
            htmlFor="batch-title"
            className="mb-1.5 block text-xs font-medium text-ink"
          >
            Batch Title *
          </label>
          <input
            id="batch-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Rajshahi Himsagar Mango, early orchard harvest"
            className="kh-input"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="batch-desc"
            className="mb-1.5 block text-xs font-medium text-ink"
          >
            Farm, Quality & Packing Details *
          </label>
          <textarea
            id="batch-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe orchard origin, chemical-free ripening, grading, and transit crate packing..."
            className="kh-input resize-none"
            required
          />
        </div>

        {/* Numeric Weighbridge Parameters */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="batch-totalkg"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Total Capacity (kg) *
            </label>
            <input
              id="batch-totalkg"
              type="number"
              min="1"
              step="1"
              value={totalKg}
              onChange={(e) => setTotalKg(e.target.value)}
              className="kh-input font-mono tabular-nums"
              required
            />
          </div>

          <div>
            <label
              htmlFor="batch-price"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Price per Kg (BDT) *
            </label>
            <input
              id="batch-price"
              type="number"
              min="1"
              step="1"
              value={pricePerKg}
              onChange={(e) => setPricePerKg(e.target.value)}
              className="kh-input font-mono tabular-nums"
              required
            />
          </div>

          <div>
            <label
              htmlFor="batch-minkg"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Minimum Order (kg) *
            </label>
            <input
              id="batch-minkg"
              type="number"
              min="1"
              step="1"
              value={minOrderKg}
              onChange={(e) => setMinOrderKg(e.target.value)}
              className="kh-input font-mono tabular-nums"
              required
            />
          </div>

          <div>
            <label
              htmlFor="batch-delivery"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Delivery Charge (BDT) *
            </label>
            <input
              id="batch-delivery"
              type="number"
              min="1"
              step="1"
              value={deliveryCharge}
              onChange={(e) => setDeliveryCharge(e.target.value)}
              className="kh-input font-mono tabular-nums"
              required
            />
          </div>
        </div>

        {/* Batch Image URL + ImgBB Upload */}
        <div>
          <label
            htmlFor="batch-img"
            className="mb-1.5 block text-xs font-medium text-ink"
          >
            Batch Photo (ImgBB upload or image URL) *
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              id="batch-img"
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://..."
              className="kh-input flex-1"
              required
            />
            <label className="kh-btn-secondary shrink-0 cursor-pointer py-2.5 text-xs">
              <Upload className="h-4 w-4" strokeWidth={1.75} />
              <span>{uploadingImage ? "Uploading..." : "Upload Photo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFile}
                className="hidden"
                disabled={uploadingImage}
              />
            </label>
          </div>
          {image && (
            <div className="mt-3 flex items-center gap-3">
              <img
                src={image}
                alt="Batch preview"
                className="h-16 w-24 rounded-xl object-cover border border-line bg-subtle"
              />
              <span className="text-xs text-ink-muted">
                Preview of batch cover image
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
          <Link href="/dashboard/operator/my-batches" className="kh-btn-secondary">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || uploadingImage || crops.length === 0}
            className="kh-btn-primary"
          >
            <PlusCircle className="h-4 w-4" strokeWidth={1.75} />
            <span>
              {submitting ? "Publishing Batch..." : "Publish Harvest Batch"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
