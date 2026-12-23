import type { APIRoute } from "astro";
import { abs } from "../lib/config";

// One page, so one entry. Add new indexable pages here.
const PATHS = ["/"];

const body =
  `<?xml version="1.0" encoding="UTF-8"?>` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` +
  PATHS.map((path) => `<url><loc>${abs(path)}</loc></url>`).join("") +
  `</urlset>`;

export const GET: APIRoute = () => new Response(body, { headers: { "Content-Type": "application/xml" } });
