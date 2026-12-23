// Checks the files in build/site, without a browser. SITE_URL must be the same as for the build.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, test } from "vitest";
import { CAPABILITIES, META, QUESTIONS, REPO_URL, STATUS } from "../../src/data/content.ts";
import { SITE } from "../../src/lib/config.ts";

const root = "build/site";
if (!existsSync(`${root}/index.html`)) throw new Error("No build/site: run `pnpm build` first.");
const read = (file: string) => readFileSync(`${root}/${file}`, "utf8");
const pages = ["index.html", "404.html"];
const home = read("index.html");
const attribute = (tag: RegExp, html = home) => html.match(tag)?.[1];

describe.each(pages)("%s", (page) => {
  const html = read(page);

  test("has a language, one title, one description and one h1", () => {
    expect(html).toMatch(/<html lang="en"/);
    expect(html.match(/<title>[^<]+<\/title>/g)).toHaveLength(1);
    expect(html.match(/<meta name="description" content="[^"]+"/g)).toHaveLength(1);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  test("says that it is a prototype", () => {
    expect(html).toContain("Prototype page.");
  });

  test("local links and assets exist", () => {
    const urls = [...html.matchAll(/\s(?:href|src)="(\/[^"]*|#[^"]*)"/g)].map((match) => match[1]);
    expect(urls.length).toBeGreaterThan(5);
    for (const url of urls) {
      const [path, id] = url.split("#");
      const file = path === "" ? page : path === "/" ? "index.html" : path.slice(1);
      expect(existsSync(`${root}/${file}`), url).toBe(true);
      if (id) expect(read(file), url).toContain(`id="${id}"`);
    }
  });

  test("loads nothing from other sites", () => {
    expect(html).not.toMatch(/<(?:script|img|iframe|source)[^>]+src="(?:https?:)?\/\//);
    expect(html).not.toMatch(/url\(["']?(?:https?:)?\/\//);
    const links = [...html.matchAll(/<a [^>]*href="(https?:[^"]+)"/g)].map((match) => match[1]);
    expect(new Set(links)).toEqual(new Set([REPO_URL]));
  });
});

describe("start page", () => {
  test("all product copy is in the static HTML", () => {
    const text = home.replaceAll("&#39;", "'").replaceAll("&amp;", "&");
    const copy = [
      ...CAPABILITIES.flatMap(({ title, text }) => [title, text]),
      ...STATUS.flatMap(({ label, value }) => [label, value]),
      ...QUESTIONS.flatMap(({ question, answer }) => [question, answer]),
    ];
    expect(copy.filter((part) => !text.includes(part))).toEqual([]);
  });

  test("canonical and sharing tags use the configured origin", () => {
    expect(attribute(/<link rel="canonical" href="([^"]+)"/)).toBe(`${SITE.origin}/`);
    expect(attribute(/<meta property="og:url" content="([^"]+)"/)).toBe(`${SITE.origin}/`);
    expect(attribute(/<meta property="og:image" content="([^"]+)"/)).toBe(`${SITE.origin}/og.png`);
    expect(attribute(/<meta property="og:title" content="([^"]+)"/)).toBe(META.title);
  });

  test("the share image has the declared size", () => {
    const png = readFileSync(`${root}/og.png`);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  test("structured data parses", () => {
    const json = attribute(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(JSON.parse(json ?? "")).toHaveProperty("@graph");
  });

  test("stays small: page under 15 KB compressed, no script bundle files", () => {
    expect(gzipSync(home).length).toBeLessThan(15_000);
    expect(readdirSync(`${root}/_assets`).filter((file) => file.endsWith(".js"))).toEqual([]);
  });
});

describe("indexing", () => {
  const robotsMeta = (page: string) => attribute(/<meta name="robots" content="([^"]+)"/, read(page));

  test("only a build with a public origin may be indexed", () => {
    expect(robotsMeta("index.html")).toBe(SITE.indexable ? "index, follow" : "noindex");
    expect(read("robots.txt")).toContain(
      SITE.indexable ? `Sitemap: ${SITE.origin}/sitemap.xml` : "Disallow: /\n",
    );
  });

  test("the error page is never indexed and has no canonical link", () => {
    expect(robotsMeta("404.html")).toBe("noindex");
    expect(read("404.html")).not.toContain('rel="canonical"');
  });

  test("the sitemap lists the start page only", () => {
    const urls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(urls).toEqual([`${SITE.origin}/`]);
  });
});
