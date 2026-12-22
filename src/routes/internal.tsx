import { InvestorWorkspace } from "@/components/investor-workspace";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Activity, Boxes, ExternalLink, ListChecks, Upload, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { WorkspaceHeader } from "@/components/workspace-navigation";
import { MobileTabBar } from "@/components/MobileTabBar";
import { SiteFooter } from "@/components/SiteFooter";
import { BRANDS, TARGET_BRAND_COUNT } from "@/lib/brands";
import { lockPortfolio, requirePortfolioUnlocked } from "@/lib/portfolio-gate.functions";
import { MAX_SNAPSHOT_BYTES, parseGroupSnapshotText, ROLE_KEYS, type GroupSnapshot } from "@/lib/group-evidence";
import { GROUP_PHASES, RELEASE_GATES } from "@/lib/group-roadmap";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/internal")({
  beforeLoad: async () => {
    if (!(await requirePortfolioUnlocked()).unlocked) {
      throw redirect({ to: "/portfolio/unlock", search: { error: undefined } });
    }
  },
  head: () => ({ meta: [
    { title: "Group readiness — iTechLounge" },
    { name: "robots", content: "noindex,nofollow" },
  ] }),
  component: GroupWorkspace,
});

function GroupWorkspace() {
  const { lang } = useLang();
  const de = lang === "de";
  const tr = (en: string, german: string) => de ? german : en;
  const lock = useServerFn(lockPortfolio);
  const [snapshot, setSnapshot] = useState<GroupSnapshot | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const generation = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  async function importSnapshot(file: File | undefined) {
    const current = ++generation.current;
    setSnapshot(null);
    setError(false);
    setLoading(false);
    if (!file) return;
    if (file.size > MAX_SNAPSHOT_BYTES) { setError(true); return; }
    setLoading(true);
    try {
      const result = parseGroupSnapshotText(await file.text());
      if (current === generation.current) setSnapshot(result);
    } catch {
      if (current === generation.current) setError(true);
    } finally {
      if (current === generation.current) setLoading(false);
    }
  }
  function clearSnapshot() {
    ++generation.current;
    setSnapshot(null); setLoading(false); setError(false);
    if (fileInput.current) fileInput.current.value = "";
  }
  const unavailable = tr("Not imported", "Nicht importiert");
  const sections = [
    ["overview", tr("Overview", "Übersicht"), Activity],
    ["registry", tr("Registry", "Register"), Boxes],
    ["roadmap", tr("Roadmap", "Roadmap"), ListChecks],
    ["gates", tr("Release gates", "Freigaben"), ShieldCheck],
  ] as const;
  const roleLabels = [
    tr("Standalone candidates", "Eigenständige Kandidaten"), tr("Vertical products", "Branchenprodukte"),
    tr("Landlords", "Mandantenplattformen"), tr("Regional variants", "Regionale Varianten"),
    tr("Platform landlord", "Zentralplattform"), tr("Tenants", "Mandanten"),
    tr("Merge candidates", "Fusionskandidaten"), tr("Shared modules", "Gemeinsame Module"), tr("Other", "Sonstige"),
  ];
  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }
  return (
    <div className="min-h-screen bg-background text-foreground">
      <WorkspaceHeader area="portfolio" title={tr("Group readiness", "Konzernbereitschaft")}
        subtitle={tr("Planning and imported evidence", "Planung und importierte Nachweise")}
        onLock={async () => { clearSnapshot(); await lock({}); window.location.assign("/portfolio/unlock"); }} />
      <main id="workspace-main" tabIndex={-1} className="mx-auto max-w-7xl space-y-8 px-4 py-8 pb-tabbar sm:px-6 md:pb-12">
        <InvestorWorkspace role="founder" />
        <section id="overview" className="scroll-mt-32 space-y-5">
          <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">iTechLounge / Group</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{tr("Portfolio command centre", "Portfolio-Cockpit")}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {tr("Planning-only workspace. Catalogue counts and local aggregate imports are not live operations, audited financials or production approval. Do not upload confidential records.", "Planungsbereich. Katalogzahlen und lokale Aggregatimporte sind kein Livebetrieb, keine geprüften Finanzen und keine Produktionsfreigabe. Keine vertraulichen Daten hochladen.")}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="https://omniqora.itechlounge.co.uk/app/control-plane" target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
                {tr("Open Omniqora", "Omniqora öffnen")} <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link to="/portfolio" className="inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-medium">
                {tr("Browse brands", "Marken ansehen")}
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              [tr("Catalogue entries", "Katalogeinträge"), BRANDS.length],
              [tr("Planning target", "Planziel"), TARGET_BRAND_COUNT],
              [tr("Registry rows", "Registerzeilen"), snapshot?.sourceRows ?? unavailable],
              [tr("Marked audit pending", "Prüfung ausstehend"), snapshot?.pendingRows ?? unavailable],
            ].map(([name, value]) => (
              <div key={name} className="min-w-0 rounded-xl border bg-card p-4">
                <p className="text-xs text-muted-foreground">{name}</p>
                <p className="mt-2 break-words text-lg font-semibold tabular-nums sm:text-2xl">{value}</p>
              </div>
            ))}
          </div>
          <nav aria-label={tr("Workspace sections", "Arbeitsbereiche")} className="hidden flex-wrap gap-2 md:flex">
            {sections.map(([id, label]) => <a key={id} href={"#" + id} className="rounded-lg border px-4 py-2 text-sm">{label}</a>)}
          </nav>
        </section>
        <section id="registry" className="scroll-mt-32 space-y-4 rounded-2xl border bg-card p-5 sm:p-7">
          <h2 className="text-xl font-semibold">{tr("Omniqora registry evidence", "Omniqora-Registernachweis")}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{tr("Import an aggregate v1 export from an authorised checkout. The file is processed in memory in this browser, not sent to a server or saved. Revision and date are supplied by the exporter, not independently authenticated.", "Aggregat-Export v1 aus einem autorisierten Checkout importieren. Die Datei wird nur im Browserspeicher verarbeitet, nicht übertragen oder gespeichert. Revision und Datum sind nicht unabhängig bestätigt.")}</p>
          <label htmlFor="registry-file" className="flex items-center gap-2 text-sm font-medium"><Upload className="h-4 w-4" aria-hidden="true" />{tr("Choose aggregate JSON (max 16 KiB)", "Aggregat-JSON wählen (max. 16 KiB)")}</label>
          <input id="registry-file" ref={fileInput} type="file" accept=".json,application/json" className="block w-full max-w-full rounded-lg border p-2 text-sm"
            onChange={(event) => void importSnapshot(event.currentTarget.files?.[0])} />
          <button type="button" onClick={clearSnapshot} className="min-h-11 rounded-lg border px-4 text-sm">{tr("Clear import", "Import löschen")}</button>
          <div role="status" aria-live="polite">
            {loading && <p className="text-sm">{tr("Reading snapshot…", "Momentaufnahme wird gelesen…")}</p>}
            {error && <p className="text-sm text-destructive">{tr("Import rejected. Use a valid aggregate v1 JSON file with reconciled counts.", "Import abgelehnt. Gültige Aggregat-JSON-Datei v1 mit abgestimmten Summen verwenden.")}</p>}
            {!snapshot && !loading && !error && <p className="text-sm text-muted-foreground">{tr("No evidence imported. Live readiness is unknown.", "Kein Nachweis importiert. Live-Bereitschaft unbekannt.")}</p>}
          </div>
          {snapshot && <div className="space-y-4">
            <p className="break-all text-xs text-muted-foreground">{tr("Imported, unverified", "Importiert, nicht verifiziert")} · {snapshot.observedAt} · {snapshot.sourceRevision}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[[tr("GitHub mapping rows", "GitHub-Zuordnungen"), snapshot.githubRows],
                [tr("Distinct repositories", "Unterschiedliche Repositories"), snapshot.distinctRepositories],
                [tr("Repeated repo mappings", "Wiederholte Zuordnungen"), snapshot.githubRows - snapshot.distinctRepositories],
                [tr("No GitHub mapping", "Ohne GitHub-Zuordnung"), snapshot.sourceRows - snapshot.githubRows],
                [tr("Not marked pending", "Nicht als ausstehend markiert"), snapshot.sourceRows - snapshot.pendingRows],
              ].map(([name, value]) => <div key={name} className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">{name}</p><p className="text-xl font-semibold">{value}</p></div>)}
            </div>
            <p className="text-xs text-muted-foreground">{tr("A repeated repository may be intentional. Not marked pending does not mean audited.", "Wiederholte Zuordnungen können beabsichtigt sein. Nicht ausstehend bedeutet nicht geprüft.")}</p>
            <dl className="grid gap-2 sm:grid-cols-2">
              {ROLE_KEYS.map((key, index) => <div key={key} className="flex justify-between gap-3 rounded-lg border px-3 py-2 text-sm"><dt>{roleLabels[index]}</dt><dd className="font-semibold tabular-nums">{snapshot.roles[key]}</dd></div>)}
            </dl>
          </div>}
        </section>
        <section id="roadmap" className="scroll-mt-32 space-y-4">
          <h2 className="text-xl font-semibold">{tr("Delivery workstreams", "Umsetzungsbereiche")}</h2>
          <p className="text-sm text-muted-foreground">{tr("Acceptance requirements, not completion claims.", "Abnahmeanforderungen, keine Fertigstellungsnachweise.")}</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {GROUP_PHASES.map(([id, en, german, requirement, germanRequirement]) => <article key={id} className="rounded-xl border bg-card p-4">
              <p className="text-xs font-semibold text-primary">{id}</p>
              <h3 className="mt-2 font-semibold">{tr(en, german)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tr(requirement, germanRequirement)}</p>
            </article>)}
          </div>
        </section>
        <section id="gates" className="scroll-mt-32 space-y-4 rounded-2xl border bg-card p-5 sm:p-7">
          <h2 className="text-xl font-semibold">{tr("Production acceptance", "Produktionsabnahme")}</h2>
          <p className="text-sm text-muted-foreground">{tr("These gates require independently verified product evidence. This workspace cannot approve a release.", "Diese Freigaben erfordern unabhängig geprüfte Produktnachweise. Dieser Bereich kann kein Release freigeben.")}</p>
          <ul className="grid gap-3 sm:grid-cols-2">{RELEASE_GATES.map(([en, german]) => <li key={en} className="flex gap-3 rounded-lg border p-3 text-sm"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span>{tr(en, german)}</span></li>)}</ul>
        </section>
      </main>
      <div className="pb-tabbar md:pb-0"><SiteFooter /></div>
      <MobileTabBar items={sections.map(([id, label, icon]) => ({ label, icon, onClick: () => jump(id) }))} />
    </div>
  );
}
