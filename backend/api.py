from django.urls import path
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response
from dataset import load
from metrics import dashboard, coverage_notes


class Filters(serializers.Serializer):
    service = serializers.CharField(
        required=False, max_length=64, trim_whitespace=False
    )
    start = serializers.DateField(required=False, input_formats=["%Y-%m-%d"])
    end = serializers.DateField(required=False, input_formats=["%Y-%m-%d"])

    def validate(self, data):
        if data.get("service") and data["service"] not in self.context["names"]:
            raise serializers.ValidationError("Unknown service.")
        if "start" in data and "end" in data and data["start"] > data["end"]:
            raise serializers.ValidationError("Start must precede or equal end.")
        return data


@api_view(["GET"])
def view(request, section):
    try:
        rows = load()
    except (OSError, ValueError, TypeError, KeyError, ArithmeticError, RecursionError):
        return Response({"detail": "Dataset unavailable or invalid."}, status=503)
    names = sorted({r["service"] for r in rows})
    q = request.query_params
    filters = Filters(data=q.dict(), context={"names": names})
    if any(k not in filters.fields or len(q.getlist(k)) != 1 for k in q):
        return Response({"detail": "Unexpected or repeated parameter."}, status=400)
    filters.is_valid(raise_exception=True)
    for key in ("start", "end"):
        if key in q and filters.data[key] != q[key]:
            return Response({"detail": "Use YYYY-MM-DD."}, status=400)
    dates = [r["date"] for r in rows]
    selected = [
        r
        for r in rows
        if q.get("start", "") <= r["date"] <= q.get("end", "9999-12-31")
        and r["service"] == q.get("service", r["service"])
    ]
    if section == "services":
        return Response(sorted({r["service"] for r in selected}))
    result = dashboard(selected)
    result["insights"].extend(coverage_notes(rows, q))
    result.update(
        names=names, first=min(dates, default=""), last=max(dates, default="")
    )
    return Response(
        result
        if section == "dashboard"
        else result["services" if section == "metrics" else section]
    )


urlpatterns = [
    path(f"api/{key}/", view, {"section": key})
    for key in ("dashboard", "summary", "daily", "services", "metrics")
]
