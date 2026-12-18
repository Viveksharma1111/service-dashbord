import { test, expect, vi } from "vitest";
import { health, day, fetchDashboard } from "./api";
test("health boundaries", () =>
  expect([null, 0, 1, 2].map(health)).toEqual([
    "Unknown",
    "Healthy",
    "Watch",
    "Critical",
  ]));
test("UTC calendar day", () => expect(day("2026-10-01")).toBe("Oct 1"));
test("filters, cancellation signal and API errors", async () => {
  const signal = new AbortController().signal;
  const mock = vi.fn().mockResolvedValue({ ok: false, status: 400 });
  vi.stubGlobal("fetch", mock);
  await expect(
    fetchDashboard({ service: "search", start: "2026-10-01", end: "" }, signal),
  ).rejects.toThrow();
  expect(mock).toHaveBeenCalledWith(
    "/api/dashboard/?service=search&start=2026-10-01",
    { signal },
  );
  vi.unstubAllGlobals();
});
