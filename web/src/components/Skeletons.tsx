export function TelemetryStripSkeleton() {
  return (
    <div
      className="grid grid-cols-2 lg:grid-cols-4 border-t border-[#23282e]"
      aria-label="Loading arena telemetry"
    >
      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="px-4 py-3.5 border-b lg:border-b-0 border-r border-[#23282e] last:border-r-0 space-y-2"
        >
          <div className="skeleton-bar h-2.5 w-24 rounded-[2px]" />
          <div className="skeleton-bar h-6 w-32 rounded-[2px]" />
        </div>
      ))}
    </div>
  );
}

export function TranscriptSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading attack transcript">
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="border border-[#23282e] bg-[#101215] p-4 rounded-[2px] space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="skeleton-bar h-3 w-40 rounded-[2px]" />
            <div className="skeleton-bar h-4 w-20 rounded-[2px]" />
          </div>
          <div className="skeleton-bar h-3.5 w-11/12 rounded-[2px]" />
          <div className="skeleton-bar h-12 w-full rounded-[2px]" />
        </div>
      ))}
    </div>
  );
}

export function LedgerSkeleton() {
  return (
    <div className="divide-y divide-[#23282e]" aria-label="Loading protocol ledger">
      {[0, 1, 2, 3, 4].map((idx) => (
        <div key={idx} className="px-4 py-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="skeleton-bar h-3 w-36 rounded-[2px]" />
            <div className="skeleton-bar h-2.5 w-14 rounded-[2px]" />
          </div>
          <div className="skeleton-bar h-3 w-3/4 rounded-[2px]" />
        </div>
      ))}
    </div>
  );
}

export function SettlementSkeleton() {
  return (
    <div
      className="border border-[#23282e] bg-[#131619] px-5 py-4 rounded-[2px] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      aria-label="Loading settlement state"
    >
      <div className="space-y-2">
        <div className="skeleton-bar h-3 w-48 rounded-[2px]" />
        <div className="skeleton-bar h-3.5 w-80 max-w-full rounded-[2px]" />
      </div>
      <div className="skeleton-bar h-10 w-60 rounded-[2px]" />
    </div>
  );
}
