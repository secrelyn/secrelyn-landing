import { expect, test } from "vitest";
import { payload, submitWaitlist, SUBSCRIBE_URL } from "../../src/lib/waitlist";
test("selected platform and consent contract", () => {
  expect(payload(" test@example.invalid ", ["android", "windows"], true, "")).toEqual({
    email: "test@example.invalid",
    domain: "secrelyn.app",
    slugs: ["windows", "android"],
    consent: true,
    consent_version: "early-access-v2",
    website: "",
  });
  expect(payload("test@example.invalid", [], true, "")).not.toHaveProperty("slugs");
  for (const selected of [["web"], ["macos", "macos"]])
    expect(() => payload("test@example.invalid", selected, true, "")).toThrow();
  expect(() => payload("not-mail", [], true, "")).toThrow();
  expect(() => payload("test@example.invalid", [], false, "")).toThrow();
  expect(() => payload("test@example.invalid", [], true, "bot")).toThrow();
});
test("only HTTP 202 is confirmed, redirect rejected and no credentials", async () => {
  const data = payload("test@example.invalid", [], true, "");
  const calls: RequestInit[] = [];
  const mock: typeof fetch = async (url, init) => {
    expect(url).toBe(SUBSCRIBE_URL);
    calls.push(init ?? {});
    return new Response(null, { status: 202 });
  };
  expect((await submitWaitlist(data, "local-test-token", mock)).ok).toBe(true);
  expect(calls[0]).toMatchObject({ method: "POST", credentials: "omit", redirect: "error" });
  expect(JSON.parse(String(calls[0].body))).toMatchObject({
    turnstileToken: "local-test-token",
    domain: "secrelyn.app",
  });
  expect(
    (await submitWaitlist(data, "local-test-token", async () => new Response(null, { status: 200 }))).ok,
  ).toBe(false);
  expect((await submitWaitlist(data, "", mock)).ok).toBe(false);
  expect(
    (
      await submitWaitlist(data, "local-test-token", async () => {
        throw Error("offline");
      })
    ).ok,
  ).toBe(false);
});
