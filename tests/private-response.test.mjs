import test from "node:test";
import assert from "node:assert/strict";
import { isPrivateWorkspacePath, protectWorkspaceResponse } from "../src/lib/private-response.ts";
test("private documents and unlock routes are not cacheable", async () => {
  for (const path of ["/internal", "/portfolio/unlock", "/investment", "/brands/abc", "/marketing", "/api/public/portfolio-unlock"]) {
    assert.equal(isPrivateWorkspacePath(path), true);
    const response = protectWorkspaceResponse(new Request("https://example.test" + path), new Response("body", { status: 302, headers: { Location: "/portfolio", "Set-Cookie": "test=1; HttpOnly" } }));
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.equal(response.headers.get("set-cookie"), "test=1; HttpOnly");
    assert.equal(await response.text(), "body");
  }
});
test("public path is unchanged", () => {
  for (const path of ["/", "/contact", "/portfolio-info", "/api/public/feedback"]) {
    const response = new Response("public");
    assert.equal(protectWorkspaceResponse(new Request("https://example.test" + path), response), response);
  }
});
