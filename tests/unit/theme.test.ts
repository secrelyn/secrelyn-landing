import { afterEach, describe, expect, test, vi } from "vitest";
import { otherTheme, resolveTheme, THEME_BOOTSTRAP, THEME_KEY } from "../../src/lib/theme.ts";

describe("resolveTheme", () => {
  test("a saved choice wins over the system", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  test.each([null, undefined, "", "sepia"])("falls back to the system for %j", (saved) => {
    expect(resolveTheme(saved, true)).toBe("dark");
    expect(resolveTheme(saved, false)).toBe("light");
  });
});

test("otherTheme flips", () => {
  expect(otherTheme("light")).toBe("dark");
  expect(otherTheme("dark")).toBe("light");
});

describe("head script", () => {
  function run(getItem: (key: string) => string | null) {
    const documentElement = { classList: { add: vi.fn() }, dataset: {} as Record<string, string> };
    vi.stubGlobal("document", { documentElement });
    vi.stubGlobal("localStorage", { getItem });
    new Function(THEME_BOOTSTRAP)();
    return documentElement;
  }
  afterEach(() => vi.unstubAllGlobals());

  test("applies a saved theme", () => {
    const root = run((key) => (key === THEME_KEY ? "dark" : null));
    expect(root.dataset.theme).toBe("dark");
    expect(root.classList.add).toHaveBeenCalledWith("js");
  });

  test("ignores unknown values", () => {
    expect(run(() => "sepia").dataset).toEqual({});
  });

  test("survives blocked storage", () => {
    const root = run(() => {
      throw new Error("blocked");
    });
    expect(root.dataset).toEqual({});
    expect(root.classList.add).toHaveBeenCalledWith("js");
  });
});
