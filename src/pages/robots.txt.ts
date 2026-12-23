import type { APIRoute } from "astro";
import { abs, SITE } from "../lib/config";

const body = SITE.indexable
  ? `User-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap.xml")}\n`
  : "User-agent: *\nDisallow: /\n";

export const GET: APIRoute = () => new Response(body, { headers: { "Content-Type": "text/plain" } });
