# AI PR Reviewer — User Guide

This repository uses GitHub Actions to analyze pull request changes with Gemini and post the result as a PR comment. It is not a website or a `localhost` server; it runs when a pull request is opened or updated on GitHub.

## Requirements

- GitHub Actions enabled for the repository.
- A Gemini API key from Google AI Studio.
- A Google AI Studio project with access to the Free tier. The free tier has request limits, and Google may use free-tier requests to improve its products. Consider this before sending confidential code.

In Google AI Studio, check your project and tier under **Dashboard → Projects**. Model limits are under **Dashboard → Rate Limit**.

## One-time setup

1. In the GitHub repository, open **Settings → Secrets and variables → Actions**.
2. Click **New repository secret**.
3. Set the secret name to `GEMINI_API_KEY`.
4. Paste the Gemini API key from Google AI Studio and save it. Never put the key in source code or a PR comment.

GitHub creates the workflow token automatically. The workflow uses `contents: read` and `pull-requests: write`. The repository-wide default Actions token permission remains `read`.

## How it works

1. The workflow runs when a PR is opened (`opened`), receives a new commit (`synchronize`), or is reopened (`reopened`).
2. The GitHub API provides the list of changed files and their patches.
3. Files without patches, such as binary or very large files, are skipped. The submitted diff is capped at 30,000 characters.
4. `gemini-3.1-flash-lite` reviews the diff for bugs, logic errors, important edge cases, and security issues, and responds in Uzbek.
5. The result is posted to the PR’s `AI Code Review` comment. Later runs update that comment instead of creating another one.

The workflow does not execute pull request code. It fetches the diff and sends it to the model for analysis.

## Try it

Open a pull request or push a small commit to an existing PR. In the repository’s **Actions** tab, check that `AI Code Review` ran. Then check the PR conversation for the `AI Code Review` comment.

## Troubleshooting

| Error or symptom | What to check |
| --- | --- |
| `No API key was provided` | Make sure the repository secret is named exactly `GEMINI_API_KEY` and has been saved. |
| `API_KEY_INVALID` | Copy a valid Gemini API key from AI Studio and update the secret. Never send the key in chat. |
| `503 UNAVAILABLE` | The model may be temporarily busy. Retry the Actions run later. |
| `429` or quota error | Check your project and model limits under AI Studio **Dashboard → Rate Limit**. |
| `403 Resource not accessible by integration` on the PR comment | Check that the workflow has `pull-requests: write`. |
| No patch found | The file may be binary, too large, or GitHub may not have returned a text patch. The reviewer will post a note in the PR. |

## Configuration

Workflow file: [`.github/workflows/ai-code-review.yml`](../.github/workflows/ai-code-review.yml)

- Change the model through the `GEMINI_MODEL` value.
- Change the diff limit through `MAX_DIFF_CHARS` in `review.py`.
- Never commit `GEMINI_API_KEY` to a repository file.

See Google’s [Gemini API pricing and Free tier information](https://ai.google.dev/gemini-api/docs/pricing) for current limits and data-use details.
