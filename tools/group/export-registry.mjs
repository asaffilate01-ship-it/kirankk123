// Run locally against an authorised Omniqora checkout. Never commit the input or output.
import { open } from "node:fs/promises";
import { aggregateRegistry } from "../../src/lib/group-evidence.ts";
const [path, revision, observedAt, ...extra] = process.argv.slice(2);
const maxBytes = 8 * 1024 * 1024;
try {
  if (!path || !revision || !observedAt || extra.length) throw new Error("Usage");
  const handle = await open(path, "r");
  let text;
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > maxBytes) throw new Error("Invalid registry file");
    const bytes = Buffer.alloc(maxBytes + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset, null);
      if (!bytesRead) break;
      offset += bytesRead;
    }
    if (offset > maxBytes) throw new Error("Registry exceeds limit");
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, offset));
  } finally { await handle.close(); }
  const snapshot = aggregateRegistry(JSON.parse(text), revision, observedAt);
  process.stdout.write(JSON.stringify(snapshot, null, 2) + "\n");
} catch {
  console.error("Export rejected. Use an authorised registry file, full source revision and ISO UTC observation time.");
  process.exitCode = 1;
}
