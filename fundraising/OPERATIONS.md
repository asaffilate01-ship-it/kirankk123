# Seed v0.3 — private operations workbench

This is an offline internal CLI, responsive generated HTML dashboard and optional local read-only MCP server. It is not a public website route, a hosted multi-user CRM, a live data feed or a sending agent. It makes no network requests (except installation of the optional MCP dependency). Use a trusted machine and an explicitly authorised workspace outside all Git repositories. POSIX directories must be 0700, files 0600; on Windows restrict the workspace ACL to your own account before use. Do not put generated files into cloud sharing, website assets or Git. The dashboard includes confidential internal data and has no login; open it as a local file, never serve it publicly.

## Start (Python 3.11+)

    python tools/fundraising/seed.py --workspace "$HOME/itechlounge-seed-private" init
    python tools/fundraising/seed.py --workspace "$HOME/itechlounge-seed-private" check
    python tools/fundraising/seed.py --workspace "$HOME/itechlounge-seed-private" report

Init creates a new directory and three blank JSON inputs; never overwrites an existing workspace. Edit the inputs locally, retaining private permissions. Check validates data and prints aggregate counts. Report writes dashboard.html, report.json and investor-pack.md inside the private workspace. Open dashboard.html in your browser. It is read-only and regenerated on demand. No JS, tracking, third-party fonts or runtime website changes. The pack is a draft outline, not a completed pitch deck.

## Data contracts

Use portfolio.json and planning.json as documented in README and WORKBENCH. Set seed.json as_of to the review date before adding records. Each object in opportunities, investors, drafts, forecasts and observations has a unique nonempty id, as_of (ISO date not later than review date) and evidence (nonempty list of dated private references). IDs are unique within each list; venture_id must exactly match a registered venture. No automatic ownership or readiness certification.

- Opportunities: venture_id, title, kind (grant, accelerator, angel, vc, strategic, other), source_url (public HTTPS), deadline (ISO date or null), fit (unreviewed, possible, not_eligible, reviewed_fit). Human reviews eligibility, match funding, cheque range, geography and the official deadline/timezone. Deadline dates are not proof of open status. Preserve a prior report in the private workspace (e.g. previous-report.json, mode 0600). Run seed.py --workspace PATH compare --previous previous-report.json for newly observed, changed or missing records; missing does not imply closed. No autonomous monitoring scheduler.
- Investors: venture_id, name, source_url, contact_route (authorised public professional route), stage (research, qualified, draft, contacted, meeting, diligence, offer, closed, declined, suppressed). Maintain stage history in the private CRM or source notes; the local snapshot is not a full CRM audit log. Suppressions is a list of contact routes (case-insensitive). Closed, declined and suppressed investors are blocked.
- Drafts: investor_id, venture_id, recipient (must match contact_route), subject, body. Optional review object: reviewer, decision, digest, as_of, evidence. Digest is SHA256 of the canonical exact draft fields (see operations.digest). The report shows the hash for human review, and edits invalidate that recorded review. A manually entered review is not authenticated approval and never authorises sending. No sending implementation; use a separately authorised host action with explicit confirmation of exact content and recipient, after legal and suppression checks.
- Observations: venture_id, provider (github, stripe, supabase, accounting, analytics, manual), metric (net_revenue_minor, mrr_minor, paying_customers, active_users, ci_passed, deployed_revision), period_start, period_end, value, currency (3-letter uppercase code only for money; null otherwise). Aggregate-only imports from authorised read-only exports; never include identifiers or raw transactions. CI is boolean; deployed revision is a lowercase hex commit hash. Duplicate metric/period/scope/currency is rejected; reconcile sources first. Observations remain imported, not independently verified, and do not raise readiness scores. Do not add overlapping periods or multiple currency totals.
- Forecasts: id, venture_id, scenario, currency, months (36 or 60), opening_cash_minor, opening_receivables_minor (collected in month 1), streams (1–50), and arrays of exactly months nonnegative integers for fixed_cost_minor, capex_minor, cash_tax_minor, financing_in_minor, debt_payment_minor. Each stream: id, engine (subscription, transaction, licence, service), unit_definition, net_price_minor (fee not GMV), variable_cost_minor, receipt_lag_months (0 or 1). Subscription: opening_units, monthly_churn_bps (0–10000), new_customers array. Other streams: units array. Churn applies to beginning customers, rounded half up; new customers contribute a full month. Variable costs paid same month, fixed and other cash outflows explicitly scheduled. Receipts delayed 0 or 1 month, no write-offs. All currencies remain separate; no invented inputs, financing promises, balance sheets, VAT, statutory tax or daily liquidity model. First shortfall is month-end cash below zero, not guaranteed runway. Model base/downside/upside as separate explicit scenarios.

## MCP for Codex and other compatible local hosts

Use a dedicated virtual environment; install the maintained v1 SDK line from requirements-mcp.txt. See https://py.sdk.modelcontextprotocol.io/v1/ for the SDK. No HTTP server or credentials. Configure the host to launch the venv's absolute Python executable with the absolute path to tools/fundraising/mcp_server.py and set SEED_WORKSPACE to the private absolute path and SEED_MCP_ENABLED=1. The host receives aggregate counts from seed_overview only, and generic capability information from seed_capabilities. Treat even counts as private; opt in only on an authorised host and review its data retention. Do not expose via a tunnel or public server. Disable by removing the host configuration or environment opt-in.

Codex example (replace all paths; store in local user config, not Git):

    [mcp_servers.itechlounge_seed]
    command = "/absolute/private/venv/bin/python"
    args = ["/absolute/kirankk123/tools/fundraising/mcp_server.py"]

    [mcp_servers.itechlounge_seed.env]
    SEED_WORKSPACE = "/absolute/private/seed"
    SEED_MCP_ENABLED = "1"

For compatible Claude Desktop hosts, use the same command, args and env in the user's local MCP configuration. This local server does not connect to hosted ChatGPT automatically. Hosted ChatGPT custom MCP would require a separately approved authenticated deployment with access controls.

## Provider onboarding (not activated)

GitHub: use an authorised read-only host connector to verify each venture's exact repository, default branch, CI and deployment evidence. Do not equate commits with traction or ownership. Stripe/accounting: export scoped aggregate net receipts/revenue and documented MRR, reconcile fees/refunds/tax and period. Supabase/analytics: use least-privilege read-only aggregated views after confirming the tenant and project; no service-role keys, raw customers or cross-tenant data. Record provenance in observations. Public grant/investor sources: use the official portals in SOURCES.md; verify the current thesis and eligibility before entering an opportunity. Gmail and calendar: not connected by this code; draft only and separately approve actual send/invite. No paid services, external publication, background jobs or real bookings.

Future release gates: populate and verify the actual venture inventory and legal entity/IP register; independently reconcile commercial data; configure authorised connectors and real scheduled monitoring; authenticated hosted dashboard (only if requested, with tenancy, RLS, audit and deployment tests); full financial statements and investor deck generation; compliance/legal review and founder sign-off.
