import { divisionOf, divisions, conflicts } from "@/lib/divisions";
import { useState, useRef } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ClipboardList, FolderOpen } from "lucide-react";
import { Dialog, DialogTitle, DialogContent, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BRANDS } from "@/lib/brands";
import names from "@/lib/selection-names.json";
import {
  checkedDocument,
  maxSize,
  selection,
  structures,
  type Workspace,
} from "@/lib/investor-exchange";
import { getInvestorDocument } from "@/lib/investor-document.functions";
import { requirePortfolioUnlocked } from "@/lib/portfolio-gate.functions";
import { useLang } from "@/lib/i18n";

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const field = "min-w-0 w-full rounded-lg border bg-background px-3 py-2 text-base";
const catalogue = BRANDS.flatMap((b) => {
  const title = names[b.id as keyof typeof names];
  return title
    ? [{ title, division: divisionOf(b.id), region: b.region ?? "DE", summary: b.tagline }]
    : [];
});
function Picker() {
  const [chosen, choose] = useState(new Map<string, string>());
  const [review, setReview] = useState(false);
  const [query, search] = useState("");
  const [division, setDivision] = useState("");
  const [warning, setWarning] = useState("");
  const [region, setRegion] = useState("");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [route, setRoute] = useState(structures[0]);
  const filtered = catalogue.filter(
    (b) =>
      (!division || b.division === division) &&
      (!region || b.region === region) &&
      [b.title, b.division, b.summary].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  function change(title: string, amount?: string) {
    const next = new Map(chosen);
    if (amount === undefined) next.delete(title);
    else next.set(title, amount);
    if (conflicts([...next.keys()], catalogue)) {
      setWarning(
        "Choose either a whole division or its brands. Remove the overlapping choice first.",
      );
      return;
    }
    setWarning("");
    choose(next);
    if (!next.size) setReview(false);
  }
  let request: ReturnType<typeof selection> | null;
  try {
    request = selection(chosen, name, route, notes);
  } catch {
    request = null;
  }
  const total = request?.projects.reduce((sum, item) => sum + (item.eur ?? 0), 0) ?? 0;
  function download() {
    if (!request) return;
    const a = document.createElement("a");
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(request, null, 2)], { type: "application/json" }),
    );
    a.href = url;
    a.download = "Amersons-Interest.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-y py-3">
        <strong aria-live="polite">
          {chosen.size} selected · {currency.format(total)}
        </strong>
        <Button disabled={!chosen.size} onClick={() => setReview(!review)}>
          {review ? "Back to brands" : "Review selection"}
        </Button>
      </div>
      {warning && (
        <p role="alert" className="py-1 text-sm text-destructive">
          {warning}
        </p>
      )}
      {review ? (
        <div className="min-h-0 space-y-4 overflow-y-auto py-4">
          <p>Use whole euros without separators. Leave an amount blank to request information.</p>
          {Array.from(chosen, ([brand, v]) => (
            <div key={brand} className="flex flex-wrap items-center gap-2 border-b pb-3">
              <label className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <b className="min-w-32 flex-1">{brand}</b>
                <input
                  aria-label={brand + " in euros"}
                  placeholder="EUR"
                  className={field + " max-w-44"}
                  inputMode="numeric"
                  maxLength={12}
                  value={v}
                  onChange={(e) => change(brand, e.target.value)}
                />
              </label>
              <Button variant="outline" onClick={() => change(brand)}>
                Remove
              </Button>
            </div>
          ))}
          {!request && <p role="alert">Enter positive whole euros or leave the amount blank.</p>}
          <label className="block">
            Name or reference (optional)
            <input
              className={field}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block">
            Preferred structure
            <select className={field} value={route} onChange={(e) => setRoute(e.target.value)}>
              {structures.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="block">
            Questions or preferred timing
            <textarea
              className={field}
              maxLength={1600}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <p>
            Download and privately return the JSON to the founder. No automatic submission or
            payment. Leave out bank details. The founder reviews each issuer before proposing
            equity.
          </p>
          <Button disabled={!request} onClick={download}>
            Download selection (.json)
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <select
              aria-label="Division"
              className={field + " flex-1 min-w-44"}
              value={division}
              onChange={(e) => {
                setDivision(e.target.value);
                setRegion("");
                search("");
                setWarning("");
              }}
            >
              <option value="">All divisions</option>
              {divisions.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            {division && (
              <Button
                variant="outline"
                aria-pressed={chosen.has(division)}
                onClick={() => change(division, chosen.has(division) ? undefined : "")}
              >
                {chosen.has(division) ? "Remove division" : "Select whole division"}
              </Button>
            )}
          </div>
          {division && (
            <p className="text-xs text-muted-foreground">
              Division scope is agreed separately, regardless of search or market filters. A
              division does not establish ownership.
            </p>
          )}
          <div className="flex gap-2 py-3">
            <input
              className={field}
              type="search"
              placeholder="Search brands"
              aria-label="Search brands"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              className={field + " max-w-32"}
              aria-label="Market"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            >
              <option value="">All markets</option>
              <option>DE</option>
              <option>UK</option>
              <option>INT</option>
            </select>
          </div>
          <div className="min-h-0 overflow-y-auto">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map(({ title, summary, region, division }) => (
                <article key={title} className="flex flex-col gap-2 rounded-xl border p-4">
                  <small>
                    {division} · {region}
                  </small>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="flex-1 text-sm text-muted-foreground">{summary}</p>
                  <Button
                    variant={chosen.has(title) ? "default" : "outline"}
                    aria-pressed={chosen.has(title)}
                    onClick={() => change(title, chosen.has(title) ? undefined : "")}
                  >
                    {chosen.has(title) ? "Selected · remove" : "Select"}
                  </Button>
                </article>
              ))}
            </div>
            {!filtered.length && <p>No results. Try another search or market.</p>}
          </div>
        </>
      )}
    </div>
  );
}

export function InvestorWorkspace({ role }: { role: Workspace }) {
  const founder = role === "founder";
  const de = useLang().lang === "de";
  const [html, setHtml] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const source = useRef<HTMLInputElement>(null);
  const getPack = useServerFn(getInvestorDocument);
  const portfolio = useServerFn(requirePortfolioUnlocked);
  const title = founder
    ? "Founder Desk"
    : de
      ? "Projekte auswählen (EN)"
      : "Choose divisions, brands and amounts";
  async function launch(file?: File) {
    setError("");
    setBusy(true);
    try {
      if (founder) {
        if (!file || !(await portfolio()).unlocked) throw new Error();
      } else {
        const result = await getPack();
        if (!result.access) throw new Error();
        if (!file) setHtml(result.html);
      }
      if (file) {
        if (file.size > maxSize) throw new Error();
        setHtml(await checkedDocument(role, new Uint8Array(await file.arrayBuffer())));
      }
      setOpen(true);
    } catch {
      setError(
        "Cannot open this workspace. Check your session and use the original, unmodified English file.",
      );
    } finally {
      setBusy(false);
    }
  }
  function close() {
    if (window.confirm("Close this workspace? Unsaved entries will be lost.")) {
      setOpen(false);
      setHtml(null);
    }
  }
  return (
    <section className="my-4 rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {founder
              ? "Open your private Division Founder Desk HTML for division offers or the previous Plus file for older requests, then import a selection or enter a PDF response manually. Your file stays on this device."
              : "Choose a division or a brand. Open the latest full selector for the group model and extended catalogue. Indicate amounts in euros and request a proposal. No commitments or guaranteed returns."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!founder && (
            <Button disabled={busy} onClick={() => launch()}>
              <ClipboardList />
              Choose projects
            </Button>
          )}
          <Button
            disabled={busy}
            variant={founder ? "default" : "outline"}
            onClick={() => source.current?.click()}
          >
            <FolderOpen />
            {founder ? "Open Founder Desk" : "Open full selector"}
          </Button>
          <input
            type="file"
            hidden
            ref={source}
            aria-label={title}
            accept=".html"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void launch(file);
            }}
          />
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <Dialog
        open={open}
        onOpenChange={(v) => {
          if (!v) close();
        }}
      >
        <DialogContent
          className="flex h-[95dvh] w-[96vw] max-w-6xl flex-col gap-2 p-3 sm:p-5"
          onPointerDownOutside={(ev) => ev.preventDefault()}
        >
          <DialogTitle className="pr-9">{title}</DialogTitle>
          <DialogDescription>
            Private session · Save your work before closing. No automatic submission.
          </DialogDescription>
          {open &&
            (html ? (
              <iframe
                className="min-h-0 w-full flex-1 rounded-lg border"
                title={title}
                sandbox="allow-scripts allow-downloads allow-modals"
                referrerPolicy="no-referrer"
                srcDoc={html}
              />
            ) : (
              !founder && <Picker />
            ))}
        </DialogContent>
      </Dialog>
    </section>
  );
}
