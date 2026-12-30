"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { apiRequest } from "../lib/api";
import { BANGLADESH_DISTRICTS, CROP_CATEGORIES } from "../lib/constants";
import BatchCard from "../components/BatchCard";
import { BatchGridSkeleton, EmptyState } from "../components/ui/Primitives";

function HarvestBatchesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "All";
  const urlDistrict = searchParams.get("district") || "All";
  const urlSort = searchParams.get("sort") || "newest";
  const urlPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [batches, setBatches] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  const updateUrlParams = useCallback(
    (updates, resetPage = true) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, val]) => {
        if (!val || val === "All" || (key === "sort" && val === "newest")) {
          params.delete(key);
        } else {
          params.set(key, String(val));
        }
      });

      if (resetPage) {
        params.set("page", "1");
      }

      const qs = params.toString();
      router.push(qs ? `/batches?${qs}` : "/batches", { scroll: false });
    },
    [router, searchParams]
  );

  // Debounce text search updates into URL search params
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlSearch.trim()) return;
    const timer = setTimeout(() => {
      updateUrlParams({ search: trimmed }, true);
    }, 320);
    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, updateUrlParams]);

  // Fetch server-side filtered, sorted, paginated batches
  useEffect(() => {
    let active = true;
    setLoading(true);

    (async () => {
      try {
        const qs = new URLSearchParams({
          page: String(urlPage),
          limit: "9",
        });
        if (urlSearch.trim()) qs.set("search", urlSearch.trim());
        if (urlCategory && urlCategory !== "All") qs.set("category", urlCategory);
        if (urlDistrict && urlDistrict !== "All") qs.set("district", urlDistrict);
        if (urlSort && urlSort !== "newest") qs.set("sort", urlSort);

        const res = await apiRequest(`/batches?${qs.toString()}`);
        if (active) {
          setBatches(Array.isArray(res?.batches) ? res.batches : []);
          setTotal(Number(res?.total) || 0);
          setTotalPages(Math.max(1, Number(res?.totalPages) || 1));
        }
      } catch {
        if (active) {
          setBatches([]);
          setTotal(0);
          setTotalPages(1);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [urlSearch, urlCategory, urlDistrict, urlSort, urlPage]);

  const hasActiveFilters =
    Boolean(urlSearch.trim()) ||
    urlCategory !== "All" ||
    urlDistrict !== "All" ||
    urlSort !== "newest";

  const handleResetFilters = () => {
    setSearchInput("");
    router.push("/batches");
  };

  const goToPage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    updateUrlParams({ page: nextPage }, false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="kh-container py-10 sm:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-brand-500">
            Open seasonal pre-orders
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Harvest Batches
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Browse verified cooperative lots across Bangladesh. Filter by crop
            category, origin district, price, or earliest harvest date.
          </p>
        </div>

        <div className="text-xs text-ink-muted tabular-nums">
          {loading ? (
            <span>Updating results...</span>
          ) : (
            <span>
              Showing <strong className="text-ink">{batches.length}</strong> of{" "}
              <strong className="text-ink">{total}</strong> open batches
            </span>
          )}
        </div>
      </div>

      {/* Unified Filter & Search Toolbar (Challenge 1) */}
      <div className="mt-6 rounded-2xl border border-line bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search Input */}
          <div className="relative lg:col-span-4">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search batch title or crop name..."
              className="kh-input pl-10"
              aria-label="Search harvest batches by title or crop name"
            />
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-3">
            <select
              value={urlCategory}
              onChange={(e) => updateUrlParams({ category: e.target.value }, true)}
              className="kh-select"
              aria-label="Filter by crop category"
            >
              <option value="All">All crop categories</option>
              {CROP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* District Filter */}
          <div className="lg:col-span-2">
            <select
              value={urlDistrict}
              onChange={(e) => updateUrlParams({ district: e.target.value }, true)}
              className="kh-select"
              aria-label="Filter by origin district"
            >
              <option value="All">All 64 districts</option>
              {BANGLADESH_DISTRICTS.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 lg:col-span-3">
            <div className="relative flex-1">
              <SlidersHorizontal
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.75}
              />
              <select
                value={urlSort}
                onChange={(e) => updateUrlParams({ sort: e.target.value }, true)}
                className="kh-select pl-8"
                aria-label="Sort harvest batches"
              >
                <option value="newest">Sort: Latest posted</option>
                <option value="harvest-asc">Harvest Date: Soonest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas text-ink-soft hover:bg-subtle hover:text-ink transition-colors"
                title="Reset all filters"
                aria-label="Reset all filters"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>

        {/* Category Quick Pills */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
          {["All", ...CROP_CATEGORIES].map((cat) => {
            const active = urlCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => updateUrlParams({ category: cat }, true)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-brand-500 text-white dark:text-[#09120B]"
                    : "bg-canvas text-ink-soft hover:bg-subtle hover:text-ink"
                }`}
              >
                {cat === "All" ? "All Crops" : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive 3 / 2 / 1 Grid */}
      <div className="mt-8">
        {loading ? (
          <BatchGridSkeleton count={9} />
        ) : batches.length === 0 ? (
          <EmptyState
            title="No harvest batches match these filters"
            description="Try clearing your search query or switching to a broader crop category or district."
            actionLabel="Reset filters"
            onAction={handleResetFilters}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, idx) => (
              <BatchCard key={batch._id} batch={batch} index={idx} />
            ))}
          </div>
        )}
      </div>

      {/* Server-Side Pagination (Challenge 3: 9 batches per page) */}
      {!loading && totalPages > 1 && (
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
          <p className="text-xs text-ink-muted tabular-nums">
            Page <strong className="text-ink">{urlPage}</strong> of{" "}
            <strong className="text-ink">{totalPages}</strong> ({total} open batches)
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goToPage(urlPage - 1)}
              disabled={urlPage <= 1}
              className="kh-btn-secondary px-3 py-2 text-xs disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const p = idx + 1;
              const isCurrent = p === urlPage;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => goToPage(p)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                    isCurrent
                      ? "bg-brand-500 text-white dark:text-[#09120B]"
                      : "border border-line bg-surface text-ink-soft hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => goToPage(urlPage + 1)}
              disabled={urlPage >= totalPages}
              className="kh-btn-secondary px-3 py-2 text-xs disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HarvestBatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="kh-container py-12">
          <BatchGridSkeleton count={9} />
        </div>
      }
    >
      <HarvestBatchesContent />
    </Suspense>
  );
}
