---
title: Content
tags:
  - secrelyn-landing
  - guide
---

# Content

All product statements are in [src/data/content.ts](../src/data/content.ts).

## Rules

1. Say only what is true and public today. If a fact is not public, write "Not announced" or leave it out.
2. No testimonials, user numbers, prices, certifications, security guarantees, download links or sign-up forms until
   the real thing exists and the owner approves the text.
3. A plan is called a plan. Do not describe planned work in the present tense.
4. Example data is invented and uses the `.invalid` or `.example` domain.

## From planned to available

Each capability has a `stage`. `planned` needs nothing else. `available` needs `evidence`, a public link that shows
the feature; the type checker rejects it otherwise. When the first capability becomes available:

- show the evidence link next to it in [src/pages/index.astro](../src/pages/index.astro);
- allow that link in the outside-link checks, see [[Tests]];
- update the hero text, the status list and the questions, which all say that nothing is released.

## After changing the name, tagline or logo

Run `mise exec -- pnpm images` and commit the new files in `public/`.
