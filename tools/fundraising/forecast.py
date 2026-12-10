"""Explicit multi-stream monthly cash scenarios, not financial statements."""
from workbench import require, name, currency, provenance

LIMIT = 10**15


def integer(obj, key, maximum=LIMIT):
    value = obj.get(key)
    require(type(value) is int and 0 <= value <= maximum, "Missing or invalid integer: " + key)
    return value


def schedule(obj, key, months):
    values = obj.get(key)
    require(isinstance(values, list) and len(values) == months, "Explicit monthly schedule required: " + key)
    require(all(type(v) is int and 0 <= v <= LIMIT for v in values), "Invalid schedule: " + key)
    return values


def forecast(obj, cutoff):
    provenance(obj, cutoff)
    cur = currency(obj)
    name(obj.get("id"))
    name(obj.get("venture_id"))
    name(obj.get("scenario"))
    months = integer(obj, "months", 60)
    require(months in (36, 60), "Choose 36 or 60 months")
    cash = integer(obj, "opening_cash_minor")
    opening_cash = cash
    opening_receivables = integer(obj, "opening_receivables_minor")
    schedules = {key: schedule(obj, key, months) for key in (
        "fixed_cost_minor", "capex_minor", "cash_tax_minor", "financing_in_minor", "debt_payment_minor")}
    streams = obj.get("streams")
    require(isinstance(streams, list) and 1 <= len(streams) <= 50, "One to 50 revenue streams required")
    prepared, ids = [], set()
    for stream in streams:
        require(isinstance(stream, dict), "Stream object required")
        sid = name(stream.get("id"))
        require(sid not in ids, "Duplicate revenue stream")
        ids.add(sid)
        name(stream.get("unit_definition"))
        mode = stream.get("engine")
        require(mode in ("subscription", "transaction", "licence", "service"), "Unsupported stream")
        unit_price = integer(stream, "net_price_minor")
        unit_cost = integer(stream, "variable_cost_minor")
        lag = integer(stream, "receipt_lag_months", 1)
        units = integer(stream, "opening_units") if mode == "subscription" else 0
        churn = integer(stream, "monthly_churn_bps", 10000) if mode == "subscription" else 0
        changes = schedule(stream, "new_customers" if mode == "subscription" else "units", months)
        prepared.append({"mode": mode, "units": units, "churn": churn, "changes": changes,
                         "price": unit_price, "cost": unit_cost, "lag": lag, "receivable": 0})
    rows, first_shortfall = [], None
    for i in range(months):
        revenue = variable = 0
        receipts = opening_receivables if i == 0 else 0
        for s in prepared:
            if s["mode"] == "subscription":
                churned = min(s["units"], (s["units"] * s["churn"] + 5000) // 10000)
                s["units"] = s["units"] - churned + s["changes"][i]
            else:
                s["units"] = s["changes"][i]
            earned = s["units"] * s["price"]
            revenue += earned
            variable += s["units"] * s["cost"]
            receipts += s["receivable"] if s["lag"] else earned
            s["receivable"] = earned if s["lag"] else 0
        flows = {k: v[i] for k, v in schedules.items()}
        outflow = variable + flows["fixed_cost_minor"] + flows["capex_minor"] + flows["cash_tax_minor"] + flows["debt_payment_minor"]
        closing = cash + receipts + flows["financing_in_minor"] - outflow
        if closing < 0 and first_shortfall is None:
            first_shortfall = i + 1
        rows.append({"month": i + 1, "opening_cash_minor": cash, "net_revenue_minor": revenue,
                     "receipts_minor": receipts, "variable_cost_minor": variable, **flows,
                     "cash_out_minor": outflow, "closing_cash_minor": closing,
                     "closing_receivables_minor": sum(s["receivable"] for s in prepared)})
        cash = closing
    return {"id": obj["id"], "venture_id": obj["venture_id"], "scenario": obj["scenario"],
            "currency": cur, "kind": "scenario_not_actual", "months": rows,
            "opening_cash_minor": opening_cash, "closing_cash_minor": cash,
            "first_cash_shortfall_month": first_shortfall,
            "cash_shortfall_at_start": False,
            "note": "Month-end cash only. Explicit assumptions; no balance sheet, VAT, accrual tax or financing advice."}
