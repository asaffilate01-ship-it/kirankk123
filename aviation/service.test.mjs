import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { service } from "./service.mjs";
import { once } from "node:events";
test("case boundaries, consent, mandatory checks, double action, QA and withdrawal", async (t) => {
  const keys = {};
  const users = [
    "learner",
    "learner",
    "tutor",
    "employer",
    "coordinator",
    "reviewer",
    "coordinator",
    "employer",
  ].map((role, i) => {
    const id = "id" + i;
    keys[i] = randomUUID();
    return {
      role,
      id,
      region: i === 6 ? "DE" : "UK",
      digest: createHash("sha256").update(keys[i]).digest("hex"),
    };
  });
  const s = service(":memory:", users).listen(0, "127.0.0.1");
  await once(s, "listening");
  t.after(() => s.close());
  async function call(i, action = "read", fields = {}, status = 200) {
    const r = await fetch(
      "http://127.0.0.1:" + s.address().port + "/aviation-api",
      {
        method: "POST",
        headers: {
          authorization: "Bearer " + keys[i],
          "content-type": "application/json",
        },
        body: JSON.stringify({ action, ...fields }),
      },
    );
    assert.equal(r.status, status, action + " as " + i);
    return (await r.json()).rows;
  }
  await call(99, "read", {}, 401);
  const permit = {
    bodyId: 7,
    scope: "LTN_01",
    seq: 0,
    evidence: "ref08",
    due: "2099-01-01",
  };
  await call(6, "permit", permit, 403);
  await call(4, "permit", { ...permit, due: "2000-01-01" }, 403);
  await call(4, "permit", permit);
  await call(5, "permit", { ...permit, seq: (await call(5))[0].seq });
  assert.equal((await call(4))[0].state, "internally checked");

  const request = { course: 2, sector: 1 };
  await call(0, "apply", request);
  await call(0, "apply", request, 403);
  for (const i of [1, 2, 3, 6, 7]) assert.deepEqual(await call(i), []);
  const current = async () => {
    const { seq, ref } = (await call(0))[0];
    return { seq, ref, evidence: "EV01" };
  };
  await call(0, "practice", {
    ...(await current()),
    practice: { kind: "bank-0", score: 4 },
  });
  const orig = await current();
  await call(4, "advance", { ...orig, tutor: "id2", employer: "id3" }, 403);
  const update = (seq, stage) => ({
    host: "id3",
    sector: 1,
    evidence: "MOU1",
    stage,
    seq,
  });
  await call(4, "agreement", update(0, "proposed"));
  const hostSeq = async () => (await call(4)).find((x) => x.host === "id3").seq;
  await call(4, "agreement", update(await hostSeq(), "verified"), 403);
  await call(5, "agreement", update(await hostSeq(), "verified"));

  await call(6, "advance", { ...orig, tutor: "id2", employer: "id3" }, 403);
  await call(4, "advance", { ...orig, tutor: "id2", employer: "id3" });
  await call(2, "advance", orig, 403);
  await call(2, "advance", await current());
  await call(4, "advance", await current());
  assert.deepEqual(await call(3), []);
  await call(0, "advance", await current(), 403);
  await call(0, "advance", { ...(await current()), consent: true });
  assert.equal((await call(3))[0].learner, undefined);
  assert.deepEqual(await call(7), []);
  await call(4, "agreement", update(await hostSeq(), "paused"));
  assert.deepEqual(await call(3), []);
  await call(4, "agreement", update(await hostSeq(), "proposed"));
  await call(5, "agreement", update(await hostSeq(), "verified"));
  await call(3, "advance", await current());
  await call(4, "advance", await current(), 403);
  await call(4, "advance", {
    ...(await current()),
    age: true,
    insurance: true,
    pay: true,
    access: true,
    safeguarding: true,
    supervision: true,
  });
  await call(3, "advance", await current());
  await call(2, "advance", { ...(await current()), outcome: "met" });
  await call(2, "advance", await current(), 403);
  await call(5, "advance", await current());
  await call(3, "advance", { ...(await current()), outcome: "interview" });
  await call(0, "withdraw", await current());
  assert.deepEqual(await call(3), []);
  await call(4, "gate", { seq: 0, phase: 0, evidence: "ref01" });
  const { seq } = (await call(5)).find((r) => r.phase === 0);
  await call(5, "gate", { seq, phase: 0, evidence: "QA01" });
  assert.equal((await call(4)).find((r) => r.phase === 0).state, "checked");
});
import { workshops, banks, labs } from "../retired-training/aviation/practice.mjs";
import {
  courses,
  phases,
  partners,
  countries,
  sources,
} from "../retired-training/aviation/data.mjs";
test("no missing briefs or country sections", () => {
  assert.equal(workshops.length, courses.length);
  assert.equal(sources.length, banks.length);
  assert.equal(labs.length, 12);
  assert.equal(phases.length, 13);
  for (const k of Object.keys(countries)) assert.equal(partners[k].length, 8);
  for (const w of workshops) assert.ok(w.every(Boolean));
  for (const bank of banks)
    for (const row of bank) assert.equal(new Set(row).size, 5);
});
