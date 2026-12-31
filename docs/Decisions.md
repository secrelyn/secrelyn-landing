---
title: Decisions
tags:
  - secrelyn-landing
  - reference
---

# Decisions

## Approved Nightwatch early access

The public site implements only Coming Soon and the waitlist. The abstract brand artwork does not depict unreleased app UI. Theme-specific logo and artwork retain approved vector geometry. Full product pricing and release pages are not shipped.

## External requests and consent

The font and artwork are served locally. Only an explicitly consented, valid waitlist attempt loads Cloudflare Turnstile and uses the shared Pyrlyn subscription endpoint. No tracking or pre-submission network dependency is added. See [[Content]] and [[Tests]].

## Static delivery

Astro/Tailwind remain build-time only. The static output works without JavaScript except waitlist submission and explicit theme override. CI is generated from CUE; Pages deployment is separate and manually gated. See [[Setup]].
