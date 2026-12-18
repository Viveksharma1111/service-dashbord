import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Layers,
  TriangleAlert,
  DollarSign,
  Lightbulb,
  Server,
  RotateCcw,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { fetchDashboard, day, health, type Data, type Filters } from "./api";
import "./style.css";

const number = (n: number) => n.toLocaleString("en-US");
const usd = (n: number | null) =>
  n === null
    ? "—"
    : n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const percent = (n: number | null) => (n === null ? "—" : n.toFixed(2) + "%");
const initial = { service: "", start: "", end: "" };

function Results({ data }: { data: Data }) {
  const s = data.summary;
  if (!data.daily.length)
    return (
      <section>
        No observations match these filters.{" "}
        {data.insights.map((x) => (
          <p key={x}>{x}</p>
        ))}
      </section>
    );
  const cards = [
    {
      title: "Total requests",
      value: number(s.requests),
      Icon: Layers,
      note: data.daily.length + " days observed",
    },
    {
      title: "Error rate",
      value: percent(s.rate),
      Icon: TriangleAlert,
      note: number(s.errors) + " errors",
    },
    {
      title: "Known cost",
      value: usd(s.cost),
      Icon: DollarSign,
      note: s.missing_cost
        ? s.missing_cost + " cost excluded"
        : "All costs included",
    },
  ];
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(({ title, value, Icon, note }) => (
          <section className="card" key={title}>
            <i>
              <Icon size={21} />
            </i>
            {title}
            <strong>{value}</strong>
            <small>{note}</small>
          </section>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2.35fr_1fr]">
        <section className="min-w-0">
          <h2>
            Daily usage{" "}
            <small className="float-right flex items-center gap-2">
              <b className="dot" />
              Requests
            </small>
          </h2>
          <ResponsiveContainer width="100%" height={228}>
            <AreaChart
              data={data.daily}
              margin={{ top: 14, right: 22, bottom: 0, left: 0 }}
            >
              <defs>
                <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#635bff" stopOpacity=".27" />
                  <stop offset="100%" stopColor="#635bff" stopOpacity=".015" />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                strokeDasharray="4 4"
                stroke="#dee3ef"
              />
              <XAxis
                dataKey="date"
                tickFormatter={day}
                minTickGap={26}
                tickMargin={10}
              />
              <YAxis
                width={50}
                tickFormatter={(n) =>
                  Intl.NumberFormat("en", { notation: "compact" }).format(n)
                }
              />
              <Tooltip
                labelFormatter={(v) => day(String(v))}
                formatter={(v) => number(Number(v))}
              />
              <Area
                name="Requests"
                type="linear"
                dataKey="requests"
                fill="url(#fade)"
                stroke="#6056ec"
                strokeWidth={2.6}
                dot={data.daily.length < 3}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </section>
        <section>
          <h2>
            <Lightbulb />
            Operational insights
          </h2>
          {data.insights.map((x) => (
            <p key={x}>{x}</p>
          ))}
          {!!s.missing_latency && (
            <small>{s.missing_latency} missing latency readings</small>
          )}
        </section>
      </div>
      <section>
        <h2>
          <Server />
          Service performance <small>({data.services.length})</small>
        </h2>
        <div className="overflow-auto">
          <table>
            <thead>
              <tr>
                {[
                  "Service",
                  "Health",
                  "Requests",
                  "Errors",
                  "Error rate",
                  "Peak p95",
                  "Known cost",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.services.map((r) => (
                <tr key={r.service}>
                  <td>{r.service}</td>
                  <td>
                    <span className={health(r.rate)}>●  {health(r.rate)}</span>
                  </td>
                  <td>{number(r.requests)}</td>
                  <td>{number(r.errors)}</td>
                  <td>{percent(r.rate)}</td>
                  <td>
                    {r.peak_ms === null ? "—" : number(r.peak_ms) + " ms"}
                  </td>
                  <td>{usd(r.cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <small>
          Health by error rate · Healthy below 1% · Watch from 1% · Critical
          from 2%
        </small>
      </section>
    </>
  );
}

function App() {
  const [filters, set] = useState<Filters>(initial);
  const [data, save] = useState<Data>();
  const [loading, busy] = useState(true);
  const [error, fail] = useState("");
  function update(change: Partial<Filters>) {
    busy(true);
    fail("");
    set({ ...filters, ...change });
  }
  useEffect(() => {
    const c = new AbortController();
    fetchDashboard(filters, c.signal)
      .then((d) => {
        if (!c.signal.aborted) save(d);
      })
      .catch(() => {
        if (!c.signal.aborted)
          fail(
            "Could not load usage. Check the date range and API connection.",
          );
      })
      .finally(() => {
        if (!c.signal.aborted) busy(false);
      });
    return () => c.abort();
  }, [filters]);
  return (
    <>
      <header>
        <nav>
          <Activity /> Pulse <em /> Operations console
        </nav>
      </header>
      <main>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1>Service usage</h1>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Service"
              value={filters.service}
              onChange={(e) => update({ service: e.target.value })}
            >
              <option value="">All services</option>
              {data?.names.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            {(["start", "end"] as const).map((k) => (
              <input
                aria-label={k + " date"}
                key={k}
                type="date"
                min={data?.first}
                max={data?.last}
                value={
                  filters[k] || data?.[k === "start" ? "first" : "last"] || ""
                }
                onChange={(e) => update({ [k]: e.target.value })}
              />
            ))}
            <button title="Reset filters" onClick={() => update(initial)}>
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
        <div aria-live="polite" className="grid grid-cols-1 gap-4 min-w-0">
          {loading ? (
            <section>Loading usage…</section>
          ) : error ? (
            <section>
              {error} <button onClick={() => update({})}>Retry</button>
            </section>
          ) : (
            data && <Results data={data} />
          )}
        </div>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
