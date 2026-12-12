import test from "node:test";
import assert from "node:assert/strict";
import { aggregateRegistry, parseGroupSnapshot, parseGroupSnapshotText, registryRepository } from "../src/lib/group-evidence.ts";
const now = Date.parse("2026-12-12T16:00:00.000Z");
const date = "2026-12-12T15:00:00.000Z";
const revision = "a".repeat(40);
const rows = [
  { sourceRow: 1, architectureRole: "landlord", auditStatus: "Repo audit pending", repositoryUrl: "https://github.com/Example/Product.git", name: "PRIVATE_NAME", secret: "PRIVATE_SECRET" },
  { sourceRow: 2, architectureRole: "tenant", auditStatus: "Other", repositoryUrl: "https://github.com/example/product/" },
  { sourceRow: 3, architectureRole: "unexpected", auditStatus: "Repo audit pending", repositoryUrl: "https://example.com/app" },
];
test("aggregate only: count valid mappings, deduplicate, preserve unknown role count", () => {
  const s = aggregateRegistry(rows, revision, date, now);
  assert.deepEqual([s.sourceRows, s.githubRows, s.distinctRepositories, s.pendingRows], [3, 2, 1, 2]);
  assert.equal(s.roles.other, 1);
  assert.equal(s.roles.landlord, 1);
  assert.equal(s.roles.tenant, 1);
  assert.doesNotMatch(JSON.stringify(s), /PRIVATE|example\.com|github\.com/);
  assert.deepEqual(parseGroupSnapshotText(JSON.stringify(s), now), s);
});
test("reject duplicates, malformed rows, future and invalid revision", () => {
  assert.throws(() => aggregateRegistry([rows[0], rows[0]], revision, date, now));
  assert.throws(() => aggregateRegistry([{ sourceRow: 1 }], revision, date, now));
  assert.throws(() => aggregateRegistry(rows, "latest", date, now));
  assert.throws(() => aggregateRegistry(rows, revision, "2027-01-01T00:00:00.000Z", now));
  assert.throws(() => aggregateRegistry(rows, revision, "2026-02-30T00:00:00.000Z", now));
});
test("reject extra properties, inconsistent counts, non-integers and oversized inputs", () => {
  const s = aggregateRegistry(rows, revision, date, now);
  for (const patch of [{ customer: "secret" }, { githubRows: 5 }, { distinctRepositories: 3 }, { pendingRows: -1 }, { sourceRows: 1.2 }, { roles: { ...s.roles, tenant: 0 } }, { roles: { ...s.roles, extra: 0 } }]) {
    assert.throws(() => parseGroupSnapshot({ ...s, ...patch }, now));
  }
  assert.throws(() => parseGroupSnapshotText(" ".repeat(17000), now));
  assert.throws(() => parseGroupSnapshotText("invalid", now));
});
test("only exact https GitHub repo roots qualify", () => {
  for (const url of ["http://github.com/example/repo", "https://github.com/example/repo/tree/main", "https://github.com.evil.com/example/repo", "https://github.com/example/repo?secret=x", "https://github.com/example/..", "https://github.com/example/.git", "https://github.com:443/example/repo", "https://user@github.com/example/repo", null]) {
    assert.equal(registryRepository(url), null);
  }
  assert.equal(registryRepository("https://github.com/Example/Repo.git"), "example/repo");
});
test("empty registry means zero recorded rows, not live readiness", () => {
  assert.equal(aggregateRegistry([], revision, date, now).sourceRows, 0);
});
