// Public-safe aggregate exchange. This is an import contract, not authenticated live evidence.
export const ROLE_KEYS = [
  "standalone_candidate", "vertical_product", "landlord", "regional_variant",
  "platform_landlord", "tenant", "merge_candidate", "shared_module", "other",
] as const;
export type RegistryRole = (typeof ROLE_KEYS)[number];
export type GroupSnapshot = {
  schemaVersion: 1;
  source: "omniqora_registry_export";
  sourceRevision: string;
  observedAt: string;
  sourceRows: number;
  githubRows: number;
  distinctRepositories: number;
  pendingRows: number;
  roles: Record<RegistryRole, number>;
};
export const MAX_SNAPSHOT_BYTES = 16_384;
const MAX_ROWS = 10_000;
const fields = ["schemaVersion", "source", "sourceRevision", "observedAt", "sourceRows",
  "githubRows", "distinctRepositories", "pendingRows", "roles"];
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function exactKeys(value: Record<string, unknown>, keys: readonly string[]) {
  return Object.keys(value).length === keys.length &&
    keys.every((key) => Object.prototype.hasOwnProperty.call(value, key));
}
function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= MAX_ROWS;
}
function validTimestamp(value: unknown, now: number): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return false;
  const ms = Date.parse(value);
  return Number.isFinite(ms) && new Date(ms).toISOString() === value && ms <= now;
}
export function parseGroupSnapshot(value: unknown, now = Date.now()): GroupSnapshot {
  if (!Number.isFinite(now) || !record(value) || !exactKeys(value, fields) ||
      value.schemaVersion !== 1 || value.source !== "omniqora_registry_export" ||
      typeof value.sourceRevision !== "string" || !/^[a-f0-9]{40}$/.test(value.sourceRevision) ||
      !validTimestamp(value.observedAt, now) || !count(value.sourceRows) ||
      !count(value.githubRows) || !count(value.distinctRepositories) || !count(value.pendingRows) ||
      value.githubRows > value.sourceRows || value.distinctRepositories > value.githubRows ||
      value.pendingRows > value.sourceRows || !record(value.roles) || !exactKeys(value.roles, ROLE_KEYS)) {
    throw new Error("Invalid aggregate registry snapshot");
  }
  const roles = {} as Record<RegistryRole, number>;
  for (const key of ROLE_KEYS) {
    const n = value.roles[key];
    if (!count(n)) throw new Error("Invalid role count");
    roles[key] = n;
  }
  if (Object.values(roles).reduce((a, b) => a + b, 0) !== value.sourceRows) {
    throw new Error("Role totals do not reconcile");
  }
  return {
    schemaVersion: 1, source: "omniqora_registry_export", sourceRevision: value.sourceRevision,
    observedAt: value.observedAt, sourceRows: value.sourceRows, githubRows: value.githubRows,
    distinctRepositories: value.distinctRepositories, pendingRows: value.pendingRows, roles,
  };
}
export function parseGroupSnapshotText(text: string, now = Date.now()): GroupSnapshot {
  if (new TextEncoder().encode(text).byteLength > MAX_SNAPSHOT_BYTES) {
    throw new Error("Snapshot is too large");
  }
  return parseGroupSnapshot(JSON.parse(text), now);
}
export function registryRepository(value: unknown): string | null {
  if (typeof value !== "string") return null;
  // Restrict to exact HTTPS repository roots; don't treat a hosted app or branch as a repository.
  const match = /^https:\/\/github\.com\/([a-z\d][a-z\d-]{0,38})\/([a-z\d_.-]{1,100})\/?$/i.exec(value);
  if (!match) return null;
  const name = match[2].replace(/\.git$/i, "");
  if (!name || name === "." || name === "..") return null;
  return (match[1] + "/" + name).toLowerCase();
}
export function aggregateRegistry(rows: unknown, revision: string, observedAt: string, now = Date.now()): GroupSnapshot {
  if (!Array.isArray(rows) || rows.length > MAX_ROWS) throw new Error("Invalid registry rows");
  const roles = Object.fromEntries(ROLE_KEYS.map((key) => [key, 0])) as Record<RegistryRole, number>;
  const seen = new Set<number>();
  const repositories = new Set<string>();
  let githubRows = 0;
  let pendingRows = 0;
  for (const row of rows) {
    if (!record(row) || !count(row.sourceRow) || row.sourceRow === 0 || seen.has(row.sourceRow) ||
        typeof row.architectureRole !== "string" || typeof row.auditStatus !== "string") {
      throw new Error("Invalid or duplicate source row");
    }
    seen.add(row.sourceRow);
    const role = ROLE_KEYS.find((key) => key === row.architectureRole) ?? "other";
    roles[role]++;
    const repo = registryRepository(row.repositoryUrl);
    if (repo) { githubRows++; repositories.add(repo); }
    if (row.auditStatus === "Repo audit pending") pendingRows++;
  }
  return parseGroupSnapshot({
    schemaVersion: 1, source: "omniqora_registry_export", sourceRevision: revision, observedAt,
    sourceRows: rows.length, githubRows, distinctRepositories: repositories.size, pendingRows, roles,
  }, now);
}
