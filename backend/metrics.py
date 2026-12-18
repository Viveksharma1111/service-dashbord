from collections import defaultdict


def totals(rows):
    requests = sum(r["requests"] for r in rows)
    errors = sum(r["errors"] for r in rows)
    costs = [r["cost_usd"] for r in rows if r["cost_usd"] is not None]
    latency = [r["p95_ms"] for r in rows if r["p95_ms"] is not None]
    return dict(
        requests=requests,
        errors=errors,
        rate=100 * errors / requests if requests else None,
        cost=float(sum(costs)) if costs else None,
        missing_cost=len(rows) - len(costs),
        peak_ms=max(latency, default=None),
        missing_latency=len(rows) - len(latency),
    )


def grouped(rows, key):
    groups = defaultdict(list)
    for row in rows:
        groups[row[key]].append(row)
    return [{key: name, **totals(group)} for name, group in sorted(groups.items())]


def dashboard(rows):
    services = sorted(grouped(rows, "service"), key=lambda s: -s["requests"])
    daily = grouped(rows, "date")
    insights = []
    if daily:
        peak = max(daily, key=lambda d: d["requests"])
        insights.append(
            f"{peak['date']} had the highest volume at {peak['requests']:,} requests."
        )
        worst = max(rows, key=lambda r: r["errors"] / max(1, r["requests"]))
        if worst["errors"]:
            insights.append(
                f"{worst['service']} recorded the highest single-row error rate of {100 * worst['errors'] / worst['requests']:.2f}% on {worst['date']}."
            )
    return dict(summary=totals(rows), daily=daily, services=services, insights=insights)


def coverage_notes(rows, filters):
    """Compare selected days against the dataset's observed service roster."""
    counts = defaultdict(lambda: defaultdict(int))
    names = {row["service"] for row in rows}
    for row in rows:
        if filters.get("start", "") <= row["date"] <= filters.get("end", "9999-12-31"):
            counts[row["date"]][row["service"]] += 1
    for day, observed in sorted(counts.items()):
        missing = names - observed.keys()
        repeated = {name for name, count in observed.items() if count > 1}
        affected = missing | repeated
        if not affected or (
            "service" in filters and filters["service"] not in affected
        ):
            continue
        notes = [f"{observed[name]} records for {name}" for name in sorted(repeated)]
        notes.extend(f"no record for {name}" for name in sorted(missing))
        yield f"{day} needs review. " + ", ".join(notes).capitalize() + "."
