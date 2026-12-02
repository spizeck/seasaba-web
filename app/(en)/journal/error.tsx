"use client";

export default function JournalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="not-prose mx-auto max-w-2xl rounded-xl border border-border/60 bg-muted/20 p-6" role="alert">
      <h1 className="text-2xl font-semibold text-foreground">Journal articles are temporarily unavailable</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        The editorial service did not respond correctly. Please try again; the rest of the Sea Saba website is unaffected.
      </p>
      <button onClick={reset} className="mt-5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 focus-ring">
        Try again
      </button>
    </div>
  );
}
