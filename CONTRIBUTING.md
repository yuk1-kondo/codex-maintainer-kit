# Contributing

Thank you for considering a contribution to Codex Maintainer Kit.

## Local development

```bash
npm test
npm run triage:demo
```

## Contribution guidelines

- Keep automation suggestions advisory and reversible.
- Avoid adding runtime dependencies unless they clearly reduce maintainer burden.
- Add or update tests for triage, review, or release-note behavior.
- Prefer readable rule-based fallbacks before model-backed behavior.
- Do not include private repository data in fixtures.

## Pull request checklist

- Tests pass with `npm test`.
- Docs are updated when behavior changes.
- New prompts or model calls include a deterministic fallback.
