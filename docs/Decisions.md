---
title: Decisions
tags:
  - secrelyn-landing
  - reference
---

# Decisions

## No approved page design yet

The Secrelyn design file has an approved logo (page "02 · Brand") but no landing page design. The layout here is a
prototype and the page says so at the top. The colors come from the same design file. Replace
the layout when a design is approved; content, tokens, metadata and tests can stay.

## The logo stays on a light tile

There is no approved logo for dark backgrounds. The mark keeps its plum color on the light tile in both themes
instead of being recolored.

## Modeled on the Pyrlyn landings

The [pyrlyn/landings](https://github.com/pyrlyn/landings) repository is the reference. Kept from it: Astro with output
in `build/site`, mise with pinned tools, self-made `robots.txt` and sitemap, checks on the built files, CI generated
from CUE, documentation as a vault. Left out because this page does not need them: analytics, search, product
catalog, synced documentation, plans, a site base path and container images. Added: Tailwind at build time, Vitest,
Playwright, a formatter and a linter.

## An illustration instead of a screenshot

The app is not released, so the page shows no screens of it. The drawing uses invented entries on the reserved
`.invalid` domain and its caption says that it is not a screenshot.

## No outside requests

The font is served from this site and there are no analytics. A page about passwords should not send visitors' data
elsewhere, and the text on the page promises that it does not. A test enforces it.

## Installed Chrome for browser tests

Tests use the Chrome that is already on the machine or the CI runner, so nothing is downloaded. The cost is that
Safari and Firefox are not covered, see [[Tests]].
