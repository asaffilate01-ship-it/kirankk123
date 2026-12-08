"""Evidence coverage and readiness scoring; standard library only."""
import argparse
import json
from pathlib import Path

WEIGHTS = {"product": 20, "traction": 25, "market": 15,
           "financials": 15, "governance": 15, "team": 10}

def assess(register):
    if register.get("schema_version") != 1 or not isinstance(register.get("ventures"), list):
        raise ValueError("Expected schema_version 1 and ventures list")
    results, seen = [], set()
    for v in register["ventures"]:
        vid = v.get("id")
        if not isinstance(vid, str) or not vid.strip() or vid in seen:
            raise ValueError("Missing or duplicate venture ID")
        seen.add(vid)
        dimensions = v.get("dimensions", {})
        if not isinstance(dimensions, dict) or set(dimensions) - set(WEIGHTS):
            raise ValueError("Invalid dimensions for " + vid)
        total, coverage, missing = 0, 0, []
        for name, weight in WEIGHTS.items():
            d = dimensions.get(name)
            if d is None:
                missing.append(name)
                continue
            if not isinstance(d, dict):
                raise ValueError("Expected evidence object for " + name)
            score, evidence = d.get("score"), d.get("evidence")
            if type(score) is not int or not 0 <= score <= 5:
                raise ValueError("Score must be integer 0–5")
            if not isinstance(evidence, list) or not evidence or any(not isinstance(x, str) or not x.strip() for x in evidence):
                raise ValueError("Evidence references required")
            if not isinstance(d.get("as_of"), str) or not d["as_of"].strip():
                raise ValueError("Evidence date required")
            coverage += weight
            total += weight * score / 5
        results.append({"id": vid, "brand": v.get("brand"), "coverage_pct": coverage,
                        "readiness_score": round(total, 2) if coverage == 100 else None,
                        "missing": missing, "legal_entity_verified": False})
    return sorted(results, key=lambda r: (r["readiness_score"] is not None, r["readiness_score"] or 0, r["coverage_pct"]), reverse=True)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("register", type=Path)
    args = p.parse_args()
    print(json.dumps(assess(json.loads(args.register.read_text(encoding="utf-8"))), indent=2))

if __name__ == "__main__":
    main()
