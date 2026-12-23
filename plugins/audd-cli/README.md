# AudD plugin for coding agents (CLI variant)

`audd-cli` gives a coding agent [AudD](https://audd.io)'s own guide to the music recognition API and its SDKs and the steps for recognizing music in files, and connects it to the [AudD CLI](https://docs.audd.io/cli) on your machine through `audd mcp`. Pick it if you already use the CLI. The [`audd` plugin](../../README.md) connects to the hosted server at `https://mcp.audd.io` instead and needs nothing installed.

## What the agent gets

- **The `audd` skill.** AudD's agent guide, the same text as [docs.audd.io/skill.md](https://docs.audd.io/skill.md): which SDK to install for the project's language, the smallest working call, what a result looks like, and the mistakes agents make most.
- **The `audd-recognize-files` skill.** The steps for recognizing music in files on your machine with the CLI: a tracklist with start times for a DJ set or a radio show, the songs in a video or a media folder before you publish it, a folder of untagged songs as a CSV. The agent first works out how many requests the job takes, without spending any, tells you that number and what your account has left, and scans only after you agree.
- **`audd mcp`.** Tools for recognition, enterprise scans (with a required `limit`), streams, now-playing, custom catalog uploads, usage, account status, billing plans and payment links, and the docs. It uses the CLI's token, profile, results cache and stream store, and no tool shows or rotates the API token.

## Before you install

Install the `audd` CLI in one of these ways:

```sh
# Node.js
npm install -g @audd/cli

# Python, with pipx or uv
pipx install audd-cli
uv tool install audd-cli

# macOS
brew install auddmusic/tap/audd

# Go
go install github.com/AudDMusic/audd-cli/cmd/audd@latest
```

Then sign in:

```sh
audd login
```

Get your API token at [dashboard.audd.io](https://dashboard.audd.io). The first 300 requests are free, and no credit card is needed. Other install methods (WinGet, Scoop, Windows installer, install script, Docker): [docs.audd.io/cli](https://docs.audd.io/cli).

## Install

In Claude Code:

```sh
claude plugin install audd-cli --marketplace AudDMusic/audd-agent-plugin
```

For VS Code with GitHub Copilot, Copilot CLI, Cursor, Codex and Gemini CLI, see [Install](../../README.md#install) in the repository's README.

## Permissions

The plugin starts one program, `audd mcp`, from the AudD CLI you installed, and downloads nothing itself. The CLI has no telemetry and talks only to AudD services, cover art hosts, and GitHub for its release check. The skills are Markdown only; with `audd-recognize-files` the agent runs `audd recognize` in your shell, and the skill tells it to show you the number of requests and wait for your yes before any scan that takes more than one. `recognize` and `recognize_enterprise` spend requests from your quota, and `streams_add`, `streams_remove` and `catalog_add` change the streams and the custom catalog on your account, so keep tool-call confirmation on for them. `payment_link` only returns a link for you to open in a browser, and `token_rotate` only returns the command for you to run.

## License

MIT. See [LICENSE](../../LICENSE).
