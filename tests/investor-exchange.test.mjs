import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { selection, structures, checkedDocument, maxSize } from "../src/lib/investor-exchange.ts";

test("exchange uses whole euros and keeps information enquiries distinct", () => {
  const request = selection(
    new Map([
      ["A", "50000"],
      ["B", ""],
    ]),
    "sample",
    structures[0],
    "",
  );
  assert.deepEqual(request.projects, [
    { brand: "A", eur: 50000 },
    { brand: "B", eur: null },
  ]);
  assert.equal(request.version, "AG-1226");
  assert.ok(!JSON.stringify(request).includes("equity"));
});
test("empty, malformed or excessive requests are rejected", () => {
  for (const amount of ["0", "1.2", "-10", "1e5", "1,000", "1234567890123"]) {
    assert.throws(() => selection(new Map([["A", amount]]), "", structures[0], ""));
  }
  assert.throws(() => selection(new Map(), "", structures[0], ""));
  const one = new Map([["A", "1"]]);
  assert.throws(() => selection(one, "", "other", ""));
  assert.throws(() => selection(one, "a".repeat(81), structures[0], ""));
  assert.throws(() => selection(one, "", structures[0], "a".repeat(1601)));
});
test("workspace files reject arbitrary scripts and oversized input", async () => {
  for (const role of ["investor", "founder"]) {
    await assert.rejects(
      checkedDocument(role, new TextEncoder().encode("<script>void 0</script>")),
      /Unrecognised/,
    );
    await assert.rejects(checkedDocument(role, new Uint8Array(maxSize + 1)), /size/);
  }
});
test("exchange catalogue uses unique canonical names", async () => {
  const names = JSON.parse(
    await readFile(new URL("../src/lib/selection-names.json", import.meta.url), "utf8"),
  );
  assert.equal(new Set(Object.values(names)).size, Object.keys(names).length);
  assert.equal(names.kinderstars, "Kindelo");
  assert.equal(names.kinderstarsuk, "Kindelo UK");
  assert.equal(names.nimah, "Ni’mah");
});

import { divisions, members, divisionOf, conflicts } from "../src/lib/divisions.ts";

test("every exchange brand belongs to one primary division", async () => {
  const names = JSON.parse(
    await readFile(new URL("../src/lib/selection-names.json", import.meta.url), "utf8"),
  );
  assert.equal(divisions.length, 14);
  assert.deepEqual(Object.values(members).flat().sort(), Object.keys(names).sort());
  for (const id of ["skillfinch", "stemcoach", "lessonahead", "traindirekt", "unipathway"])
    assert.equal(divisionOf(id), "iTech Education");
  for (const id of ["zivvo", "zivvouk", "fleetsora", "motoresq", "autohashi"])
    assert.equal(divisionOf(id), "iTech Automotive");
  for (const id of ["haccora", "haccora-uk"]) assert.equal(divisionOf(id), "iTech Compliance");
  for (const id of ["kinderstars", "kinderstarsuk", "amityos"])
    assert.equal(divisionOf(id), "iTech Care");
});

test("prevent selecting the same business twice via a division", () => {
  const catalogue = [{ title: "Sample", division: "iTech Education" }];
  assert.equal(conflicts(["iTech Education", "Sample"], catalogue), true);
  assert.equal(conflicts(["Sample", "iTech Education"], catalogue), true);
  assert.equal(conflicts(["iTech Care", "Sample"], catalogue), false);
});
