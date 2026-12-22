export type Workspace = "investor" | "founder";
export const maxSize = 100000;
// Release fingerprints only. The private documents never enter the source tree.
const releases = {
  investor: [
    "29cb15d8dd25548a7bdfaa41fa42c24b7bf11f6092f030a489c9b7bce22ab176",
    "12f015c1f46c6fb8a5e61e2a1a4a030d10444c2068782768fdd63cf244ba84ca",
    "ae3e18261617d3864de1f8bf3e968e0fc3f26b07285b091319b1033ba6cd4846",
  ],
  founder: [
    "94d6ab1af2ba5fe7f030ffa3f2358905b42cc680c0c2b78ef70bbaf7d26e9372",
    "e8610ab16ef20ec4be6239937924e3d5095ba03a9fc0d3b4295e885e96485a3e",
  ],
};
export async function checkedDocument(role: Workspace, bytes: Uint8Array<ArrayBuffer>) {
  if (!bytes.length || bytes.length > maxSize) throw new Error("Invalid document size");
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  if (!releases[role].includes(Array.from(hash, (b) => b.toString(16).padStart(2, "0")).join("")))
    throw new Error("Unrecognised release");
  const csp =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none'";
  return new TextDecoder()
    .decode(bytes)
    .replace(
      '<meta charset="utf-8">',
      '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + csp + '">',
    );
}
export const structures = [
  "Open to proposals",
  "New share issue",
  "Purchase of existing shares",
  "Joint site / franchise",
  "Multiple companies",
];
export function selection(
  projects: Map<string, string>,
  name: string,
  route: string,
  notes: string,
) {
  if (!projects.size || !structures.includes(route) || name.length > 80 || notes.length > 1600)
    throw new Error("Invalid selection");
  return {
    version: "AG-1226",
    name,
    route,
    notes,
    projects: Array.from(projects, ([brand, value]) => {
      if (!brand || (value !== "" && !/^[1-9][0-9]{0,11}$/.test(value)))
        throw new Error("Invalid amount");
      return { brand, eur: value ? Number(value) : null };
    }),
  };
}
