# AudD plugin for coding agents (CLI variant)

`audd-cli` gives a coding agent [AudD](https://audd.io)'s own guide to the music recognition API and its SDKs, and connects it to the [AudD CLI](https://docs.audd.io/cli) on your machine through `audd mcp`. Pick it if you already use the CLI. The [`audd` plugin](../../README.md) connects to the hosted server at `https://mcp.audd.io` instead and needs nothing installed.

## What the agent gets

- **The `audd` skill.** AudD's agent guide, the same text as [docs.audd.io/skill.md](https://docs.audd.io/skill.md): which SDK to install for the project's language, the smallest working call, what a result looks like, and the mistakes agents make most.
- **`audd mcp`.** Tools for recognition, enterprise scans (with a required `limit`), streams, now-playing, custom catalog uploads, usage, account status, billing plans and payment links, and the docs. It uses the CLI's token, profile, results cache and stream store, and no tool shows or rotates the API token.

## Before you install

Install the `audd` CLI and sign in:

```sh
npm install -g @audd/cli                 # Node.js
pipx install audd-cli                    # Python (or: uv tool install audd-cli)
brew install auddmusic/tap/audd          # macOS
go install github.com/AudDMusic/audd-cli/cmd/audd@latest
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

The plugin starts one program, `audd mcp`, from the AudD CLI you installed, and downloads nothing itself. The CLI has no telemetry and talks only to AudD services, cover art hosts, and GitHub for its release check. The skill is Markdown only. `recognize` and `recognize_enterprise` spend requests from your quota, and `streams_add`, `streams_remove` and `catalog_add` change the streams and the custom catalog on your account, so keep tool-call confirmation on for them. `payment_link` only returns a link for you to open in a browser, and `token_rotate` only returns the command for you to run.

## License

MIT. See [LICENSE](../../LICENSE).
