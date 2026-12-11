# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-07-15

First public MVP. A zero-dependency maintainer automation kit for OSS issue
triage, PR review prep, and release-note drafting.

### Added

- Zero-dependency CLI (`cmk`) with three commands:
  - `triage` — suggests labels, checks whether reproduction details are
    present, and drafts a maintainer-friendly response.
  - `review` — summarizes a pull request, highlights likely review focus
    areas, and creates a non-blocking review checklist.
  - `release-notes` — groups commits into user-facing sections and drafts
    a changelog.
- GitHub Action wrapper (`action.yml`) that runs the CLI and writes its
  output to the GitHub Step Summary. Safe by default: it prints suggestions
  and never mutates issues or PRs unless a future integration enables it
  explicitly.
- Example events and a test suite (`npm test`, `npm run triage:demo`,
  `npm run review:demo`, `npm run release:demo`).
- Japanese and English application and documentation material.
- Optional OpenAI-backed refinement: deterministic heuristics run locally
  by default, and model-backed analysis is used only when explicitly
  enabled (`--openai` or `CMK_ENABLE_OPENAI=true` with `OPENAI_API_KEY`).
- Repository docs: `README.md`, `ROADMAP.md`, `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, and `SECURITY.md`.

### Notes

- Requires Node.js 20 or later. No runtime dependencies.
- This release is intended to be dogfooded on this repository first, then
  piloted with small OSS repositories. See `ROADMAP.md` for the plan
  toward 0.2 and 1.0.
