import { abs, type SiteConfig } from "./config.ts";

type JsonLd = Record<string, unknown>;

/**
 * schema.org graph for the page. It describes the website only: there is no SoftwareApplication, offer,
 * rating or download node, because none of those exist yet.
 */
export function pageGraph(title: string, description: string, site?: SiteConfig, path = "/"): JsonLd {
  const home = abs("/", site);
  const page = abs(path, site);
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${home}#website`, name: "Secrelyn", url: home, inLanguage: "en" },
      {
        "@type": "WebPage",
        "@id": `${page}#webpage`,
        name: title,
        description,
        url: page,
        inLanguage: "en",
        isPartOf: { "@id": `${home}#website` },
        primaryImageOfPage: abs("/og.png", site),
      },
    ],
  };
}

/** JSON that is safe inside an inline <script>. */
export const inlineJson = (value: JsonLd) => JSON.stringify(value).replace(/</g, "\\u003c");
