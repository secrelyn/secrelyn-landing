---
title: Setup
tags:
  - secrelyn-landing
  - guide
---

# Setup

Tools are managed with [mise](https://mise.jdx.dev) and pinned in [mise.toml](../mise.toml). Browser tests need
Google Chrome. No token or secret is needed.

```sh
mise install       # Node, pnpm and cue
mise run dev       # http://localhost:4321, reloads on change
mise run build     # writes build/site
mise run preview   # build, then serve it on http://localhost:4321
mise run ci        # everything CI runs
```

Single steps are scripts in [package.json](../package.json): `format`, `format:check`, `lint`, `typecheck`, `test`,
`check`, `test:e2e` and `images`. Run them with `mise exec -- pnpm <script>`.

## SITE_URL

| Value                     | Result                                                                           |
| ------------------------- | -------------------------------------------------------------------------------- |
| Not set                   | Local preview: localhost links, `noindex`, crawlers blocked                      |
| `https://landing.example` | Can be indexed, with canonical links, sharing tags and a sitemap for that origin |

It must be an `https` origin without a path; the build stops otherwise. Production address is https://secrelyn.app.

## CI

[.github/workflows/test.yml](../.github/workflows/test.yml) is generated from [ci/cue/test.cue](../ci/cue/test.cue).
After a change run `mise run ci:gen` and commit both files. Normal CI only tests. The separate deployment workflow is manual only.

### Manual Cloudflare Pages build and deployment

The separate generated deployment workflow runs only on an explicit dispatch of main. It builds and tests the static output and uploads a checked commit-specific artifact. The `deploy` input defaults to false. Set it true only after owner authorization and configuration of a dedicated Pages deployment API token in `CLOUDFLARE_STATIC_API_TOKEN` and public `CLOUDFLARE_ACCOUNT_ID` variable. It targets the existing `secrelyn-landing` Pages project, branch main; it does not configure domains or DNS. No code runs on the server.
