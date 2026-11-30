export default function JournalLoading() {
  return (
    <div className="max-w-6xl animate-pulse" role="status" aria-label="Loading Journal">
      <div className="h-4 w-32 rounded bg-muted" />
      <div className="mt-4 h-10 max-w-xl rounded bg-muted" />
      <div className="mt-4 h-6 max-w-2xl rounded bg-muted" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="overflow-hidden rounded-2xl border border-border/50">
            <div className="aspect-[16/9] bg-muted" />
            <div className="space-y-3 p-5">
              <div className="h-3 w-24 rounded bg-muted" />
              <div className="h-6 rounded bg-muted" />
              <div className="h-4 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
