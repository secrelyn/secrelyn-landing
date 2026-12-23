---
title: Architecture
tags:
  - secrelyn-landing
  - architecture
---

# Architecture

One static page and one error page. Everything is decided at build time; nothing runs on a server.

```mermaid
flowchart LR
  env["SITE_URL"] --> config["src/lib/config.ts"]
  content["src/data/content.ts"] --> pages["src/pages"]
  tokens["src/styles/tokens.css"] --> pages
  config --> pages
  pages -- "astro build" --> out["build/site"]
  out --> site["tests/site"]
  out --> e2e["tests/e2e"]
```

## Where things live

| Path                                                    | Role                                                                        |
| ------------------------------------------------------- | --------------------------------------------------------------------------- |
| [src/data/content.ts](../src/data/content.ts)           | Every product fact on the page, see [[Content]]                             |
| [src/styles/tokens.css](../src/styles/tokens.css)       | The only place with colors: brand colors, then semantic names built on them |
| [src/styles/global.css](../src/styles/global.css)       | Base styles, theme switching and two shared classes                         |
| [src/components/](../src/components)                    | Header, footer, section, logo tile, theme switch, illustration              |
| [src/layouts/Base.astro](../src/layouts/Base.astro)     | The document: metadata, font, theme script, notice, header and footer       |
| [src/lib/config.ts](../src/lib/config.ts)               | Reads and checks `SITE_URL`                                                 |
| [src/lib/seo.ts](../src/lib/seo.ts)                     | Structured data                                                             |
| [src/lib/theme.ts](../src/lib/theme.ts)                 | Theme logic shared by the head script and the switch                        |
| [src/pages/](../src/pages)                              | Start page, 404, `robots.txt`, `sitemap.xml`                                |
| [scripts/render-images.ts](../scripts/render-images.ts) | Draws the favicon, touch icon and share image from the logo                 |

## Themes

Each semantic color is a `light-dark()` pair. The browser picks a side from `color-scheme`, which follows the system
unless `data-theme` is set on `<html>`. So dark mode works without JavaScript, and components never mention a theme.

The switch saves a choice as `secrelyn-theme` in local storage. A short inline script applies it before the first
paint. The switch is hidden when scripts are off, because it could do nothing.

## JavaScript

Two inline scripts, both for the theme. Navigation is plain links and the questions are `<details>` elements.

## Search and sharing

A build without `SITE_URL` is a local preview: it points at localhost, carries `noindex` and blocks crawlers in
`robots.txt`. A build with `SITE_URL` can be indexed and lists its sitemap. The error page is never indexed.
