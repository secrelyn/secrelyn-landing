export type Theme = "light" | "dark";

export const THEME_KEY = "secrelyn-theme";

/** A saved choice wins; anything else falls back to the system setting. */
export function resolveTheme(saved: string | null | undefined, prefersDark: boolean): Theme {
  if (saved === "light" || saved === "dark") return saved;
  return prefersDark ? "dark" : "light";
}

export const otherTheme = (theme: Theme): Theme => (theme === "dark" ? "light" : "dark");

/** Inline <head> script: marks that scripts run and applies a saved choice before first paint. */
export const THEME_BOOTSTRAP =
  `(function(d){d.classList.add("js");try{var t=localStorage.getItem("${THEME_KEY}");` +
  `if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}})(document.documentElement)`;
