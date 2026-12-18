import pytest
from dataset import load, normalize
from metrics import totals


def test_data():
    rows = load()
    assert len(rows) == 240
    assert len(list(normalize(rows[:1] * 2))) == 1
    s = totals(rows)
    assert (s["requests"], s["errors"], s["cost"]) == (44817354, 168255, 16860.28)
    assert s["rate"] == pytest.approx(100 * 168255 / 44817354)
    assert s["missing_latency"] == 2 and s["missing_cost"] == 1
    assert totals([])["rate"] is None
    with pytest.raises(ValueError):
        list(normalize([{}]))


def test_api(client):
    d = client.get(
        "/api/dashboard/?service=search&start=2026-10-30&end=2026-10-30"
    ).json()
    assert d["summary"]["requests"] == 276439
    assert d["summary"]["errors"] == 9911
    assert len(d["services"]) == len(d["daily"]) == 1
    assert "3.59%" in d["insights"][1]
    assert len(client.get("/api/services/").json()) == 8
    assert client.get("/api/daily/?end=2025-01-01").json() == []
    assert (
        client.get(
            "/api/summary/?service=search&start=2026-10-09&end=2026-10-09"
        ).json()["cost"]
        is None
    )
    assert client.post("/api/metrics/").status_code == 405


@pytest.mark.parametrize(
    "query",
    [
        "service=x",
        "start=2026-02-30",
        "start=2026-10-03&end=2026-10-01",
        "foo=x",
        "service=search&service=ledger",
        "start=",
    ],
)
def test_invalid(client, query):
    assert client.get("/api/dashboard/?" + query).status_code == 400


def test_coverage(client):
    data = client.get(
        "/api/dashboard/?service=web-gateway&start=2026-10-19&end=2026-10-19"
    ).json()
    assert not data["daily"]
    assert "no record for web-gateway" in data["insights"][0]
    assert "2 records for payments-api" in data["insights"][0]


def test_unavailable(client, monkeypatch):
    def broken():
        raise ValueError()

    monkeypatch.setattr("api.load", broken)
    assert client.get("/api/dashboard/").status_code == 503
