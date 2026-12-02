import "server-only";

/**
 * Per-instance reuse of identical public Dive Log loads. Concurrent callers
 * with the same key share one in-flight promise, and a settled result is
 * reused until `ttlMs` passes, so a burst of anonymous calls on a warm
 * instance costs one load. Failures are never reused. Keys come from a
 * bounded set (ranges, known site ids), and `maxEntries` caps memory anyway.
 */
export function createSharedLoader<T>({
  ttlMs,
  maxEntries,
  now = Date.now,
}: {
  ttlMs: number;
  maxEntries: number;
  now?: () => number;
}) {
  const entries = new Map<string, { promise: Promise<T>; expiresAt: number }>();

  return function load(key: string, run: () => Promise<T>): Promise<T> {
    const existing = entries.get(key);
    if (existing && existing.expiresAt > now()) return existing.promise;
    entries.delete(key);

    const entry = { promise: run(), expiresAt: Number.POSITIVE_INFINITY };
    entries.set(key, entry);
    while (entries.size > maxEntries) {
      const oldest = entries.keys().next().value;
      if (oldest === undefined) break;
      entries.delete(oldest);
    }
    entry.promise.then(
      () => {
        entry.expiresAt = now() + ttlMs;
      },
      () => {
        if (entries.get(key) === entry) entries.delete(key);
      }
    );
    return entry.promise;
  };
}
