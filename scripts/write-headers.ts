// Generate a restrictive Cloudflare Pages header policy from the exact static HTML.
// Run after Astro has emitted every route; do not hardcode brittle inline-script hashes.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const root = "build/site";
const inline = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const hashes = new Set<string>();
function walk(dir: string) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith(".html")) {
      for (const match of readFileSync(path, "utf8").matchAll(inline)) {
        if (/\bsrc\s*=/i.test(match[1])) continue;
        hashes.add(`'sha256-${createHash("sha256").update(match[2]).digest("base64")}'`);
      }
    }
  }
}
walk(root);
if (!hashes.size) throw new Error("No inline scripts found in built HTML");
const csp = [
  "default-src 'none'",
  `script-src 'self' ${[...hashes].sort().join(" ")} https://challenges.cloudflare.com https://static.cloudflareinsights.com`,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://challenges.cloudflare.com",
  "font-src 'self'",
  "frame-src https://challenges.cloudflare.com",
  "connect-src 'self' https://subscriptions.pyrlyn.dev https://challenges.cloudflare.com https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");
writeFileSync(
  join(root, "_headers"),
  [
    "/*",
    `  Content-Security-Policy: ${csp}`,
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  X-Frame-Options: DENY",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()",
    "",
  ].join("\n"),
);
