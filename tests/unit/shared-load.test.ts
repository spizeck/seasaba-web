import { expect, it, vi } from "vitest";
import { createSharedLoader } from "@/lib/public-diving/shared-load";

function setup(maxEntries = 8) {
  let time = 0;
  const load = createSharedLoader<string>({ ttlMs: 1000, maxEntries, now: () => time });
  return { load, advance: (ms: number) => (time += ms) };
}

it("coalesces concurrent calls and reuses the result until the TTL passes", async () => {
  const { load, advance } = setup();
  const run = vi.fn(async () => "dives");
  const [a, b] = await Promise.all([load("all", run), load("all", run)]);
  expect([a, b]).toEqual(["dives", "dives"]);
  await load("all", run);
  expect(run).toHaveBeenCalledTimes(1);
  advance(1001);
  await load("all", run);
  expect(run).toHaveBeenCalledTimes(2);
});

it("never caches a failure", async () => {
  const { load } = setup();
  const run = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue("ok");
  await expect(load("all", run)).rejects.toThrow("down");
  await expect(load("all", run)).resolves.toBe("ok");
  expect(run).toHaveBeenCalledTimes(2);
});

it("caps the number of retained entries", async () => {
  const { load } = setup(2);
  const run = vi.fn(async () => "x");
  await load("a", run);
  await load("b", run);
  await load("c", run);
  await load("a", run);
  expect(run).toHaveBeenCalledTimes(4);
});
