// This repository is public. These rules name what is allowed, so they reveal nothing about what is not.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { encoding: "utf8" })
  .split("\n")
  .filter((file) => /\.(astro|css|cue|js|json|md|svg|toml|ts|ya?ml)$/.test(file) && existsSync(file));
const text = files.map((file) => ({ file, body: readFileSync(file, "utf8") }));

test("the only organization repository mentioned is this one", () => {
  const found = text.flatMap(({ file, body }) =>
    [...body.matchAll(/github\.com[/:]secrelyn\/([\w.-]+)/g)].map((match) => `${file}: ${match[1]}`),
  );
  expect(found.length).toBeGreaterThan(0);
  expect(found.filter((entry) => !/: secrelyn-landing(\.git)?$/.test(entry))).toEqual([]);
});

test("no design file links or temporary asset links", () => {
  const link = /https?:\/\/(?:[\w-]+\.)*figma\.com/;
  expect(text.filter(({ body }) => link.test(body)).map(({ file }) => file)).toEqual([]);
});

test("every example address uses a reserved domain", () => {
  const found = text.flatMap(({ body }) => body.match(/[\w.+-]+@[\w-]+(?:\.[a-z]+)+/g) ?? []);
  expect(
    found.filter((address) => !/\.(invalid|example)$/.test(address) && !address.startsWith("git@")),
  ).toEqual([]);
});
