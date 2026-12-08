# Claude AI PR Reviewer

GitHub Actions workflow that reads pull request text patches, asks Claude to look for bugs, logic errors, edge cases, and security issues, then creates or updates one top-level PR comment in Uzbek. It uses Anthropic's Messages API.

## Setup

1. Create an API key in the [Anthropic Console](https://console.anthropic.com/settings/keys).
2. In this repository, open **Settings → Secrets and variables → Actions → New repository secret**.
3. Add a secret named `ANTHROPIC_API_KEY` with the API key value. Do not put the key in source files.
4. Open a pull request. The workflow runs for `opened`, `synchronize`, and `reopened` events.

`ANTHROPIC_MODEL` is configurable in `.github/workflows/ai-code-review.yml`; this repository defaults to `claude-sonnet-5`. The GitHub-provided `GITHUB_TOKEN` is used only for reading PR files and writing the comment. Anthropic API usage and billing are managed separately from Claude chat subscriptions in the Anthropic Console.

## Notes

- The workflow reads patches from the GitHub API; it does not execute code from the pull request.
- Binary files and files without a text patch are skipped. Diffs are capped at 30,000 characters.
- The workflow needs repository Actions permissions that allow `GITHUB_TOKEN` to read PR files and write issue comments. Repository/org policy can restrict token permissions.
- For pull requests from forks, GitHub withholds repository secrets from ordinary `pull_request` workflows, so AI review will not run for those PRs unless the workflow is deliberately redesigned for that security model.
- AI reviews can be incomplete or incorrect; treat the comment as a review aid.
