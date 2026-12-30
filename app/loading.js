export default function GlobalLoading() {
  return (
    <div className="kh-container flex min-h-[62vh] flex-col items-center justify-center py-16">
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex h-12 w-12 items-center justify-center">
          <span className="absolute inset-0 rounded-2xl border-2 border-brand-500/20" />
          <span className="h-12 w-12 animate-spin rounded-2xl border-2 border-transparent border-t-brand-500" />
          <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-ink">Loading harvest ledger</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            Fetching live cooperative inventory...
          </p>
        </div>
      </div>
    </div>
  );
}
