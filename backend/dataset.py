import json
import re
from datetime import date
from decimal import Decimal
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[1] / "service-usage.json"


def normalize(rows):
    if not isinstance(rows, list):
        raise ValueError
    seen = set()
    for row in rows:
        if not isinstance(row, dict) or set(row) != {
            "date",
            "service",
            "region",
            "requests",
            "errors",
            "p95_ms",
            "cost_usd",
        }:
            raise ValueError
        day = date.fromisoformat(row["date"])
        if day.isoformat() != row["date"]:
            raise ValueError
        for key in ("service", "region"):
            if not re.fullmatch("[a-zA-Z0-9-]{1,64}", row[key]):
                raise ValueError
        for key in ("requests", "errors", "p95_ms"):
            value = row[key]
            if key == "p95_ms" and value is None:
                continue
            if type(value) != int or not 0 <= value <= 10**12:
                raise ValueError
        if row["errors"] > row["requests"]:
            raise ValueError
        cost = row["cost_usd"]
        if (
            type(cost) not in (int, Decimal)
            or abs(cost) > 10**12
            or Decimal(cost).as_tuple().exponent < -2
        ):
            raise ValueError
        identity = tuple(sorted(row.items()))
        if identity in seen:
            continue
        seen.add(identity)
        yield dict(
            row, service=row["service"].lower(), cost_usd=cost if cost >= 0 else None
        )


def load():
    with SOURCE.open("rb") as f:
        data = f.read(2_000_001)
    if len(data) > 2_000_000:
        raise ValueError
    return list(normalize(json.loads(data, parse_float=Decimal)))
