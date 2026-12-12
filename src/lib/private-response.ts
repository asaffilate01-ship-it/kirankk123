// Protect existing gated workspace documents from shared/browser HTTP caches.
export function isPrivateWorkspacePath(path: string): boolean {
  return ["/internal", "/portfolio", "/investment", "/investor", "/marketing", "/unlock", "/brands", "/api/public/unlock", "/api/public/portfolio-unlock", "/api/public/marketing-unlock"].some(
    (prefix) => path === prefix || path.startsWith(prefix + "/"),
  );
}
export function protectWorkspaceResponse(request: Request, response: Response): Response {
  if (!isPrivateWorkspacePath(new URL(request.url).pathname)) return response;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "private, no-store");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
