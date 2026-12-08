import unittest
from check import assess, WEIGHTS

def register(dimensions):
    return {"schema_version":1,"ventures":[{"id":"test","brand":"Synthetic","dimensions":dimensions}]}

class ReadinessTests(unittest.TestCase):
    def test_unknown_not_zero(self):
        row = assess(register({}))[0]
        self.assertEqual(row["coverage_pct"],0)
        self.assertIsNone(row["readiness_score"])
    def test_complete(self):
        row = assess(register({k:{"score":4,"evidence":["synthetic"],"as_of":"2026-01-01"} for k in WEIGHTS}))[0]
        self.assertEqual(row["readiness_score"],80)
    def test_evidence_required(self):
        with self.assertRaises(ValueError):
            assess(register({"product":{"score":4,"evidence":[]}}))
    def test_invalid_score(self):
        with self.assertRaises(ValueError):
            assess(register({"product":{"score":6,"evidence":["x"]}}))
    def test_duplicate(self):
        r=register({})
        r["ventures"] *= 2
        with self.assertRaises(ValueError):
            assess(r)
    def test_partial(self):
        row=assess(register({"product":{"score":3,"evidence":["x"],"as_of":"2026-01-01"}}))[0]
        self.assertEqual(row["coverage_pct"],20)
        self.assertIsNone(row["readiness_score"])

if __name__ == "__main__":
    unittest.main()
