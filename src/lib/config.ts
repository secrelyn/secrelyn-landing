// Build-time settings, read from the environment. Everything here ends up in public HTML.

const LOCAL_ORIGIN = "http://localhost:4321";

export interface SiteConfig {
  /** Absolute origin without a trailing slash. */
  origin: string;
  /** Search engines may index the build. Only true when a public origin was given. */
  indexable: boolean;
}

/** Without SITE_URL the build is a local preview: it points at localhost and asks not to be indexed. */
export function configFromEnv(env: Record<string, string | undefined>): SiteConfig {
  const raw = (env.SITE_URL ?? "").trim();
  if (!raw) return { origin: LOCAL_ORIGIN, indexable: false };
  if (!URL.canParse(raw)) throw new Error(`SITE_URL is not a URL: ${raw}`);
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.href !== `${url.origin}/`) {
    throw new Error(`SITE_URL must be an https origin without a path: ${raw}`);
  }
  return { origin: url.origin, indexable: true };
}

export const SITE = configFromEnv(process.env);

export const abs = (path: string, site: SiteConfig = SITE) => new URL(path, `${site.origin}/`).href;
