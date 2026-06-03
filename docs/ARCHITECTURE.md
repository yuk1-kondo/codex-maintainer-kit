# Architecture

Codex Maintainer Kit has three layers.

## CLI

`src/cli.js` parses local files or GitHub Action inputs, runs the matching assistant mode, and prints Markdown output.

## Maintainer logic

`src/maintainerKit.js` contains deterministic fallback logic for issue triage, PR review preparation, and release-note grouping. This makes local testing possible without network access or API credentials.

## Model adapter

`src/openaiClient.js` is an optional adapter for OpenAI Responses API calls. It activates only when `OPENAI_API_KEY` is set and `--openai` or `CMK_ENABLE_OPENAI=true` is provided. The model result is advisory and should be reviewed by maintainers before any repository write action.

## Data flow

1. GitHub event or local fixture is loaded.
2. Deterministic analysis produces a safe baseline result.
3. If configured, OpenAI analysis can enrich the result.
4. Output is printed to stdout and appended to GitHub Step Summary when available.
