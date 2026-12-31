export const SUBSCRIBE_URL = "https://subscriptions.pyrlyn.dev/v1/subscriptions";
export const TURNSTILE_SITEKEY = "0x4AAAAAAHJRp_og2UDlrf3v";
export const PLATFORM_OPTIONS = [
  { name: "Windows", slug: "windows" },
  { name: "macOS", slug: "macos" },
  { name: "Linux", slug: "linux" },
  { name: "iOS", slug: "ios" },
  { name: "Android", slug: "android" },
] as const;
export type Platform = (typeof PLATFORM_OPTIONS)[number]["slug"];
export interface WaitlistPayload {
  email: string;
  domain: "secrelyn.app";
  slugs?: Platform[];
  consent: true;
  consent_version: "early-access-v2";
  website: "";
}
export function payload(
  email: string,
  selected: readonly string[],
  consent: boolean,
  website: string,
): WaitlistPayload {
  const clean = email.trim();
  if (!clean || clean.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean))
    throw new Error("Check your email address.");
  if (!consent) throw new Error("Consent is required.");
  if (website !== "") throw new Error("Verification failed.");
  const slugs = PLATFORM_OPTIONS.map((p) => p.slug).filter((p) => selected.includes(p));
  if (slugs.length !== selected.length || new Set(selected).size !== selected.length)
    throw new Error("Invalid platform selection.");
  return {
    email: clean,
    domain: "secrelyn.app",
    ...(slugs.length ? { slugs } : {}),
    consent: true,
    consent_version: "early-access-v2",
    website: "",
  };
}
export interface Result {
  ok: boolean;
  message: string;
}
export function responseFor(status: number): Result {
  switch (status) {
    case 202:
      return { ok: true, message: "Thank you. Your waitlist request was received." };
    case 400:
      return { ok: false, message: "Check your email, selected platforms and consent, then try again." };
    case 403:
      return { ok: false, message: "Verification failed. Please try again from secrelyn.app." };
    case 429:
      return { ok: false, message: "Too many requests. Please wait a minute and try again." };
    case 503:
      return { ok: false, message: "Early access is temporarily unavailable. Please try again later." };
    default:
      return { ok: false, message: "We couldn’t confirm your request. Please try again." };
  }
}
export async function submitWaitlist(
  data: WaitlistPayload,
  token: string,
  send: typeof fetch = fetch,
  timeoutMs = 10000,
): Promise<Result> {
  if (!token || token.length > 2048 || !data.consent || data.website !== "")
    return { ok: false, message: "Please complete verification again." };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await send(SUBSCRIBE_URL, {
      method: "POST",
      mode: "cors",
      credentials: "omit",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, turnstileToken: token }),
      signal: controller.signal,
    });
    return responseFor(response.status);
  } catch {
    return {
      ok: false,
      message: controller.signal.aborted
        ? "The request timed out. We couldn’t confirm receipt."
        : "We couldn’t confirm your request. Please try again.",
    };
  } finally {
    clearTimeout(timer);
  }
}
