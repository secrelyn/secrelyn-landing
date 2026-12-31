import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, test } from "vitest";
import { HERO, META, NOTICE } from "../../src/data/content";
import { SITE } from "../../src/lib/config";
const root = "build/site";
if (!existsSync(`${root}/index.html`)) throw Error("Build first");
const read = (file: string) => readFileSync(`${root}/${file}`, "utf8");
const pages = ["index.html", "404.html", "privacy/index.html", "terms/index.html", "support/index.html"];
const home = read("index.html");
const attr = (tag: RegExp, html = home) => html.match(tag)?.[1];
describe.each(pages)("%s", (page) => {
  const html = read(page);
  test("language, one title/description and h1", () => {
    expect(html).toMatch(/<html lang="en"/);
    expect(html.match(/<title>[^<]+<\/title>/g)).toHaveLength(1);
    expect(html.match(/<meta name="description" content="[^"]+"/g)).toHaveLength(1);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  });
  test("local links and assets exist", () => {
    const urls = [...html.matchAll(/\s(?:href|src)="(\/[^"]*|#[^"]*)"/g)].map((m) => m[1]);
    for (const url of urls) {
      const [path, id] = url.split("#");
      const file = path === "" ? page : path.endsWith("/") ? path.slice(1) + "index.html" : path.slice(1);
      expect(existsSync(`${root}/${file}`), url).toBe(true);
      if (id) expect(read(file), url).toContain(`id="${id}"`);
    }
  });
  test("does not eagerly load other hosts", () => {
    expect(html).not.toMatch(/<(?:script|img|iframe|source)[^>]+src="(?:https?:)?\/\//);
    expect(html).not.toMatch(/url\(["']?(?:https?:)?\/\//);
    const links = [...html.matchAll(/<a [^>]*href="(https?:[^"]+)"/g)].map((m) => m[1]);
    expect(
      links.every((x) => ["https://pyrlyn.dev/", "https://github.com/secrelyn/secrelyn-landing"].includes(x)),
    ).toBe(true);
  });
});
test("approved early access copy, required consent and no released product claims", () => {
  for (const copy of [
    HERO.first,
    HERO.second,
    HERO.subtitle,
    "Coming soon",
    "Join the waitlist",
    "I agree to receive updates about Secrelyn.",
  ])
    expect(home).toContain(copy);
  expect(home).toMatch(/name="consent" required/);
  expect(home).not.toContain("Prototype page.");
  for (const [k, v] of Object.entries(NOTICE)) expect(read(`${k}/index.html`)).toContain(v.title);
});
test("canonical metadata, share image and structured data", () => {
  expect(attr(/<link rel="canonical" href="([^"]+)"/)).toBe(`${SITE.origin}/`);
  expect(attr(/<meta property="og:title" content="([^"]+)"/)).toBe(META.title);
  const png = readFileSync(`${root}/og.png`);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  expect(JSON.parse(attr(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) ?? "")).toHaveProperty(
    "@graph",
  );
  for (const k of ["privacy", "terms", "support"])
    expect(attr(/<link rel="canonical" href="([^"]+)"/, read(`${k}/index.html`))).toBe(
      `${SITE.origin}/${k}/`,
    );
});
test("page stays compact, indexability follows config", () => {
  expect(gzipSync(home).length).toBeLessThan(15000);
  expect(attr(/<meta name="robots" content="([^"]+)"/)).toBe(SITE.indexable ? "index, follow" : "noindex");
  expect(read("robots.txt")).toContain(
    SITE.indexable ? `Sitemap: ${SITE.origin}/sitemap.xml` : "Disallow: /\n",
  );
  expect(read("404.html")).not.toContain('rel="canonical"');
  expect([...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])).toEqual(
    ["/", "/privacy/", "/terms/", "/support/"].map((p) => SITE.origin + p),
  );
});

test("Pages CSP includes the exact inline scripts without permitting unsafe scripts", () => {
  const headers = read("_headers");
  const csp = headers.match(/Content-Security-Policy: ([^\n]+)/)?.[1] ?? "";
  const script = csp.split("; ").find((x) => x.startsWith("script-src ")) ?? "";
  expect(script).toContain("https://challenges.cloudflare.com");
  expect(script).toContain("https://static.cloudflareinsights.com");
  expect(script).not.toContain("unsafe-inline");
  expect(csp).toContain("frame-src https://challenges.cloudflare.com");
  expect(csp).toContain("connect-src 'self' https://subscriptions.pyrlyn.dev");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(headers).toContain("X-Content-Type-Options: nosniff");
  for (const page of pages)
    for (const match of read(page).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=/i.test(match[1])) continue;
      expect(script).toContain("'sha256-" + createHash("sha256").update(match[2]).digest("base64") + "'");
    }
});
