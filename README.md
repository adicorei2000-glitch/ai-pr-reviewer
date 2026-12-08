# Gemini AI PR Reviewer

GitHub Actions workflow that reads pull request text patches, asks Gemini to look for bugs, logic errors, edge cases, and security issues, then creates or updates one top-level PR comment in Uzbek.

Documentation: [O‘zbekcha qo‘llanma](docs/USAGE_UZ.md) · [English guide](docs/USAGE_EN.md).

## Setup

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. In this repository, open **Settings → Secrets and variables → Actions → New repository secret**.
3. Add a secret named `GEMINI_API_KEY` with the key value. Do not put the key in source files.
4. Open a pull request. The workflow runs for `opened`, `synchronize`, and `reopened` events.

## Use it in another repository

Copy `review.py`, the `tests/` directory, and `.github/workflows/ai-code-review.yml` into the same paths in your repository. Add `requests` and `google-genai` to your existing `requirements.txt` (or copy this repository's file if you do not already have one), then add your own `GEMINI_API_KEY` under **Settings → Secrets and variables → Actions**. Open a test PR to confirm the Actions run and inline comments work. Each repository needs its own API key secret.

The default model is `gemini-3.1-flash-lite`, which Google currently lists with free input and output token pricing on the free tier. Free tier rate limits and model availability apply, and Google says requests may be used to improve its products. Check the project’s tier in Google AI Studio before running; projects with billing enabled may use paid-tier pricing. `GEMINI_MODEL` can be changed in `.github/workflows/ai-code-review.yml`.

## Notes

- The workflow reads patches from the GitHub API; it does not execute code from the pull request.
- Binary files and files without a text patch are skipped. Diffs are capped at 30,000 characters.
- Findings are posted as line-specific PR review comments when Gemini points to a changed line. Each includes severity and confidence; an updated summary comment shows the total. Findings without a valid changed line are listed in that summary instead.
- The Actions workflow runs the repository's regression tests before calling Gemini.
- The prompt asks Gemini to check arithmetic and boundary cases explicitly, but an AI review can still miss real bugs or report a false positive. It does not approve, reject, or merge the pull request.
- The workflow needs repository Actions permissions that allow `GITHUB_TOKEN` to read PR files and write review comments and issue comments. Repository/org policy can restrict token permissions.
- For pull requests from forks, GitHub withholds repository secrets from ordinary `pull_request` workflows, so AI review will not run for those PRs unless the workflow is deliberately redesigned for that security model.
- AI reviews can be incomplete or incorrect; treat the comment as a review aid.
