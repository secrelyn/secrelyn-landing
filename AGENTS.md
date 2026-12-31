# AGENTS.md

This repository is **public**. It holds static Early Access site, built with Astro and Tailwind CSS.

- Never add links to private repositories or design files, internal specifications, screenshots of unreleased
  software, real personal data or credentials. When unsure whether something is public, leave it out and ask.
- Product facts live in `src/data/content.ts`. Follow [docs/Content.md](docs/Content.md) before changing them:
  no invented claims, and nothing is "available" without a public page that shows it.
- Colors live in `src/styles/tokens.css` only. Use approved theme-specific brand artwork; never recolor the logo.
- Static content and navigation must work without JavaScript. The owner-approved waitlist requires JavaScript; only a valid, consented submit may load Turnstile and call the shared subscription API. No other external runtime requests.
- Do not deploy, publish or connect a service without the owner's approval.
- Run `mise run ci` before a pull request. Change `ci/cue`, not `.github/workflows`.

Documentation is an Obsidian vault: the repository root is the vault and notes start at
[docs/Home.md](docs/Home.md). Each note has `title` and `tags` front matter, links to other notes with wiki-links
and to source files with Markdown links, and can be reached from Home. A change in behavior updates its note in
the same pull request.
