import { expect, test } from "vitest";
import { META } from "../../src/data/content.ts";
import { inlineJson, pageGraph } from "../../src/lib/seo.ts";

test("title and description fit in search results", () => {
  expect(META.title.length).toBeLessThanOrEqual(60);
  expect(META.description.length).toBeLessThanOrEqual(155);
});

test("the graph describes the website and claims no released product", () => {
  const graph = pageGraph("Title", "Text", { origin: "https://landing.example", indexable: true });
  const types = (graph["@graph"] as { "@type": string }[]).map((node) => node["@type"]);
  expect(types).toEqual(["WebSite", "WebPage"]);
  expect(JSON.stringify(graph)).toContain("https://landing.example/og.png");
});

test("inline JSON cannot close its script element", () => {
  const json = inlineJson({ name: "</script><script>alert(1)" });
  expect(json).not.toContain("<");
  expect(JSON.parse(json)).toEqual({ name: "</script><script>alert(1)" });
});
