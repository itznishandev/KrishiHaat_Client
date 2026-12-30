"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Scale,
  Truck,
  ShieldCheck,
  Store,
  User,
  Sparkles,
  Star,
  Minus,
  Plus,
  CreditCard,
  ChefHat,
  Info,
} from "lucide-react";
import {
  apiRequest,
  formatBDT,
  formatDate,
  getDaysUntilHarvest,
} from "../../lib/api";
import { BANGLADESH_DISTRICTS } from "../../lib/constants";
import { useAuth } from "../../context/AuthContext";
import { StatusBadge } from "../../components/ui/Primitives";
import NotFoundPage from "../../not-found";

export default function BatchDetailsPage({ params }) {
  const unwrapped = use(params);
  const batchId = unwrapped?.id;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [batch, setBatch] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [farmRating, setFarmRating] = useState({ average: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Pre-order form state
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [quantityKg, setQuantityKg] = useState(5);
  const [buyerPhone, setBuyerPhone] = useState("");
  const [deliveryDistrict, setDeliveryDistrict] = useState("Dhaka");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [qtyError, setQtyError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // AI Storage & Recipe Tips state
  const [aiTips, setAiTips] = useState(null);
  const [tipsLoading, setTipsLoading] = useState(false);
  const [tipsError, setTipsError] = useState("");

  useEffect(() => {
    if (!batchId) return;
    let active = true;
    setLoading(true);
    setNotFound(false);

    (async () => {
      try {
        const res = await apiRequest(`/batches/${batchId}`);
        if (active && res?.batch) {
          setBatch(res.batch);
          setReviews(Array.isArray(res.reviews) ? res.reviews : []);
          setFarmRating(res.farmRating || { average: 0, totalReviews: 0 });
          setQuantityKg(Math.max(1, Number(res.batch.minOrderKg) || 1));
        } else if (active) {
          setNotFound(true);
        }
      } catch (err) {
        if (active) {
          if (err?.status === 404) {
            setNotFound(true);
          } else {
            toast.error(err?.message || "Failed to load harvest batch.");
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [batchId]);

  // Pre-fill buyer delivery fields from profile
  useEffect(() => {
    if (user) {
      if (user.phone) setBuyerPhone(user.phone);
      if (user.district && BANGLADESH_DISTRICTS.includes(user.district)) {
        setDeliveryDistrict(user.district);
      }
      if (user.address) setDeliveryAddress(user.address);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="kh-container py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 animate-pulse">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-[380px] rounded-2xl bg-subtle" />
            <div className="h-8 w-2/3 rounded bg-subtle" />
            <div className="h-24 rounded-2xl bg-subtle" />
          </div>
          <div className="lg:col-span-5">
            <div className="h-[420px] rounded-2xl bg-subtle" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !batch) {
    return <NotFoundPage />;
  }

  const totalKg = Math.max(1, Number(batch.totalKg) || 1);
  const availableKg = Math.max(0, Number(batch.availableKg) || 0);
  const soldKg = Math.max(0, totalKg - availableKg);
  const soldPercent = Math.min(100, Math.round((soldKg / totalKg) * 100));
  const minOrderKg = Math.max(1, Number(batch.minOrderKg) || 1);
  const pricePerKg = Number(batch.pricePerKg) || 0;
  const deliveryCharge = Number(batch.deliveryCharge) || 0;
  const harvestDaysLeft = getDaysUntilHarvest(batch.harvestDate);
  const harvestPassed = new Date(batch.harvestDate) <= new Date();
  const soldOut = availableKg <= 0;
  const insufficientRemaining = availableKg > 0 && availableKg < minOrderKg;

  // Determine exact pre-order eligibility & disabled reason
  let blockReason = "";
  if (batch.status !== "open") {
    blockReason = `Batch status is ${batch.status} — pre-orders are closed.`;
  } else if (harvestPassed) {
    blockReason = "The expected harvest date has passed — pre-orders are closed.";
  } else if (soldOut) {
    blockReason = "Sold Out — 0 kg remaining in this harvest batch.";
  } else if (insufficientRemaining) {
    blockReason = `Only ${availableKg} kg left (below ${minOrderKg} kg minimum order).`;
  }

  const parsedQty = Number(quantityKg);
  const safeQtyForPreview =
    Number.isFinite(parsedQty) && parsedQty > 0 ? Math.floor(parsedQty) : minOrderKg;
  const produceSubtotal = safeQtyForPreview * pricePerKg;
  const liveTotalAmount = produceSubtotal + deliveryCharge;

  const validateQuantityInput = (val) => {
    const num = Number(val);
    if (!Number.isInteger(num) || num <= 0) {
      setQtyError("Quantity must be a whole number of kg.");
      return false;
    }
    if (num < minOrderKg) {
      setQtyError(`Minimum order for this batch is ${minOrderKg} kg.`);
      return false;
    }
    if (num > availableKg) {
      setQtyError(`Maximum available capacity is ${availableKg} kg.`);
      return false;
    }
    setQtyError("");
    return true;
  };

  const handleQuantityChange = (nextVal) => {
    setQuantityKg(nextVal);
    validateQuantityInput(nextVal);
  };

  const handleStartPreOrderClick = () => {
    if (!user) {
      toast.info("Please log in as a buyer to place a pre-order.");
      router.push(`/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`);
      return;
    }
    setShowOrderForm(true);
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!validateQuantityInput(quantityKg)) {
      toast.error("Please enter a valid whole-number quantity in kg.");
      return;
    }
    if (!buyerPhone.trim() || buyerPhone.trim().length < 7) {
      toast.error("Please enter a valid phone number.");
      return;
    }
    if (!deliveryAddress.trim() || deliveryAddress.trim().length < 5) {
      toast.error("Please enter your full delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          batchId: batch._id,
          quantityKg: Number(quantityKg),
          buyerPhone: buyerPhone.trim(),
          deliveryDistrict,
          deliveryAddress: deliveryAddress.trim(),
        }),
      });

      if (res?.gatewayUrl) {
        toast.success("Order created! Redirecting to SSLCommerz payment...");
        window.location.assign(res.gatewayUrl);
        return;
      }
      throw new Error("Payment gateway URL was not returned.");
    } catch (err) {
      toast.error(err?.message || "Could not initiate pre-order payment.");
      setSubmitting(false);
    }
  };

  const handleLoadAiTips = async () => {
    setTipsLoading(true);
    setTipsError("");
    try {
      const res = await apiRequest("/ai/tips", {
        method: "POST",
        body: JSON.stringify({ batchId: batch._id }),
      });
      if (res?.tips) {
        setAiTips(res.tips);
      } else {
        setTipsError("Could not generate tips right now. Please try again.");
      }
    } catch (err) {
      setTipsError(
        err?.message ||
          "AI assistant is temporarily busy or free-tier quota was reached."
      );
    } finally {
      setTipsLoading(false);
    }
  };

  return (
    <div className="kh-container py-8 sm:py-12">
      {/* Contextual Back Link */}
      <Link
        href="/batches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-brand-500 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        <span>Back to Harvest Batches</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left 7 Columns: Photo, Details, Operator Summary, AI Tips, Reviews */}
        <div className="space-y-6 lg:col-span-7">
          {/* Main Batch Photo */}
          <div className="relative overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="relative h-72 w-full sm:h-[380px] bg-subtle">
              <img
                src={batch.image}
                alt={batch.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                <span className="rounded-xl bg-surface/95 px-3 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur-sm">
                  {batch.cropName} · {batch.category}
                </span>
                <StatusBadge status={soldOut ? "sold_out" : batch.status} />
              </div>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1 font-medium text-ink-soft">
                  <MapPin className="h-3.5 w-3.5 text-brand-500" />
                  <span>Grown in {batch.district}</span>
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 font-medium text-ink-soft">
                  <Calendar className="h-3.5 w-3.5 text-harvest-500" />
                  <span>
                    Harvest on {formatDate(batch.harvestDate)}
                    {harvestDaysLeft > 0 ? ` (in ${harvestDaysLeft} days)` : ""}
                  </span>
                </span>
                {farmRating.totalReviews > 0 && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-ink">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      <span>
                        {farmRating.average} ({farmRating.totalReviews} reviews)
                      </span>
                    </span>
                  </>
                )}
              </div>

              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {batch.title}
              </h1>

              <p className="mt-3.5 text-sm leading-relaxed text-ink-soft whitespace-pre-line">
                {batch.description}
              </p>

              {/* Weighbridge Specs Grid */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-line bg-canvas p-3.5">
                  <span className="text-xs text-ink-muted">Price per kg</span>
                  <p className="mt-1 text-base font-semibold text-ink tabular-nums">
                    {formatBDT(pricePerKg)}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3.5">
                  <span className="text-xs text-ink-muted">Minimum order</span>
                  <p className="mt-1 text-base font-semibold text-ink tabular-nums">
                    {minOrderKg} kg
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3.5">
                  <span className="text-xs text-ink-muted">Delivery charge</span>
                  <p className="mt-1 text-base font-semibold text-ink tabular-nums">
                    {formatBDT(deliveryCharge)}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3.5">
                  <span className="text-xs text-ink-muted">Harvest date</span>
                  <p className="mt-1 text-sm font-semibold text-ink tabular-nums">
                    {formatDate(batch.harvestDate)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Verified Operator Cooperative Summary */}
          <div className="rounded-2xl border border-line bg-surface p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
                  <Store className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-ink">
                      {batch.farmName}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Verified Cooperative</span>
                    </span>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-soft">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-ink-muted" />
                      <span>Operator: {batch.operatorName}</span>
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-ink-muted" />
                      <span>{batch.district} District</span>
                    </span>
                  </p>
                </div>
              </div>

              {farmRating.totalReviews > 0 && (
                <div className="rounded-xl border border-line bg-canvas px-3.5 py-2 text-right">
                  <div className="inline-flex items-center gap-1 text-sm font-semibold text-ink tabular-nums">
                    <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                    <span>{farmRating.average} / 5.0</span>
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    {farmRating.totalReviews} delivered buyer rating(s)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* AI Storage & Recipe Tips Feature (Google Gemini Server Module) */}
          <div className="rounded-2xl border border-line bg-surface p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
                  <Sparkles className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-ink">
                    AI Storage & Recipe Guide for {batch.cropName}
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    Tailored Bangladeshi home-preservation steps and traditional kitchen
                    ideas powered by Gemini AI.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLoadAiTips}
                disabled={tipsLoading}
                className="kh-btn-secondary shrink-0 py-2 text-xs"
              >
                <ChefHat className="h-4 w-4 text-brand-500" strokeWidth={1.75} />
                <span>
                  {tipsLoading
                    ? "Thinking..."
                    : aiTips
                      ? "Refresh AI Tips"
                      : "Generate Tips"}
                </span>
              </button>
            </div>

            {tipsError && (
              <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300">
                {tipsError}
              </div>
            )}

            {tipsLoading && (
              <div className="mt-4 space-y-2.5 animate-pulse">
                <div className="h-4 w-3/4 rounded bg-subtle" />
                <div className="h-16 rounded-xl bg-subtle" />
              </div>
            )}

            {aiTips && !tipsLoading && (
              <div className="mt-5 space-y-4 border-t border-line pt-4">
                <p className="text-sm font-medium text-ink">
                  {aiTips.storageHeadline}
                </p>

                <ul className="space-y-2 text-xs leading-relaxed text-ink-soft">
                  {(aiTips.storageSteps || []).map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-50 font-mono text-[10px] font-semibold text-brand-500">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>

                {aiTips.freshnessCheck && (
                  <div className="rounded-xl bg-canvas px-3.5 py-2.5 text-xs text-ink-soft">
                    <strong className="font-semibold text-ink">
                      Freshness check:{" "}
                    </strong>
                    {aiTips.freshnessCheck}
                  </div>
                )}

                {Array.isArray(aiTips.recipes) && aiTips.recipes.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {aiTips.recipes.map((r, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-line bg-canvas p-3.5"
                      >
                        <p className="text-xs font-semibold text-ink">{r.name}</p>
                        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                          {r.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Buyer Reviews Section (Optional Requirement: Rating & Review) */}
          <div className="rounded-2xl border border-line bg-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">
                Delivered Buyer Reviews ({reviews.length})
              </h2>
              {batch.reviewCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  <span>{batch.averageRating} average</span>
                </span>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="mt-3 text-xs text-ink-muted">
                Reviews unlock once this harvest batch is picked and delivered to
                pre-order households.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-line">
                {reviews.map((rev) => (
                  <div key={rev._id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-medium text-ink">
                          {rev.buyerName}
                        </span>
                        <span className="ml-2 text-xs text-ink-muted">
                          {rev.deliveryDistrict} · {rev.quantityKg} kg order
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: rev.rating || 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                      {rev.reviewComment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Columns: Sticky Capacity Progress & Pre-Order Checkout Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-line bg-surface p-6">
            {/* Capacity Progress Bar */}
            <div>
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-semibold text-ink tabular-nums">
                    {formatBDT(pricePerKg)}
                  </span>
                  <span className="text-xs text-ink-muted"> / kg</span>
                </div>
                <span className="font-mono text-xs text-ink-soft tabular-nums">
                  +{formatBDT(deliveryCharge)} flat delivery
                </span>
              </div>

              <div className="mt-5 rounded-xl border border-line bg-canvas p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">Harvest Allocation</span>
                  <span className="font-mono font-semibold text-brand-500 tabular-nums">
                    {availableKg.toLocaleString("en-IN")} /{" "}
                    {totalKg.toLocaleString("en-IN")} kg left
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-subtle">
                  <div
                    className={`h-full rounded-full transition-all ${
                      soldOut ? "bg-rose-500" : "bg-brand-500"
                    }`}
                    style={{ width: `${Math.max(soldOut ? 100 : 6, soldPercent)}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted tabular-nums">
                  <span>{soldKg.toLocaleString("en-IN")} kg pre-ordered</span>
                  <span>{soldPercent}% reserved</span>
                </div>
              </div>
            </div>

            {/* Pre-Order Eligibility & Form */}
            <div className="mt-6">
              {blockReason ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-line bg-subtle px-4 py-3 text-sm font-medium text-ink-muted"
                  >
                    {soldOut ? "Sold Out" : "Pre-order Unavailable"}
                  </button>
                  <p className="flex items-start gap-2 rounded-xl bg-canvas p-3 text-xs text-ink-soft">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-harvest-500" />
                    <span>{blockReason}</span>
                  </p>
                </div>
              ) : authLoading ? (
                <div className="h-11 w-full animate-pulse rounded-xl bg-subtle" />
              ) : user && user.role !== "user" ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-line bg-subtle px-4 py-3 text-sm font-medium text-ink-muted"
                  >
                    Pre-order Now
                  </button>
                  <p className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                    <Info className="h-4 w-4 shrink-0" />
                    <span>Only buyers can place orders.</span>
                  </p>
                </div>
              ) : !user ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-line bg-canvas p-4 text-xs space-y-1.5">
                    <div className="flex justify-between text-ink-soft">
                      <span>Sample order ({minOrderKg} kg minimum)</span>
                      <span className="tabular-nums">
                        {minOrderKg} × {formatBDT(pricePerKg)}
                      </span>
                    </div>
                    <div className="flex justify-between text-ink-soft">
                      <span>Flat delivery charge</span>
                      <span className="tabular-nums">{formatBDT(deliveryCharge)}</span>
                    </div>
                    <div className="flex justify-between border-t border-line pt-2 text-sm font-semibold text-ink">
                      <span>Estimated Total</span>
                      <span className="tabular-nums">
                        {formatBDT(minOrderKg * pricePerKg + deliveryCharge)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleStartPreOrderClick}
                    className="kh-btn-primary w-full py-3"
                  >
                    <Scale className="h-4 w-4" strokeWidth={1.75} />
                    <span>Pre-order Now</span>
                  </button>
                  <p className="text-center text-xs text-ink-muted">
                    You will be asked to log in and returned right to this batch.
                  </p>
                </div>
              ) : !showOrderForm ? (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setShowOrderForm(true)}
                    className="kh-btn-primary w-full py-3"
                  >
                    <Scale className="h-4 w-4" strokeWidth={1.75} />
                    <span>Pre-order Now</span>
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-xs text-ink-muted">
                    <CreditCard className="h-3.5 w-3.5 text-brand-500" />
                    <span>Instant confirmation via SSLCommerz Sandbox</span>
                  </p>
                </div>
              ) : (
                <form onSubmit={handleOrderSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink-soft">
                        Buyer Name
                      </label>
                      <input
                        type="text"
                        value={user.name}
                        readOnly
                        disabled
                        className="kh-input text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ink-soft">
                        Email
                      </label>
                      <input
                        type="email"
                        value={user.email}
                        readOnly
                        disabled
                        className="kh-input text-xs"
                      />
                    </div>
                  </div>

                  {/* Quantity Selector */}
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label
                        htmlFor="order-qty"
                        className="text-xs font-medium text-ink"
                      >
                        Quantity (kg)
                      </label>
                      <span className="text-[11px] text-ink-muted tabular-nums">
                        Min {minOrderKg} kg · Max {availableKg} kg
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleQuantityChange(Math.max(minOrderKg, safeQtyForPreview - 1))
                        }
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:bg-subtle"
                        aria-label="Decrease kg"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <input
                        id="order-qty"
                        type="number"
                        step="1"
                        min={minOrderKg}
                        max={availableKg}
                        value={quantityKg}
                        onChange={(e) => handleQuantityChange(e.target.value)}
                        className="kh-input text-center font-mono font-semibold tabular-nums"
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleQuantityChange(
                            Math.min(availableKg, safeQtyForPreview + 1)
                          )
                        }
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:bg-subtle"
                        aria-label="Increase kg"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    {qtyError && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {qtyError}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="order-phone"
                        className="mb-1 block text-xs font-medium text-ink"
                      >
                        Phone Number
                      </label>
                      <input
                        id="order-phone"
                        type="tel"
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="kh-input"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="order-district"
                        className="mb-1 block text-xs font-medium text-ink"
                      >
                        Delivery District
                      </label>
                      <select
                        id="order-district"
                        value={deliveryDistrict}
                        onChange={(e) => setDeliveryDistrict(e.target.value)}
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
                  </div>

                  <div>
                    <label
                      htmlFor="order-address"
                      className="mb-1 block text-xs font-medium text-ink"
                    >
                      Delivery Address
                    </label>
                    <textarea
                      id="order-address"
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="House, Road, Area / Thana..."
                      className="kh-input resize-none"
                      required
                    />
                  </div>

                  {/* Live Price Summary */}
                  <div className="rounded-xl border border-brand-500/25 bg-brand-50/40 p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-ink-soft">
                      <span>
                        {safeQtyForPreview} kg × {formatBDT(pricePerKg)}
                      </span>
                      <span className="font-mono font-medium text-ink tabular-nums">
                        {formatBDT(produceSubtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-ink-soft">
                      <span>Flat delivery charge</span>
                      <span className="font-mono font-medium text-ink tabular-nums">
                        {formatBDT(deliveryCharge)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-brand-500/20 pt-2 text-sm font-semibold text-ink">
                      <span>Total Payable</span>
                      <span className="font-mono text-base text-brand-500 tabular-nums">
                        {formatBDT(liveTotalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowOrderForm(false)}
                      disabled={submitting}
                      className="kh-btn-secondary py-2.5 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || Boolean(qtyError)}
                      className="kh-btn-primary flex-1 py-2.5"
                    >
                      <CreditCard className="h-4 w-4" strokeWidth={1.75} />
                      <span>
                        {submitting
                          ? "Connecting SSLCommerz..."
                          : `Pay ${formatBDT(liveTotalAmount)}`}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="mt-5 flex items-start gap-2 border-t border-line pt-4 text-[11px] leading-relaxed text-ink-muted">
              <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
              <span>
                Dispatched within 24 hours of harvest on{" "}
                {formatDate(batch.harvestDate)}. Protected by KrishiHaat Refund
                Pending guarantee if extreme weather cancels picking.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
