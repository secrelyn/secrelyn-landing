import { payload, submitWaitlist } from "../lib/waitlist";
import { resolveTheme } from "../lib/theme";
interface TurnstileOptions {
  sitekey: string;
  action: string;
  theme: "dark" | "light" | "auto";
  size: "compact" | "normal";
  execution: "execute";
  appearance: "interaction-only";
  "response-field": false;
  "refresh-expired": "manual";
  retry: "never";
  callback: (token: string) => void;
  "error-callback": () => boolean;
  "expired-callback": () => void;
  "timeout-callback": () => void;
  "unsupported-callback": () => void;
}
interface TurnstileApi {
  render(container: HTMLElement, options: TurnstileOptions): string;
  execute(id: string): void;
  remove(id: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}
let loading: Promise<TurnstileApi> | undefined;
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (loading) return loading;
  loading = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.referrerPolicy = "no-referrer";
    const timer = window.setTimeout(failed, 15000);
    function failed() {
      window.clearTimeout(timer);
      script.remove();
      reject(new Error("Verification unavailable"));
    }
    script.onerror = failed;
    script.onload = () => {
      window.clearTimeout(timer);
      if (window.turnstile) resolve(window.turnstile);
      else failed();
    };
    document.head.append(script);
  }).catch((error) => {
    loading = undefined;
    throw error;
  });
  return loading;
}
const form = document.querySelector<HTMLFormElement>("#waitlist-form");
const email = form?.querySelector<HTMLInputElement>("#email");
const consent = form?.querySelector<HTMLInputElement>("[name=consent]");
const honeypot = form?.querySelector<HTMLInputElement>("[name=website]");
const button = form?.querySelector<HTMLButtonElement>("button[type=submit]");
const widget = form?.querySelector<HTMLElement>("#security-check");
const status = form?.querySelector<HTMLElement>("#form-status");
if (form && email && consent && honeypot && button && widget && status) {
  const platformInputs = Array.from(form.querySelectorAll<HTMLInputElement>("[name=platform]"));
  let busy = false,
    generation = 0,
    widgetId: string | undefined,
    api: TurnstileApi | undefined;
  let deadline: number | undefined;
  function setStatus(message: string) {
    status!.hidden = false;
    status!.textContent = message;
  }
  function closeWidget() {
    if (deadline !== undefined) window.clearTimeout(deadline);
    deadline = undefined;
    if (api && widgetId !== undefined) {
      try {
        api.remove(widgetId);
      } catch {
        /* Expired widget. */
      }
    }
    widgetId = undefined;
    widget!.replaceChildren();
    widget!.hidden = true;
  }
  button.disabled = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    let data;
    try {
      data = payload(
        email.value,
        platformInputs.filter((n) => n.checked).map((n) => n.value),
        consent.checked,
        honeypot.value,
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Check your request.");
      return;
    }
    busy = true;
    button.disabled = true;
    button.textContent = "Checking…";
    setStatus("Checking your request…");
    const attempt = ++generation;
    let tokenUsed = false;
    const inputs = [email, consent, honeypot, ...platformInputs];
    inputs.forEach((n) => (n.disabled = true));
    const finish = (message: string, ok = false) => {
      if (attempt !== generation) return;
      generation++;
      closeWidget();
      busy = false;
      inputs.forEach((n) => (n.disabled = false));
      button.disabled = false;
      button.textContent = "Join the waitlist";
      setStatus(message);
      if (ok) {
        form.reset();
        status.focus({ preventScroll: true });
      }
    };
    try {
      api = await loadTurnstile();
      if (attempt !== generation) return;
      // The vendor controls visibility. No widget is constructed or loaded before valid consent and email.
      widget.hidden = false;
      const failure = () => {
        if (!tokenUsed) finish("Security check unavailable. Please try again.");
      };
      deadline = window.setTimeout(failure, 120000);
      const id = api.render(widget, {
        sitekey: form.dataset.sitekey ?? "",
        action: "subscribe",
        theme: resolveTheme(
          document.documentElement.dataset.theme,
          matchMedia("(prefers-color-scheme: dark)").matches,
        ),
        size: form.clientWidth < 360 ? "compact" : "normal",
        execution: "execute",
        appearance: "interaction-only",
        "response-field": false,
        "refresh-expired": "manual",
        retry: "never",
        callback: async (token) => {
          if (attempt !== generation || tokenUsed) return;
          tokenUsed = true;
          // Re-check the snapshot, including programmatically changed or revoked consent.
          const current = platformInputs.filter((n) => n.checked).map((n) => n.value);
          if (
            email.value.trim() !== data.email ||
            !consent.checked ||
            honeypot.value !== "" ||
            JSON.stringify(current) !== JSON.stringify(data.slugs ?? [])
          ) {
            finish("Your details changed. Please try again.");
            return;
          }
          button.textContent = "Sending…";
          setStatus("Sending your request…");
          const result = await submitWaitlist(data, token);
          finish(result.message, result.ok);
        },
        "error-callback": () => {
          failure();
          return true;
        },
        "expired-callback": failure,
        "timeout-callback": failure,
        "unsupported-callback": failure,
      });
      if (attempt !== generation) {
        api.remove(id);
        return;
      }
      widgetId = id;
      api.execute(id);
    } catch {
      finish("Security check unavailable. Please try again.");
    }
  });
}
