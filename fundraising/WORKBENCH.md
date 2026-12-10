# Private planning workbench (P3–P6)

Use only with an approved private workspace outside this repository. Do not commit populated templates, evidence, investor records or scenario results. These tools are local and offline, with no database, email, LLM or payment integration.

1. Copy templates/planning.json outside the repository. Set as_of to the review date (YYYY-MM-DD).
2. Add records with the exact id from the private portfolio. Optional aliases are explicit founder-reviewed alternate names; matching is case-insensitive. Use candidates for historical names not yet assessed, with id, brand, aliases (list), as_of and evidence (list of references). Duplicate names are rejected; candidates are never automatically promoted.
3. Ownership keys: issuer, operating_entity, cap_table, ip, commercial_rights. Each may be null or an object with status (unknown, reported, documented, reviewed), as_of and evidence. Non-unknown entries require dated references. The tool checks metadata, not signatures, registers, ownership or legal validity. It never marks an entity verified.
4. Market (optional object): as_of, evidence, currency (three uppercase letters), buyer_segment, geography, total_buyers, reachable_buyers, target_buyers, annual_revenue_per_buyer_minor. Counts must be nonnegative integers or null and nested within each other. Provide dated statistics, source geography/year, acquisition constraints and pricing assumptions in the private evidence notes. Values are annual revenue opportunity scenarios, not market forecasts or traction.
5. Model (optional object): as_of, evidence, currency, engine (subscription, transaction, licence, service, other), unit_definition, units_per_month, net_revenue_per_unit_minor, variable_cost_per_unit_minor, fixed_cost_per_month_minor. Use integer minor currency units (pence for GBP). For a platform use its net fee per transaction, not GMV; for a subscription use paying customer-months. Exclude intercompany duplication. The result is a single-stream monthly scenario, not profit, cashflow, tax advice or a funding forecast. Break-even is rounded up to whole units; if assumptions are missing or contribution is nonpositive it is null.
6. Run:
   python3 tools/fundraising/workbench.py /path/to/private/portfolio.json /path/to/private/planning.json > /path/to/private/planning-report.json

Unknown values stay null, never zero by default. Do not create unsupported scenarios merely to complete the template. Keep assumptions separate from actuals. The original readiness assessment is included unchanged; no ownership, market or revenue input automatically upgrades it. Currency outputs remain separate; group totals are intentionally null pending overlap, FX and consolidation review.

## Remaining phases

The separate [operations workbench](OPERATIONS.md) adds explicit multi-stream 36/60-month cash scenarios with churn, financing, scheduled tax and capex assumptions. Full cohort accounting, consolidated statements, VAT, statutory tax and verified cash forecasts remain separate phases. Legal review, source authenticity, production validation and investor publication are separate approval gates.
