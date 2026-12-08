# Gemini AI PR Reviewer

GitHub Actions workflow that reads pull request text patches, asks Gemini to look for bugs, logic errors, edge cases, and security issues, then creates or updates one top-level PR comment in Uzbek.

Documentation: [O‘zbekcha qo‘llanma](docs/USAGE_UZ.md) · [English guide](docs/USAGE_EN.md).

## Setup

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. In this repository, open **Settings → Secrets and variables → Actions → New repository secret**.
3. Add a secret named `GEMINI_API_KEY` with the key value. Do not put the key in source files.
4. Open a pull request. The workflow runs for `opened`, `synchronize`, and `reopened` events.

The default model is `gemini-3.1-flash-lite`, which Google currently lists with free input and output token pricing on the free tier. Free tier rate limits and model availability apply, and Google says requests may be used to improve its products. Check the project’s tier in Google AI Studio before running; projects with billing enabled may use paid-tier pricing. `GEMINI_MODEL` can be changed in `.github/workflows/ai-code-review.yml`.

## Notes

- The workflow reads patches from the GitHub API; it does not execute code from the pull request.
- Binary files and files without a text patch are skipped. Diffs are capped at 30,000 characters.
- The workflow needs repository Actions permissions that allow `GITHUB_TOKEN` to read PR files and write issue comments. Repository/org policy can restrict token permissions.
- For pull requests from forks, GitHub withholds repository secrets from ordinary `pull_request` workflows, so AI review will not run for those PRs unless the workflow is deliberately redesigned for that security model.
- AI reviews can be incomplete or incorrect; treat the comment as a review aid.
