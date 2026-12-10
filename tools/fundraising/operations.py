"""Read-only portfolio reports, opportunity tracking and draft review gates."""
import hashlib
import json
from collections import Counter
from urllib.parse import urlsplit

from check import assess
from forecast import forecast
from workbench import build, day, name, provenance, require
from workspace import BLANK, read

STAGES = {"research", "qualified", "draft", "contacted", "meeting", "diligence", "offer",
          "closed", "declined", "suppressed"}
KINDS = {"grant", "accelerator", "angel", "vc", "strategic", "other"}
SOURCES = {"github", "stripe", "supabase", "accounting", "analytics", "manual"}


def url(value):
    require(isinstance(value, str) and len(value) <= 2048, "Source URL required")
    parsed = urlsplit(value)
    require(parsed.scheme == "https" and bool(parsed.hostname) and not parsed.username
            and not parsed.password and not parsed.fragment, "Public HTTPS source URL required")
    return value


def records(obj, key):
    value = obj.get(key)
    require(isinstance(value, list) and len(value) <= 2000, "Invalid record list: " + key)
    require(all(isinstance(v, dict) for v in value), "Records must be objects")
    ids = [name(v.get("id")) for v in value]
    require(len(ids) == len(set(ids)), "Duplicate IDs in " + key)
    return value


def digest(draft):
    payload = {key: draft.get(key) for key in ("id", "investor_id", "venture_id", "recipient",
                                               "subject", "body", "as_of", "evidence")}
    return hashlib.sha256(json.dumps(payload, sort_keys=True, ensure_ascii=False,
                                     separators=(",", ":")).encode("utf-8")).hexdigest()


def validate(root):
    seed, portfolio, planning = (read(root, f) for f in ("seed.json", "portfolio.json", "planning.json"))
    require(type(seed.get("schema_version")) is int and seed["schema_version"] == 1
            and set(seed) == set(BLANK), "Invalid Seed schema")
    readiness = assess(portfolio)
    ventures = {v["id"] for v in readiness}
    require(len(ventures) == len(readiness), "Duplicate portfolio ID")
    cutoff = day(seed["as_of"]) if seed["as_of"] is not None else None
    lists = {k: records(seed, k) for k in ("opportunities", "investors", "drafts", "forecasts", "observations")}
    suppressions = seed["suppressions"]
    require(isinstance(suppressions, list) and len(suppressions) <= 5000, "Invalid suppression list")
    suppressed = {name(v) for v in suppressions}
    require(cutoff is not None or (not any(lists.values()) and not suppressed), "Set the review date")
    if planning["as_of"] is not None:
        require(cutoff is not None and day(planning["as_of"]) <= cutoff, "Planning date exceeds report date")
        plan = build(portfolio, planning)
    else:
        require(planning["records"] == [] and planning["candidates"] == [], "Set the planning review date")
        plan = None
    opportunities = []
    source_keys = set()
    for o in lists["opportunities"]:
        provenance(o, cutoff)
        require(o.get("venture_id") in ventures, "Unknown opportunity venture")
        require(o.get("kind") in KINDS, "Invalid opportunity kind")
        name(o.get("title"))
        link = url(o.get("source_url"))
        key = (o["venture_id"], link, name(o["title"]))
        require(key not in source_keys, "Duplicate opportunity")
        source_keys.add(key)
        deadline = day(o["deadline"]) if o.get("deadline") is not None else None
        fit = o.get("fit")
        require(fit in ("unreviewed", "possible", "not_eligible", "reviewed_fit"), "Invalid fit")
        opportunities.append({"id": o["id"], "venture_id": o["venture_id"], "title": o["title"],
                              "kind": o["kind"], "deadline": o.get("deadline"), "fit": fit,
                              "source_url": link, "as_of": o["as_of"],
                              "timing": "unknown" if deadline is None else
                              "past_date" if deadline < cutoff else "recheck_official_deadline"})
    investors = {}
    contact_keys = set()
    for i in lists["investors"]:
        provenance(i, cutoff)
        name(i.get("name"))
        require(i.get("venture_id") in ventures and i.get("stage") in STAGES, "Invalid investor record")
        source = url(i.get("source_url"))
        contact = name(i.get("contact_route"))
        key = (i["venture_id"], contact)
        require(key not in contact_keys, "Duplicate investor contact for venture")
        contact_keys.add(key)
        blocked = contact in suppressed or i["stage"] in {"declined", "closed", "suppressed"}
        investors[i["id"]] = {**i, "blocked": blocked, "source_url": source}
    approvals = []
    for d in lists["drafts"]:
        provenance(d, cutoff)
        i = investors.get(d.get("investor_id"))
        require(i is not None and d.get("venture_id") == i["venture_id"], "Draft investor or venture mismatch")
        for key in ("recipient", "subject", "body"):
            name(d.get(key))
        require(len(d["body"]) <= 10000 and len(d["subject"]) <= 250, "Draft too long")
        require(name(d["recipient"]) == name(i["contact_route"]), "Recipient differs from recorded route")
        require("\r" not in d["recipient"] and "\n" not in d["recipient"]
                and "\r" not in d["subject"] and "\n" not in d["subject"], "Invalid message headers")
        approval = d.get("review")
        fingerprint = digest(d)
        reviewed = False
        if approval is not None:
            require(isinstance(approval, dict), "Review must be an object")
            provenance(approval, cutoff)
            name(approval.get("reviewer"))
            reviewed = approval.get("decision") == "approved" and approval.get("digest") == fingerprint
        approvals.append({"id": d["id"], "investor_id": d["investor_id"], "digest": fingerprint,
                          "status": "blocked" if i["blocked"] else
                          "recorded_review_matches_draft" if reviewed else "needs_review",
                          "send_enabled": False})
    forecasts = []
    for f in lists["forecasts"]:
        require(f.get("venture_id") in ventures, "Unknown forecast venture")
        forecasts.append(forecast(f, cutoff))
    observations, metrics = [], set()
    for o in lists["observations"]:
        provenance(o, cutoff)
        require(o.get("venture_id") in ventures and o.get("provider") in SOURCES, "Invalid observation scope")
        require(o.get("metric") in {"net_revenue_minor", "mrr_minor", "paying_customers", "active_users",
                                   "ci_passed", "deployed_revision"}, "Unsupported observation metric")
        start, end = day(o.get("period_start")), day(o.get("period_end"))
        require(start <= end <= cutoff, "Invalid observation period")
        key = (o["venture_id"], o["metric"], o["period_start"], o["period_end"], o.get("currency"))
        require(key not in metrics, "Duplicate observation; reconcile providers before import")
        metrics.add(key)
        value = o.get("value")
        if o["metric"].endswith("_minor"):
            from workbench import currency
            currency(o)
        else:
            require(o.get("currency") is None, "Nonfinancial observations cannot have a currency")
        if o["metric"] == "ci_passed":
            require(type(value) is bool, "CI observation must be boolean")
        elif o["metric"] == "deployed_revision":
            require(isinstance(value, str) and 7 <= len(value) <= 64 and
                    all(c in "0123456789abcdef" for c in value), "Commit hash required")
        else:
            require(type(value) is int and 0 <= value <= 10**15, "Invalid aggregate metric")
        observations.append({"id": o["id"], "venture_id": o["venture_id"], "provider": o["provider"],
                             "metric": o["metric"], "value": value, "currency": o.get("currency"),
                             "period_start": o["period_start"], "period_end": o["period_end"],
                             "as_of": o["as_of"], "status": "imported_not_independently_verified"})
    return {"as_of": seed["as_of"], "readiness": readiness, "planning": plan, "opportunities": opportunities,
            "pipeline": [{"id": i["id"], "venture_id": i["venture_id"], "name": i["name"],
                          "stage": i["stage"], "blocked": i["blocked"]} for i in investors.values()],
            "draft_reviews": approvals, "forecasts": forecasts, "observations": observations,
            "group_totals": None, "external_actions_enabled": False}


def summary(report):
    return {"as_of": report["as_of"], "ventures": len(report["readiness"]),
            "fully_scored_ventures": sum(v["readiness_score"] is not None for v in report["readiness"]),
            "opportunities": len(report["opportunities"]), "pipeline_stages": dict(Counter(i["stage"] for i in report["pipeline"])),
            "drafts_needing_review": sum(d["status"] == "needs_review" for d in report["draft_reviews"]),
            "forecast_scenarios": len(report["forecasts"]), "imported_observations": len(report["observations"]),
            "external_actions_enabled": False, "group_totals": None}


def compare_opportunities(previous, current):
    def index(report):
        rows = report.get("opportunities")
        require(isinstance(rows, list), "Report opportunities required")
        keys = [(r["venture_id"], r["source_url"], name(r["title"])) for r in rows]
        require(len(keys) == len(set(keys)), "Duplicate opportunity identity")
        return dict(zip(keys, rows))
    old, new = index(previous), index(current)
    return {"new": [new[k]["id"] for k in new if k not in old],
            "changed": [new[k]["id"] for k in new if k in old and
                        any(new[k][f] != old[k][f] for f in ("deadline", "fit", "timing", "kind"))],
            "missing_from_snapshot_not_confirmed_closed": [old[k]["id"] for k in old if k not in new]}
