import unittest
from copy import deepcopy
from datetime import date

from workbench import build, market, model

DAY = date(2026, 12, 8)
REF = {"as_of": DAY.isoformat(), "evidence": ["synthetic reference"]}
PORTFOLIO = {"schema_version": 1, "ventures": [{"id": "example", "brand": "Example", "dimensions": {}}]}
MARKET = {**REF, "currency": "GBP", "buyer_segment": "Example buyers", "geography": "Example region",
          "total_buyers": 1000, "reachable_buyers": 100, "target_buyers": 10, "annual_revenue_per_buyer_minor": 1200}
MODEL = {**REF, "currency": "GBP", "engine": "transaction", "unit_definition": "completed order",
         "units_per_month": 100, "net_revenue_per_unit_minor": 800,
         "variable_cost_per_unit_minor": 300, "fixed_cost_per_month_minor": 22000}


def plan(records=None, candidates=None):
    return {"schema_version": 1, "as_of": DAY.isoformat(), "records": records or [], "candidates": candidates or []}


class WorkbenchTests(unittest.TestCase):
    def test_unknown(self):
        out = build(PORTFOLIO, plan())
        self.assertIsNone(out["readiness_unchanged"][0]["readiness_score"])
        self.assertIsNone(out["ventures"][0]["market_scenario"])
        self.assertIsNone(out["group_totals"])

    def test_market(self):
        out = market(MARKET, DAY)
        self.assertEqual([out[k] for k in ("tam_annual_minor", "sam_annual_minor", "som_annual_minor")], [1200000, 120000, 12000])
        self.assertEqual(out["kind"], "scenario_not_actual")
        self.assertIsNone(market({**MARKET, "target_buyers": None}, DAY)["som_annual_minor"])
        self.assertEqual(market({**MARKET, "target_buyers": 0}, DAY)["som_annual_minor"], 0)

    def test_market_rejects_bad_values(self):
        for patch in ({"target_buyers": 101}, {"total_buyers": -1}, {"reachable_buyers": True}, {"as_of": "2026-12-09"}, {"as_of": "2026-02-30"}, {"evidence": []}, {"currency": "gbp"}):
            with self.subTest(patch=patch), self.assertRaises(ValueError):
                market({**MARKET, **patch}, DAY)

    def test_model(self):
        out = model(MODEL, DAY)
        self.assertEqual(out["monthly_net_revenue_minor"], 80000)
        self.assertEqual(out["monthly_contribution_after_fixed_minor"], 28000)
        self.assertEqual(out["breakeven_units"], 44)
        self.assertIsNone(model({**MODEL, "fixed_cost_per_month_minor": None}, DAY)["monthly_contribution_after_fixed_minor"])
        self.assertIsNone(model({**MODEL, "variable_cost_per_unit_minor": 800}, DAY)["breakeven_units"])
        self.assertEqual(model({**MODEL, "units_per_month": 0}, DAY)["monthly_net_revenue_minor"], 0)

    def test_model_rejects_bad_values(self):
        for patch in ({"units_per_month": 1.5}, {"engine": "unknown"}, {"unit_definition": ""}, {"fixed_cost_per_month_minor": -1}):
            with self.subTest(patch=patch), self.assertRaises(ValueError):
                model({**MODEL, **patch}, DAY)

    def test_ownership_not_certified(self):
        r = {"id": "example", "ownership": {"ip": {**REF, "status": "reviewed"}}, "market": MARKET, "model": MODEL}
        p = deepcopy(PORTFOLIO)
        out = build(p, plan([r]))
        self.assertEqual(out["ventures"][0]["ownership_evidence"]["ip"], "reviewed")
        self.assertFalse(out["ventures"][0]["legal_entity_verified"])
        self.assertEqual(p, PORTFOLIO)
        self.assertIsNone(out["readiness_unchanged"][0]["readiness_score"])

    def test_invalid_ownership(self):
        for ownership in ({"ip": {"status": "reviewed"}}, {"invalid": None}, {"ip": {"status": "verified"}}):
            with self.assertRaises(ValueError):
                build(PORTFOLIO, plan([{"id": "example", "ownership": ownership}]))

    def test_duplicate_candidate(self):
        c = {**REF, "id": "pending", "brand": "Pending", "aliases": ["Alias"]}
        self.assertEqual(build(PORTFOLIO, plan(candidates=[c]))["candidates"][0]["status"], "unassessed_candidate")
        for records, candidates in (([], [c, c]), ([], [{**c, "aliases": [" EXAMPLE "]}]), ([{"id": "example", "aliases": ["Alias"]}], [c])):
            with self.assertRaises(ValueError):
                build(PORTFOLIO, plan(records, candidates))

    def test_invalid_record(self):
        for rows in ([{"id": "missing"}], [{"id": "example"}, {"id": "example"}], [{"id": "example", "aliases": "not a list"}]):
            with self.assertRaises(ValueError):
                build(PORTFOLIO, plan(rows))


if __name__ == "__main__":
    unittest.main()
