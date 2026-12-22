import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:http";
import { randomUUID, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  courses,
  phases,
  sectors,
  approvals,
} from "../retired-training/aviation/data.mjs";
import { banks, labs } from "../retired-training/aviation/practice.mjs";
const roles = ["learner", "tutor", "employer", "coordinator", "reviewer"];
const flow = {
  requested: ["coordinator", "screened"],
  screened: ["tutor", "prepared"],
  prepared: ["coordinator", "offered"],
  offered: ["learner", "consented"],
  consented: ["employer", "accepted"],
  accepted: ["coordinator", "cleared"],
  cleared: ["employer", "supervised"],
  supervised: ["tutor", "assessed"],
  assessed: ["reviewer", "reviewed"],
  reviewed: ["employer", "feedback"],
  feedback: ["coordinator", "closed"],
};
const valid = (x) => typeof x === "string" && /^[A-Za-z0-9_-]{2,48}$/.test(x);
const index = (x, a) => Number.isInteger(x) && x >= 0 && x < a.length;
const check = (ok) => {
  if (!ok) throw new Error("denied");
};
export function service(path, users) {
  const auth = new Map();
  for (const u of users) {
    check(
      valid(u.id) &&
        roles.includes(u.role) &&
        ["UK", "DE", "PK"].includes(u.region) &&
        /^[a-f0-9]{64}$/.test(u.digest) &&
        !auth.has(u.digest) &&
        ![...auth.values()].some((v) => v.id === u.id),
    );
    auth.set(u.digest, { id: u.id, role: u.role, region: u.region });
  }
  check(auth.size);
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY, region TEXT NOT NULL, ref TEXT NOT NULL, actor TEXT NOT NULL, stamp TEXT DEFAULT CURRENT_TIMESTAMP, data TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS by_tenant ON events(region,ref,seq);`);
  const read = db.prepare(
    "SELECT seq,ref,actor,stamp,data FROM events WHERE region=? ORDER BY seq",
  );
  const write = db.prepare(
    "INSERT INTO events(region,ref,actor,data) VALUES(?,?,?,?)",
  );
  function processAction(u, b) {
    const local = [...auth.values()].filter((p) => p.region === u.region);
    const { id, role, region } = u,
      admin = role === "coordinator",
      review = role === "reviewer";
    const events = read
      .all(region)
      .map(({ data, ...e }) => ({ ...e, ...JSON.parse(data) }));
    const latest = new Map(events.map((e) => [e.ref, e]));
    const save = (ref, data) =>
      write.run(region, ref, id, JSON.stringify(data));
    const owned = (e) => admin || review || e.learner === id || e.tutor === id;
    const verified = (host, sector) =>
      latest.get("host-" + host + "-" + sector)?.state === "verified";
    const visible = (e) =>
      owned(e) ||
      (role === "employer" &&
        e.employer === id &&
        verified(id, e.sector) &&
        [
          "consented",
          "accepted",
          "cleared",
          "supervised",
          "assessed",
          "reviewed",
          "feedback",
          "closed",
        ].includes(e.state));
    if (b.action === "read") {
      const rows = [...latest.values()].filter(visible).map((e) => {
        if (role === "employer")
          return {
            ref: e.ref,
            seq: e.seq,
            state: e.state,
            sector: e.sector,
            course: e.course,
            next: flow[e.state]?.[0] === role ? flow[e.state][1] : null,
          };
        return {
          ...e,
          next: flow[e.state]?.[0] === role ? flow[e.state][1] : null,
          history: events
            .filter((a) => a.ref === e.ref)
            .map((a) => [a.stamp, a.actor, a.state]),
        };
      });
      return {
        user: u,
        rows,
        people: admin
          ? local.filter((x) => ["tutor", "employer"].includes(x.role))
          : [],
      };
    }
    if(b.action==="study"){
      check(role==="learner"&&index(b.course,courses)&&Number.isInteger(b.total)&&Number.isInteger(b.score)&&b.total>0&&b.total<=100&&b.score>=0&&b.score<=b.total)
      save("study-"+id+"-"+b.course,{state:"practice",learner:id,module:b.course,score:b.score,total:b.total,verified:false})
      return
    }
    if (b.action === "apply") {
      check(
        role === "learner" &&
          index(b.course, courses) &&
          index(b.sector, sectors),
      );
      check(
        ![...latest.values()].some(
          (e) =>
            e.learner === id &&
            e.course === b.course &&
            !["closed", "withdrawn"].includes(e.state),
        ),
      );
      save(randomUUID(), {
        state: "requested",
        learner: id,
        sector: b.sector,
        course: b.course,
      });
      return;
    }
    if (b.action === "agreement") {
      check(valid(b.host) && valid(b.evidence) && index(b.sector, sectors));
      const ref = "host-" + b.host + "-" + b.sector;
      const previous = latest.get(ref);
      check((previous?.seq ?? 0) === b.seq);
      check(local.some((x) => x.id === b.host && x.role === "employer"));
      check(
        (admin && ["proposed", "paused"].includes(b.stage)) ||
          (review &&
            previous?.state === "proposed" &&
            previous.actor !== id &&
            b.stage === "verified"),
      );
      save(ref, {
        host: b.host,
        sector: b.sector,
        evidence: b.evidence,
        state: b.stage,
      });
      return;
    }
    if (b.action === "permit") {
      check(valid(b.scope) && valid(b.evidence) && index(b.bodyId, approvals));
      const territory = approvals[b.bodyId][4];
      check(!territory || territory === region);
      const ref = "permit-" + b.bodyId + "-" + b.scope,
        old = latest.get(ref);
      check(
        (old?.seq ?? 0) === b.seq &&
          (admin || (review && old?.state === "logged" && old.actor !== id)),
      );
      const due = admin ? b.due : old.due;
      check(
        typeof due === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(due) &&
          new Date(due).toISOString().slice(0, 10) === due &&
          due >= new Date().toISOString().slice(0, 10),
      );
      save(ref, {
        scope: b.scope,
        bodyId: b.bodyId,
        due,
        evidence: b.evidence,
        sourceEvidence: admin ? b.evidence : old.evidence,
        state: admin ? "logged" : "internally checked",
      });
      return;
    }
    if (b.action === "gate") {
      check(index(b.phase, phases) && valid(b.evidence));
      const ref = "phase-" + b.phase,
        previous = latest.get(ref);
      check((previous?.seq ?? 0) === b.seq);
      check(
        admin ||
          (review && previous?.state === "submitted" && previous.actor !== id),
      );
      save(ref, {
        state: admin ? "submitted" : "checked",
        phase: b.phase,
        evidence: b.evidence,
      });
      return;
    }
    const e = latest.get(b.ref);
    check(
      e &&
        visible(e) &&
        e.seq === b.seq &&
        e.learner &&
        e.state !== "closed" &&
        e.state !== "withdrawn",
    );
    const { ref, seq, stamp, actor, ...next } = e;
    if (b.action === "withdraw") {
      check(e.learner === id);
      next.state = "withdrawn";
    } else if (b.action === "practice") {
      check(
        e.learner === id &&
          ["requested", "screened", "prepared"].includes(e.state),
      );
      const p = b.practice;
      check(typeof p.kind === "string" && /^(bank|lab)-\d+$/.test(p.kind));
      const [group, num] = p.kind.split("-"),
        n = Number(num);
      check(group === "bank" ? index(n, banks) : index(n, labs));
      const total = group === "bank" ? banks[n].length : 1;
      check(Number.isInteger(p.score) && p.score >= 0 && p.score <= total);
      next.practice = { kind: p.kind, score: p.score, total, verified: false };
    } else {
      check(
        b.action === "advance" &&
          flow[e.state]?.[0] === role &&
          valid(b.evidence),
      );
      if (e.employer) check(verified(e.employer, e.sector));
      next.state = flow[e.state][1];
      next.evidence = b.evidence;
      if (e.state === "requested") {
        check(
          local.some((x) => x.role === "tutor" && x.id === b.tutor) &&
            local.some((x) => x.role === "employer" && x.id === b.employer),
        );
        check(verified(b.employer, e.sector));
        next.tutor = b.tutor;
        next.employer = b.employer;
      }
      if (e.state === "accepted") {
        check(
          [
            "safeguarding",
            "insurance",
            "pay",
            "access",
            "supervision",
            "age",
          ].every((k) => b[k] === true),
        );
        next.checks = true;
      }
      if (e.state === "offered") check(b.consent === true);
      if (e.state === "supervised") {
        check(["revise", "met"].includes(b.outcome));
        next.assessment = b.outcome;
        if (b.outcome === "revise") next.state = "cleared";
      }
      if (e.state === "reviewed") {
        check(
          ["interview", "noVacancy", "furtherTraining"].includes(b.outcome),
        );
        next.feedback = b.outcome;
      }
    }
    save(ref, next);
  }
  return createServer(async (req, res) => {
    const send = (status, payload) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(JSON.stringify(payload));
    };
    const pages = [
      "/aviation.html",
      "/aviation/dispatch-path.mjs", "/aviation/dispatch-log.mjs", "/aviation/dashboard.mjs", "/aviation/routes.mjs", "/aviation/app.mjs", "/aviation/classroom.mjs", "/aviation/lab.mjs", "/aviation/workbench.mjs", "/aviation/cases.mjs",
      "/aviation/cloud.mjs", "/aviation/ground.mjs", "/aviation/study.mjs", "/aviation/lessons.mjs", "/aviation/mock.mjs",
      "/aviation/practice.mjs",
      "/aviation/data.mjs",
      "/aviation/style.css",
    ];
    const url = req.url.split("?")[0];
    if (req.method === "GET" && pages.includes(url)) {
      res.writeHead(200, {
        "Content-Type":
          (url.endsWith("html")
            ? "text/html"
            : url.endsWith("css")
              ? "text/css"
              : "text/javascript") + "; charset=utf-8",
        "Content-Security-Policy":
          "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
        "Referrer-Policy": "no-referrer",
      });
      return res.end(readFileSync(new URL("../retired-training" + url, import.meta.url)));
    }
    if (
      req.method !== "POST" ||
      url !== "/aviation-api" ||
      req.headers["content-type"] !== "application/json"
    )
      return send(404, {});
    const key = req.headers.authorization || "";
    const user = key.startsWith("Bearer ")
      ? auth.get(createHash("sha256").update(key.slice(7)).digest("hex"))
      : null;
    if (!user) return send(401, {});
    let transaction = false;
    try {
      let raw = "";
      for await (const part of req) {
        raw += part;
        check(raw.length <= 4096);
      }
      db.exec("BEGIN IMMEDIATE");
      transaction = true;
      const result = processAction(user, JSON.parse(raw));
      db.exec("COMMIT");
      transaction = false;
      send(200, result || { ok: true });
    } catch {
      if (transaction) db.exec("ROLLBACK");
      send(403, {});
    }
  }).on("close", () => db.close());
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.umask(0o077);
  service(
    process.env.ACADEMY_DB ||
      (() => {
        throw Error("Set ACADEMY_DB");
      })(),
    JSON.parse(process.env.ACADEMY_USERS || "[]"),
  ).listen(Number(process.env.PORT || 8787), "127.0.0.1");
}
