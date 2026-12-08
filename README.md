# Gemini AI PR Reviewer

GitHub Actions workflow that reads pull request text patches, asks Gemini to look for bugs, logic errors, edge cases, and security issues, then creates or updates one top-level PR comment in Uzbek.

## Setup

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. In this repository, open **Settings → Secrets and variables → Actions → New repository secret**.
3. Add a secret named `GEMINI_API_KEY` with the key value. Do not put the key in source files.
4. Open a pull request. The workflow runs for `opened`, `synchronize`, and `reopened` events.

`GEMINI_MODEL` is configurable in `.github/workflows/ai-code-review.yml`; its default here is `gemini-3.8-flash`. The GitHub-provided `GITHUB_TOKEN` is used only for reading PR files and writing the comment.

## Notes

- The workflow reads patches from the GitHub API; it does not execute code from the pull request.
- Binary files and files without a text patch are skipped. Diffs are capped at 30,000 characters.
- The workflow needs repository Actions permissions that allow `GITHUB_TOKEN` to read PR files and write issue comments. Repository/org policy can restrict token permissions.
- For pull requests from forks, GitHub withholds repository secrets from ordinary `pull_request` workflows, so Gemini review will not run for those PRs unless the workflow is deliberately redesigned for that security model.
- Gemini reviews can be incomplete or incorrect; treat the comment as a review aid.
