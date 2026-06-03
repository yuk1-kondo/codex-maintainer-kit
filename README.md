# Codex Maintainer Kit

[![CI](https://img.shields.io/badge/CI-node%2020%20%7C%2022-brightgreen)](./.github/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Status: MVP](https://img.shields.io/badge/status-public%20MVP-blue)](./ROADMAP.md)
[![Made for OSS maintainers](https://img.shields.io/badge/made%20for-OSS%20maintainers-purple)](./README.md)

Codex Maintainer Kit is an open-source automation toolkit for maintainers who need help with issue triage, pull request review preparation, and release-note drafting.

The project starts small: a zero-dependency CLI and GitHub Action that can run safely in dry-run mode. When `OPENAI_API_KEY` is available and model usage is explicitly enabled, it can ask OpenAI models to turn repository events into actionable maintainer summaries.

## Why this exists

Maintainers spend large amounts of time on repeated coordination work:

- asking reporters for missing reproduction steps
- identifying duplicate or mislabeled issues
- preparing first-pass pull request review notes
- turning merged work into clear release notes

This repository aims to reduce that work while keeping humans in control. It is designed to be easy for small OSS projects to adopt and transparent enough for large projects to audit.

## MVP features

- **Issue triage**: suggests labels, checks whether reproduction details are present, and drafts a maintainer-friendly response.
- **PR review prep**: summarizes a pull request, highlights likely review focus areas, and creates a non-blocking review checklist.
- **Release notes**: groups commits into user-facing sections and drafts a changelog.
- **Safe by default**: prints suggestions and writes GitHub Step Summary output; it does not mutate issues or PRs unless future integrations enable it explicitly.
- **OpenAI optional**: works with deterministic heuristics locally and upgrades to model-backed analysis only when explicitly enabled.

## Quick start

```bash
npm test
npm run triage:demo
npm run review:demo
npm run release:demo
```

## GitHub Action usage

```yaml
name: Maintainer Assist

on:
  issues:
    types: [opened, edited]
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  assist:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      issues: read
      pull-requests: read
    steps:
      - uses: actions/checkout@v4
      - uses: ./
        with:
          mode: auto
          event-path: ${{ github.event_path }}
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
```

## CLI examples

```bash
cmk triage --event examples/events/issue-bug.json
cmk review --event examples/events/pull-request.json
cmk release-notes --commits examples/events/commits.json
```

To enable OpenAI-assisted refinement, pass `--openai` or set `CMK_ENABLE_OPENAI=true` with `OPENAI_API_KEY`.

## Configuration

Repository-specific behavior lives in `.maintcopilotrc.yml`. The current MVP reads built-in defaults; config-file loading is on the roadmap so teams can tune labels, review focus areas, and release-note sections without changing code.

## Design principles

- **Human approval first**: suggestions are advisory until a maintainer acts.
- **Auditability**: every suggestion should be explainable from the issue, PR, or commit context.
- **Low-friction adoption**: one GitHub Action step should be enough for first use.
- **OSS sustainability**: the tool should reduce maintainer toil rather than create another bot to maintain.

## Roadmap

See `ROADMAP.md` for the six-month plan.

## Status

This is an early public MVP intended to be dogfooded on itself first, then piloted with small OSS repositories.

## Contributing

See `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md`. We welcome maintainers from any language ecosystem, including non-English OSS projects.

## License

MIT
