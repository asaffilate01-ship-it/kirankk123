import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { hasValidGateCookie } from "./gate.server";
import { checkedDocument, maxSize } from "./investor-exchange";

// Optional, private deployment binding. Do not import the document at build time.
export const getInvestorDocument = createServerFn({ method: "POST" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  if (!hasValidGateCookie()) return { access: false, html: null };
  const content = process.env.INVESTOR_SELECTION_BASE64;
  if (!content) return { access: true, html: null };
  if (content.length > Math.ceil(maxSize / 3) * 4) throw new Error("Invalid release");
  const bytes = Uint8Array.from(atob(content), (c) => c.charCodeAt(0));
  return { access: true, html: await checkedDocument("investor", bytes) };
});
