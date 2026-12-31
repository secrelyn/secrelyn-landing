---
title: Tests
tags:
  - secrelyn-landing
  - guide
---

# Tests

`mise run ci` runs all of these.

| Suite                        | Command         | Covers                                                                                                                                                         |
| ---------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [tests/unit/](../tests/unit) | `pnpm test`     | Configuration, structured data, theme logic, documentation links, the public-repository rules                                                                  |
| [tests/site/](../tests/site) | `pnpm check`    | The files in `build/site`: metadata, local links, static copy, outside links, indexing, page size                                                              |
| [tests/e2e/](../tests/e2e)   | `pnpm test:e2e` | The preview in Chrome: navigation, keyboard, themes, widths from 320 to 1440 px, axe, no initial outside requests, no JavaScript and mocked waitlist lifecycle |

`check` and `test:e2e` read `build/site`, so build first. `check` needs the same `SITE_URL` as the build. CI checks an
indexable build and a local one.

## The public-repository test

[tests/unit/public-boundary.test.ts](../tests/unit/public-boundary.test.ts) fails when a text file mentions another
repository of the organization, links to a design file or contains an e-mail address outside reserved domains. It
names only what is allowed. It cannot judge prose or images, so a person still has to read what is added.

## Not covered

- Safari and Firefox.
- Screen readers. Axe finds only part of the possible accessibility problems.
- A deployed site: response headers, caching, compression and redirects.
