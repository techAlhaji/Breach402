export function VaultRailSkeleton() {
  return (
    <div className="p-5 space-y-6" aria-label="Loading vault status">
      <div className="flex justify-center py-3">
        <div className="skeleton-bar h-24 w-24 rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="skeleton-bar h-3 w-24 rounded-[2px]" />
        <div className="skeleton-bar h-10 w-44 rounded-[2px]" />
      </div>
      <div className="space-y-2 pt-3 border-t border-[rgba(242,239,233,0.08)]">
        <div className="skeleton-bar h-3 w-full rounded-[2px]" />
        <div className="skeleton-bar h-2 w-full rounded-[2px]" />
      </div>
      <div className="space-y-2 pt-3 border-t border-[rgba(242,239,233,0.08)]">
        <div className="skeleton-bar h-3 w-3/4 rounded-[2px]" />
        <div className="skeleton-bar h-3 w-5/6 rounded-[2px]" />
      </div>
    </div>
  );
}

export function ConversationSkeleton() {
  return (
    <div className="p-6 space-y-5 max-w-3xl mx-auto" aria-label="Loading arena conversation">
      {[0, 1].map((idx) => (
        <div key={idx} className="space-y-3">
          <div className="flex justify-end">
            <div className="skeleton-bar h-14 w-3/4 rounded-[3px]" />
          </div>
          <div className="skeleton-bar h-20 w-5/6 rounded-[3px]" />
        </div>
      ))}
    </div>
  );
}

export function TapeSkeleton() {
  return (
    <div className="divide-y divide-[rgba(242,239,233,0.08)]" aria-label="Loading protocol tape">
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <div key={idx} className="px-4 py-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="skeleton-bar h-3 w-28 rounded-[2px]" />
            <div className="skeleton-bar h-2.5 w-12 rounded-[2px]" />
          </div>
          <div className="skeleton-bar h-3 w-4/5 rounded-[2px]" />
        </div>
      ))}
    </div>
  );
}
