import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, test } from "vitest";

const notes = new Map(
  readdirSync("docs")
    .filter((file) => file.endsWith(".md"))
    .map((file) => [file.slice(0, -3), readFileSync(`docs/${file}`, "utf8")]),
);
const wikiLinks = (body: string) => [...body.matchAll(/\[\[([^\]|#]+)/g)].map((match) => match[1]);

test("every note is reachable from Home and no wiki-link is broken", () => {
  const seen = new Set<string>();
  const queue = ["Home"];
  for (let name = queue.pop(); name; name = queue.pop()) {
    if (seen.has(name)) continue;
    seen.add(name);
    expect(notes.has(name), `[[${name}]]`).toBe(true);
    queue.push(...wikiLinks(notes.get(name)!));
  }
  expect([...seen].sort()).toEqual([...notes.keys()].sort());
});

test.each([...notes.keys()])("%s has a title and tags", (name) => {
  expect(notes.get(name)).toMatch(
    new RegExp(`^---\\ntitle: ${name}\\ntags:\\n  - secrelyn-landing\\n  - \\w+\\n---\\n`),
  );
});

test("links to files in the repository work", () => {
  const files = [...notes.keys()].map((name) => `docs/${name}.md`).concat("README.md", "AGENTS.md");
  const broken = files.flatMap((file) =>
    [...readFileSync(file, "utf8").matchAll(/\]\((?!https?:|#)([^)#]+)/g)]
      .filter((match) => !existsSync(join(dirname(file), match[1])))
      .map((match) => `${file}: ${match[1]}`),
  );
  expect(broken).toEqual([]);
});
