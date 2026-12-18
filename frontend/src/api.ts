export type Stats = {
  requests: number;
  errors: number;
  rate: number | null;
  cost: number | null;
  missing_cost: number;
  peak_ms: number | null;
  missing_latency: number;
};
export type Data = {
  names: string[];
  first: string;
  last: string;
  summary: Stats;
  daily: (Stats & { date: string })[];
  services: (Stats & { service: string })[];
  insights: string[];
};
export type Filters = { service: string; start: string; end: string };
export async function fetchDashboard(
  filters: Filters,
  signal: AbortSignal,
): Promise<Data> {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v) params.set(k, v);
  const response = await fetch("/api/dashboard/?" + params, { signal });
  if (!response.ok)
    throw Error(
      response.status === 400
        ? "Check the service and date range."
        : "Usage data unavailable.",
    );
  return response.json();
}
export function health(rate: number | null) {
  return rate === null
    ? "Unknown"
    : rate >= 2
      ? "Critical"
      : rate >= 1
        ? "Watch"
        : "Healthy";
}
export const day = (date: string) =>
  new Date(date + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
