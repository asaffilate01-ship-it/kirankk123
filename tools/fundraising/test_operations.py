import json
import os
import tempfile
import unittest
from pathlib import Path
from datetime import date

from forecast import forecast
from operations import compare_opportunities, digest, summary, validate
from render import dashboard, pack
from workspace import initialize, root_path, read, write

DAY = date(2026, 12, 10)
REF = {"as_of": DAY.isoformat(), "evidence": ["synthetic"]}
VENTURE = {"id": "v", "brand": "<script>alert(1)</script>", "dimensions": {}}


def scenario():
    return {**REF, "id": "f", "venture_id": "v", "scenario": "base", "currency": "GBP", "months": 36,
            "opening_cash_minor": 1000, "opening_receivables_minor": 0,
            **{k: [0] * 36 for k in ("fixed_cost_minor", "capex_minor", "cash_tax_minor", "financing_in_minor", "debt_payment_minor")},
            "streams": [{"id": "s", "engine": "subscription", "unit_definition": "customer", "net_price_minor": 100,
                         "variable_cost_minor": 20, "receipt_lag_months": 1, "opening_units": 10,
                         "monthly_churn_bps": 1000, "new_customers": [1] * 36}]}


class ForecastTests(unittest.TestCase):
    def test_receipts_and_cash_reconcile(self):
        f = forecast(scenario(), DAY)
        m1, m2 = f["months"][:2]
        self.assertEqual((m1["net_revenue_minor"], m1["receipts_minor"], m1["closing_cash_minor"]), (1000, 0, 800))
        self.assertEqual((m2["receipts_minor"], m2["closing_cash_minor"]), (1000, 1600))
        for m in f["months"]:
            self.assertEqual(m["closing_cash_minor"], m["opening_cash_minor"] + m["receipts_minor"] + m["financing_in_minor"] - m["cash_out_minor"])
        self.assertEqual(f["kind"], "scenario_not_actual")

    def test_missing_schedule(self):
        f = scenario()
        del f["cash_tax_minor"]
        with self.assertRaises(ValueError):
            forecast(f, DAY)

    def test_shortfall(self):
        f = scenario()
        f["fixed_cost_minor"][0] = 10000
        self.assertEqual(forecast(f, DAY)["first_cash_shortfall_month"], 1)

    def test_sixty_months_and_multiple_streams(self):
        f = scenario()
        f["months"] = 60
        for k, v in list(f.items()):
            if isinstance(v, list) and len(v) == 36:
                f[k] = [0] * 60
        f["streams"][0]["new_customers"] = [1] * 60
        f["streams"].append({"id": "t", "engine": "transaction", "unit_definition": "fee per order",
                             "net_price_minor": 50, "variable_cost_minor": 10, "receipt_lag_months": 0, "units": [2] * 60})
        out = forecast(f, DAY)
        self.assertEqual(len(out["months"]), 60)
        self.assertEqual(out["months"][0]["net_revenue_minor"], 1100)


class WorkspaceTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = initialize(Path(self.tmp.name) / "seed")
        self.data = read(self.root, "seed.json")
        self.data["as_of"] = DAY.isoformat()
        self.store("portfolio.json", {"schema_version": 1, "as_of": DAY.isoformat(), "ventures": [VENTURE]})

    def tearDown(self):
        self.tmp.cleanup()

    def store(self, filename, data):
        (self.root / filename).write_text(json.dumps(data), encoding="utf-8")

    def report(self):
        self.store("seed.json", self.data)
        return validate(self.root)

    def investor(self):
        self.data["investors"] = [{**REF, "id": "i", "venture_id": "v", "name": "Synthetic investor",
                                   "source_url": "https://example.com", "contact_route": "test@example.com", "stage": "qualified"}]
        self.data["drafts"] = [{**REF, "id": "d", "investor_id": "i", "venture_id": "v",
                               "recipient": "test@example.com", "subject": "Draft", "body": "Synthetic only"}]

    def test_empty_and_escaping(self):
        report = self.report()
        self.assertEqual(summary(report)["ventures"], 1)
        self.assertNotIn("<script>alert", dashboard(report))
        self.assertIn("&lt;script&gt;", dashboard(report))
        self.assertIn("NOT APPROVED", pack(report))
        write(self.root, "dashboard.html", dashboard(report))
        self.assertTrue((self.root / "dashboard.html").exists())

    def test_approval_bound_to_exact_content_and_suppression(self):
        self.investor()
        draft = self.data["drafts"][0]
        draft["review"] = {**REF, "reviewer": "Synthetic reviewer", "decision": "approved", "digest": digest(draft)}
        self.assertEqual(self.report()["draft_reviews"][0]["status"], "recorded_review_matches_draft")
        draft["body"] += " edited"
        self.assertEqual(self.report()["draft_reviews"][0]["status"], "needs_review")
        self.data["suppressions"] = ["TEST@example.com"]
        self.assertEqual(self.report()["draft_reviews"][0]["status"], "blocked")
        self.assertFalse(self.report()["draft_reviews"][0]["send_enabled"])

    def test_wrong_recipient(self):
        self.investor()
        self.data["drafts"][0]["recipient"] = "another@example.com"
        with self.assertRaises(ValueError):
            self.report()

    def test_opportunity_diff(self):
        self.data["opportunities"] = [{**REF, "id": "g", "venture_id": "v", "title": "Example",
                                      "kind": "grant", "source_url": "https://example.com/grant",
                                      "deadline": "2026-12-09", "fit": "unreviewed"}]
        previous = self.report()
        self.assertEqual(previous["opportunities"][0]["timing"], "past_date")
        self.data["opportunities"][0]["deadline"] = "2027-01-01"
        self.assertEqual(compare_opportunities(previous, self.report())["changed"], ["g"])
        self.data["opportunities"] = []
        self.assertEqual(compare_opportunities(previous, self.report())["missing_from_snapshot_not_confirmed_closed"], ["g"])

    def test_import_duplicates_and_scope(self):
        observation = {**REF, "id": "o", "venture_id": "v", "provider": "stripe", "metric": "mrr_minor",
                       "currency": "GBP", "value": 100, "period_start": "2026-11-01", "period_end": "2026-11-30"}
        self.data["observations"] = [observation]
        self.assertEqual(self.report()["observations"][0]["status"], "imported_not_independently_verified")
        self.data["observations"].append({**observation, "id": "duplicate", "provider": "accounting"})
        with self.assertRaises(ValueError):
            self.report()

    def test_unknown_forecast_venture(self):
        self.data["forecasts"] = [{**scenario(), "venture_id": "other"}]
        with self.assertRaises(ValueError):
            self.report()

    def test_checkout_rejected(self):
        with self.assertRaises(ValueError):
            root_path(Path(__file__).resolve().parents[2])

    @unittest.skipIf(os.name == "nt", "POSIX permissions")
    def test_permissions_and_symlink(self):
        path = self.root / "seed.json"
        path.chmod(0o644)
        with self.assertRaises(ValueError):
            read(self.root, "seed.json")
        path.unlink()
        path.symlink_to(self.root / "portfolio.json")
        with self.assertRaises(ValueError):
            read(self.root, "seed.json")

    def test_aggregate_only(self):
        self.investor()
        out = summary(self.report())
        self.assertNotIn("Synthetic investor", json.dumps(out))
        self.assertNotIn("test@example.com", json.dumps(out))
        self.assertFalse(out["external_actions_enabled"])
