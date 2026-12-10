"""Self-contained, escaped offline management dashboard and draft pack."""
from html import escape

from operations import summary


def txt(value):
    return escape("Not evidenced" if value is None else str(value), quote=True)


def table(headers, rows):
    head = "".join("<th scope='col'>" + txt(v) + "</th>" for v in headers)
    body = "".join("<tr>" + "".join("<td>" + txt(v) + "</td>" for v in row) + "</tr>" for row in rows)
    if not body:
        body = "<tr><td colspan='" + str(len(headers)) + "'>No records imported</td></tr>"
    return "<div class='scroll'><table><thead><tr>" + head + "</tr></thead><tbody>" + body + "</tbody></table></div>"


def dashboard(report):
    s = summary(report)
    cards = "".join("<article><small>" + txt(label) + "</small><strong>" + txt(s[key]) + "</strong></article>"
                    for label, key in (("Ventures", "ventures"), ("Scored", "fully_scored_ventures"),
                                       ("Opportunities", "opportunities"), ("Forecasts", "forecast_scenarios"),
                                       ("Drafts to review", "drafts_needing_review"), ("Imported metrics", "imported_observations")))
    sections = [
        ("Portfolio readiness", table(["Venture", "Evidence %", "Score / 100", "Missing"],
                                     [(v["brand"], v["coverage_pct"], v["readiness_score"], ", ".join(v["missing"])) for v in report["readiness"]])),
        ("Funding opportunities", table(["Venture", "Opportunity", "Kind", "Deadline date", "Fit", "Timing"],
                                     [(o["venture_id"], o["title"], o["kind"], o["deadline"], o["fit"], o["timing"]) for o in report["opportunities"]])),
        ("Investor pipeline", table(["Venture", "Investor", "Stage", "Blocked"],
                                    [(i["venture_id"], i["name"], i["stage"], i["blocked"]) for i in report["pipeline"]])),
        ("Cash scenarios — minor currency units", table(["Venture", "Scenario", "Currency", "Closing cash", "First shortfall month"],
                                    [(f["venture_id"], f["scenario"], f["currency"], f["closing_cash_minor"], f["first_cash_shortfall_month"])
                                     for f in report["forecasts"]])),
        ("Imported traction — not independently verified", table(["Venture", "Metric", "Value", "Currency", "Period end", "Provider"],
                                    [(o["venture_id"], o["metric"], o["value"], o["currency"], o["period_end"], o["provider"])
                                     for o in report["observations"]])),
        ("Outreach review — no sending", table(["Draft", "Investor ID", "Review status"],
                                    [(d["id"], d["investor_id"], d["status"]) for d in report["draft_reviews"]]))]
    content = "".join("<section><h2>" + txt(title) + "</h2>" + value + "</section>" for title, value in sections)
    return """<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer"><title>iTechLounge Seed | Private workspace</title>
<style>
:root{color-scheme:light;--ink:#17273a;--muted:#576679;--line:#dce3ea;--accent:#116c64}
*{box-sizing:border-box}body{margin:0;font:16px/1.55 system-ui,sans-serif;background:#f3f6f8;color:var(--ink)}
main{max-width:1250px;margin:auto;padding:clamp(16px,4vw,48px)}header{margin-bottom:24px}
h1{font-size:clamp(24px,4vw,40px);line-height:1.15;margin:8px 0}h2{font-size:20px;margin:0 0 14px}
p,small{color:var(--muted)}.eyebrow{font-size:12px;font-weight:700;letter-spacing:.12em;color:var(--accent)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin-bottom:24px}
article,section{background:white;border:1px solid var(--line);border-radius:14px;padding:18px}
article strong{display:block;font-size:30px;line-height:1.3;font-variant-numeric:tabular-nums}
section{margin-bottom:16px}.scroll{overflow:auto}table{width:100%;border-collapse:collapse;text-align:left}
th,td{padding:12px;border-bottom:1px solid var(--line);vertical-align:top;overflow-wrap:anywhere}
th{font-size:13px;background:#eef3f5;min-width:110px}td{font-size:14px}
footer{font-size:13px;color:var(--muted)}@media(max-width:540px){section{padding:12px}th,td{padding:10px}}
</style></head><body><main><header><div class="eyebrow">ITECHLOUNGE / SEED • PRIVATE</div>
<h1>Fundraising overview</h1><p>As of """ + txt(report["as_of"]) + """. Evidence-based internal draft. No live sends, group consolidation or legal certification.</p>
</header><div class="grid">""" + cards + "</div>" + content + "<footer>Private generated report. Do not publish or upload to GitHub. Recheck deadlines and source evidence.</footer></main></body></html>"


def pack(report):
    # Escape HTML and use code spans avoided: plain-text fields inside Markdown.
    def line(value):
        return str(value).replace("\r", " ").replace("\n", " ").replace("<", "&lt;").replace(">", "&gt;")
    out = ["# iTechLounge Seed — internal investor pack outline",
           "", "**DRAFT — NOT APPROVED FOR INVESTOR DISTRIBUTION**",
           "", "As of: " + line(report["as_of"]), "",
           "## Review gates", "- Legal issuer, ownership and IP rights: confirm independently.",
           "- Funding ask, terms, cap table and disclosures: founder/legal review required.",
           "- Traction and forecasts: reconcile underlying records and assumptions.",
           "- No group totals until overlap, intercompany and currency review.", "",
           "## Portfolio"]
    for v in report["readiness"]:
        out += ["", "### " + line(v["brand"]), "- Evidence coverage: " + str(v["coverage_pct"]) + "%",
                "- Readiness score: " + line(v["readiness_score"]),
                "- Missing evidence: " + line(", ".join(v["missing"]))]
    out += ["", "## Evidence and due diligence checklist", "- Incorporation and cap table",
            "- IP assignments, licences and commercial rights", "- Accounts, revenue reconciliation and cash balances",
            "- Product deployment, security, privacy and compliance", "- Customer contracts and retention",
            "- Market sources, financial assumptions and risk register", "",
            "## Scenario overview (not actuals)"]
    for f in report["forecasts"]:
        out.append("- " + line(f["venture_id"]) + " / " + line(f["scenario"]) + ": closing cash " +
                   line(f["closing_cash_minor"]) + " " + line(f["currency"]) + " minor units.")
    out += ["", "## Next actions", "Review missing evidence, create venture-specific pitch narrative and obtain approval before external disclosure."]
    return "\n".join(out) + "\n"
