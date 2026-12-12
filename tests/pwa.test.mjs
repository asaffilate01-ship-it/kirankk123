import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const worker = await readFile(new URL("../public/service-worker.js", import.meta.url), "utf8");
function harness(network) {
  let listener;
  const self = { location: { origin: "https://itechlounge.example" }, addEventListener(name, handler) { if (name === "fetch") listener = handler; } };
  vm.runInNewContext(worker, { self, URL, Response, Set, fetch: network });
  return (path, overrides = {}) => {
    let response;
    listener({ request: { url: new URL(path, self.location.origin).href, method: "GET", mode: "navigate", ...overrides }, respondWith(value) { response = value; } });
    return response;
  };
}
test("public navigation is network-only and preserves origin responses", async () => {
  const upstream = new Response("server error", { status: 500 });
  const handle = harness(async () => upstream);
  assert.equal(await handle("/services"), upstream);
});
test("offline response contains no account data, no cache and no success claim", async () => {
  const handle = harness(async () => { throw new Error("offline"); });
  const result = await handle("/contact");
  assert.equal(result.status, 503);
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.match(await result.text(), /No enquiry, private workspace or account data has been saved/);
});
test("private paths, APIs, query navigation and non-GET requests are never intercepted", () => {
  const handle = harness(() => { throw new Error("unexpected network call"); });
  for (const path of ["/internal", "/portfolio", "/investment", "/brands/test", "/marketing/unlock", "/api/public/unlock", "/contact?token=example", "/services/", "https://other.example/"]) assert.equal(handle(path), undefined);
  assert.equal(handle("/", { method: "POST" }), undefined);
  assert.equal(handle("/", { mode: "cors" }), undefined);
});
test("manifest is scoped, public and references existing SVG icons", async () => {
  const manifest = JSON.parse(await readFile(new URL("../public/manifest.webmanifest", import.meta.url), "utf8"));
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.scope, "/");
  assert.equal(manifest.display, "standalone");
  for (const icon of manifest.icons) assert.match(await readFile(new URL("../public" + icon.src, import.meta.url), "utf8"), /<svg/);
});
