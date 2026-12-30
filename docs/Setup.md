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

It must be an `https` origin without a path; the build stops otherwise. No address has been chosen yet.

## CI

[.github/workflows/test.yml](../.github/workflows/test.yml) is generated from [ci/cue/test.cue](../ci/cue/test.cue).
After changing either workflow source, run `mise run ci:gen` and commit the generated YAML.

## Manual Cloudflare deployment (disabled until approved)

[.github/workflows/cloudflare-static.yml](../.github/workflows/cloudflare-static.yml) is generated from
[ci/cue/cloudflare-static.cue](../ci/cue/cloudflare-static.cue). Runs only when dispatched manually from
`main`, with `preview` as the default. No push, pull request, tag or schedule triggers deployment.

The current prototype must not be deployed. Keep `CLOUDFLARE_DEPLOY_ENABLED` unset until the owner approves
the final design and build. Before enabling, configure the approved Worker/account IDs using
`CLOUDFLARE_WORKER_NAME` and `CLOUDFLARE_ACCOUNT_ID`, the restricted repo secret
`CLOUDFLARE_STATIC_API_TOKEN`, and the approved production origin as `CLOUDFLARE_SITE_URL`.

Preview uploads the checked static build without activating production; its HTML is not indexable.
Production requires the approved HTTPS origin and an explicit `production` dispatch. Both modes run
the existing CI and validate the exact static build before passing it to the pinned reusable workflow.
No DNS or custom route configuration is changed by this workflow.
