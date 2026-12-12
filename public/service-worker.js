/* iTechLounge public navigation fallback. No caching, background sync or private interception. */
const PUBLIC_NAVIGATION = new Set(["/", "/services", "/industries", "/about", "/contact", "/privacy", "/terms", "/cookies", "/imprint"]);
const OFFLINE_DOCUMENT = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — iTechLounge</title><style>body{font-family:system-ui,sans-serif;background:#f8fafc;color:#142840;margin:0;padding:24px}main{max-width:34rem;margin:12vh auto;background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:24px}a{display:inline-flex;min-height:44px;align-items:center;color:#142840;font-weight:600}p{line-height:1.6}</style><main><h1>You are offline / Sie sind offline</h1><p>Reconnect to continue. No enquiry, private workspace or account data has been saved for offline use.</p><p>Verbinden Sie sich erneut. Anfragen, private Bereiche und Kontodaten werden nicht offline gespeichert.</p><a href="/">Return home / Startseite</a></main></html>';
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.search || !PUBLIC_NAVIGATION.has(url.pathname)) return;
  event.respondWith(fetch(request).catch(() => new Response(OFFLINE_DOCUMENT, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
    },
  })));
});
