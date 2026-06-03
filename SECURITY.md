# Security Policy

## Supported versions

The project is pre-1.0. Security fixes are applied to the latest `main` branch until a stable release exists.

## Reporting a vulnerability

Please open a private security advisory on GitHub if available. If that is not possible, open an issue with minimal non-sensitive reproduction details and mark it clearly as security-related.

## Security design

- The default CLI path does not send data to external APIs.
- OpenAI API calls require `OPENAI_API_KEY` plus `--openai` or `CMK_ENABLE_OPENAI=true`.
- The GitHub Action prints advisory summaries and does not write labels, comments, or releases in the MVP.
- Future write actions must be opt-in and documented with required permissions.
