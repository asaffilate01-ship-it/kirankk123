"""Private Seed ownership, candidate and commercial scenario checks (no network)."""
import argparse
import json
import re
from datetime import date
from pathlib import Path

from check import assess

RIGHTS = ("issuer", "operating_entity", "cap_table", "ip", "commercial_rights")
STATES = {"unknown", "reported", "documented", "reviewed"}
ENGINES = {"subscription", "transaction", "licence", "service", "other"}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def name(value):
    require(isinstance(value, str) and bool(value.strip()), "Nonempty name required")
    return value.strip().casefold()


def day(value):
    require(isinstance(value, str) and bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", value)), "ISO date required")
    return date.fromisoformat(value)


def provenance(obj, cutoff):
    require(isinstance(obj, dict), "Evidence object required")
    require(day(obj.get("as_of")) <= cutoff, "Evidence date exceeds planning date")
    refs = obj.get("evidence")
    require(isinstance(refs, list) and bool(refs), "Evidence references required")
    for ref in refs:
        name(ref)


def amount(obj, key):
    val = obj.get(key)
    require(val is None or (type(val) is int and 0 <= val <= 10**15), "Invalid nonnegative integer: " + key)
    return val


def currency(obj):
    val = obj.get("currency")
    require(isinstance(val, str) and bool(re.fullmatch(r"[A-Z]{3}", val)), "Currency code required")
    return val


def market(obj, cutoff):
    if obj is None:
        return None
    provenance(obj, cutoff)
    cur = currency(obj)
    name(obj.get("buyer_segment"))
    name(obj.get("geography"))
    total, reachable, target, price = (amount(obj, k) for k in (
        "total_buyers", "reachable_buyers", "target_buyers", "annual_revenue_per_buyer_minor"))
    for a, b in ((total, reachable), (reachable, target), (total, target)):
        require(a is None or b is None or a >= b, "Target exceeds addressable buyers")
    return {"currency": cur, "kind": "scenario_not_actual", **{
        key: None if buyers is None or price is None else buyers * price
        for key, buyers in (("tam_annual_minor", total), ("sam_annual_minor", reachable), ("som_annual_minor", target))}}


def model(obj, cutoff):
    if obj is None:
        return None
    provenance(obj, cutoff)
    cur = currency(obj)
    require(obj.get("engine") in ENGINES, "Unknown revenue engine")
    name(obj.get("unit_definition"))
    units, price, variable, fixed = (amount(obj, k) for k in (
        "units_per_month", "net_revenue_per_unit_minor", "variable_cost_per_unit_minor", "fixed_cost_per_month_minor"))
    revenue = None if units is None or price is None else units * price
    cost = None if units is None or variable is None else units * variable
    contribution = None if revenue is None or cost is None or fixed is None else revenue - cost - fixed
    margin = None if price is None or variable is None else price - variable
    breakeven = None if margin is None or margin <= 0 or fixed is None else (fixed + margin - 1) // margin
    return {"currency": cur, "engine": obj["engine"], "kind": "scenario_not_actual",
            "monthly_net_revenue_minor": revenue, "monthly_variable_cost_minor": cost,
            "monthly_contribution_after_fixed_minor": contribution, "breakeven_units": breakeven}


def build(register, plan):
    readiness = {r["id"]: r for r in assess(register)}
    require(isinstance(plan, dict) and type(plan.get("schema_version")) is int and plan["schema_version"] == 1, "Planning schema version 1 required")
    cutoff = day(plan.get("as_of"))
    require(isinstance(plan.get("records"), list) and isinstance(plan.get("candidates"), list), "Records and candidates lists required")
    known = {}
    for v in register["ventures"]:
        for token in (v["id"], v["brand"]):
            key = name(token)
            require(key not in known or known[key] == v["id"], "Ambiguous portfolio identity")
            known[key] = v["id"]
    records = {}
    for r in plan["records"]:
        require(isinstance(r, dict), "Record object required")
        vid = r.get("id")
        require(isinstance(vid, str) and vid in readiness and vid not in records, "Unknown or duplicate venture record")
        rights = r.get("ownership", {})
        require(isinstance(rights, dict) and not set(rights) - set(RIGHTS), "Unknown ownership requirement")
        states = {}
        for key in RIGHTS:
            item = rights.get(key)
            if item is None:
                states[key] = "unknown"
                continue
            require(isinstance(item, dict) and item.get("status") in STATES, "Invalid ownership evidence status")
            if item["status"] != "unknown":
                provenance(item, cutoff)
            states[key] = item["status"]
        require(isinstance(r.get("aliases", []), list), "Aliases must be a list")
        for alias in r.get("aliases", []):
            key = name(alias)
            require(key not in known or known[key] == vid, "Alias collides with another venture")
            known[key] = vid
        records[vid] = {"ownership_evidence": states, "legal_entity_verified": False,
                        "market_scenario": market(r.get("market"), cutoff),
                        "commercial_scenario": model(r.get("model"), cutoff)}
    candidates = []
    for c in plan["candidates"]:
        require(isinstance(c, dict) and isinstance(c.get("aliases", []), list), "Candidate object required")
        provenance(c, cutoff)
        tokens = {name(x) for x in [c.get("id"), c.get("brand"), *c.get("aliases", [])]}
        require(not tokens.intersection(known), "Candidate duplicates registered or pending identity")
        for token in tokens:
            known[token] = c["id"]
        candidates.append({"id": c["id"], "brand": c["brand"], "status": "unassessed_candidate"})
    return {"as_of": plan["as_of"], "readiness_unchanged": list(readiness.values()),
            "ventures": [{"id": vid, **records.get(vid, {"ownership_evidence": dict.fromkeys(RIGHTS, "unknown"),
                "legal_entity_verified": False, "market_scenario": None, "commercial_scenario": None})} for vid in readiness],
            "candidates": candidates, "group_totals": None}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("portfolio", type=Path)
    parser.add_argument("planning", type=Path)
    args = parser.parse_args()
    inputs = [json.loads(p.read_text(encoding="utf-8")) for p in (args.portfolio, args.planning)]
    print(json.dumps(build(*inputs), indent=2, allow_nan=False))


if __name__ == "__main__":
    main()
