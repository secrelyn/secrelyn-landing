import { describe, expect, test } from "vitest";
import { abs, configFromEnv } from "../../src/lib/config.ts";

describe("configFromEnv", () => {
  test.each([{}, { SITE_URL: "" }, { SITE_URL: "  " }])("is a local, unindexed build for %o", (env) => {
    expect(configFromEnv(env)).toEqual({ origin: "http://localhost:4321", indexable: false });
  });

  test.each(["https://landing.example", " https://landing.example/ "])(
    "accepts the origin %j",
    (SITE_URL) => {
      expect(configFromEnv({ SITE_URL })).toEqual({ origin: "https://landing.example", indexable: true });
    },
  );

  test.each([
    "landing.example",
    "http://landing.example",
    "https://landing.example/path",
    "https://landing.example/?q=1",
    "https://user:pass@landing.example",
  ])("rejects %j", (SITE_URL) => {
    expect(() => configFromEnv({ SITE_URL })).toThrow(/SITE_URL/);
  });
});

test("abs joins a path to the origin", () => {
  const site = configFromEnv({ SITE_URL: "https://landing.example" });
  expect(abs("/", site)).toBe("https://landing.example/");
  expect(abs("/og.png", site)).toBe("https://landing.example/og.png");
});
