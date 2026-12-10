# iTechLounge Seed v0.3 (internal draft)

24 provider-neutral agent skills inspired by the MIT-licensed upstream [Seed Skill](https://github.com/Jakeschincariol/seed-skill). This is an independently written implementation of the workflows, not a vendored copy of upstream scripts. No Lovable credits or runtime website changes are required.

## Canonical repository and public-data boundary

`asaffilate01-ship-it/kirankk123` is the only canonical iTechLounge Seed repository. This public repository contains code, generic workflows and blank or synthetic examples only. Keep real fundraising evidence and outputs in a separately authorised restricted workspace outside Git. Do not mirror this toolkit into unrelated repositories.

## Start

Open this repository in Codex. Use `$seed-strategy` to coordinate the fundraise or `$seed-portfolio` to build the register. The repository-local .agents/skills/ folders are discovered by Codex. For Claude Code, copy individual skill directories to .claude/skills/ in an authorised workspace. Keep actual evidence, forecasts and investor contact data in a restricted workspace outside the website repository; never put them in public assets or git history.

1. Copy fundraising/templates/portfolio.json into a restricted workspace; populate with verified portfolio records and supporting sources.
2. Run `python3 tools/fundraising/check.py /path/to/private/portfolio.json` to check evidence coverage and calculate scores only when all dimensions are documented.
3. Confirm the legal issuing entity, investment mandate, currency, ownership, use of funds and IP assignment. Old investment proposals are not approved mandates.
4. Run seed-github and seed-traction before market, plan, model and deck; create separate group and venture scenarios.
5. Run grants, accelerators, SEIS/EIS screening and investor matching. Draft outreach for explicit approval.

## P3–P6 planning workbench

See [WORKBENCH.md](WORKBENCH.md) for offline ownership-evidence tracking, candidate reconciliation, bottom-up market opportunity scenarios and preliminary unit economics. These do not certify ownership, produce actual revenue or alter readiness scores.

## P7–P9 private operations

See [OPERATIONS.md](OPERATIONS.md) for the offline dashboard, validated investor and opportunity snapshots, aggregate evidence imports, 36/60-month scenario forecasts, draft-review fingerprints, due diligence outline and optional read-only local MCP server. Run `python tools/fundraising/seed.py --workspace /private/path init` then `check` or `report` with the same workspace. No live investor or financial data is committed.

## Connections

GitHub read-only for audits; approved public web sources for research; optional finance/analytics read-only; optional Gmail and Calendar for separately approved sends/invites. Credentials belong in the agent's secret store. An optional stdio-only MCP server exposes aggregate counts after local opt-in; no hosted MCP server is deployed. Configure compatible connections in the host before live data retrieval; skills must degrade gracefully without them. No automatic emailing, grant submission, investor promises or scheduled execution.

## Checks

`python3 -m unittest discover -s tools/fundraising -p 'test_*.py'`

Skills are instructions, not independent running agents. This release generates a local dashboard, but does not deploy a hosted dashboard, import a complete portfolio, validate live financials or run external fundraising actions.
