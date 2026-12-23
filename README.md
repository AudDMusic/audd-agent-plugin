# AudD plugin for coding agents

Add music recognition to a project with your coding agent, or have it recognize the music in your own files. This plugin gives the agent [AudD](https://audd.io)'s own guide to the music recognition API and its SDKs and the steps for recognizing music in files, and connects it to your AudD account through the AudD MCP server.

## What the agent gets

- **The `audd` skill.** AudD's agent guide, the same text as [docs.audd.io/skill.md](https://docs.audd.io/skill.md): which SDK to install for the project's language, the smallest working call, what a result looks like, and the mistakes agents make most, such as treating `result: null` as an error (it means no song matched) or calling the enterprise endpoint without `limit`.
- **The `audd-recognize-files` skill.** The steps for recognizing music in files on your machine with the [AudD CLI](https://docs.audd.io/cli): a tracklist with start times for a DJ set or a radio show, the songs in a video or a media folder before you publish it, a folder of untagged songs as a CSV. The agent first works out how many requests the job takes, without spending any, tells you that number and what your account has left, and scans only after you agree. Its report gives each song with its position in your file, and says that no match is not a clearance.
- **The AudD MCP server.** The agent can check your usage, read or rotate your API token, look up plans, read the API docs, and make one-off API calls by audio URL on your account's quota. You sign in with your AudD account and approve the permissions it asks for. Payment tools only return a Stripe link for you to open and approve in a browser; nothing is charged automatically.

The repository has two plugins. Install one of them:

| Plugin | MCP server | You need |
|---|---|---|
| `audd` | the hosted server at `https://mcp.audd.io` | nothing installed; you sign in through your browser |
| `audd-cli` | `audd mcp`, run on your machine by the [AudD CLI](https://docs.audd.io/cli) | the `audd` CLI, installed and signed in |

`audd mcp` has tools for recognition, enterprise scans (with a required `limit`), streams, now-playing, custom catalog uploads, usage, account status, billing plans and payment links, and the docs. It uses the CLI's token, profile, results cache and stream store, and no tool shows or rotates the API token.

## Get an API token

Get your API token at [dashboard.audd.io](https://dashboard.audd.io). The first 300 requests are free, and no credit card is needed. The MCP server signs in with the same account.

## Install

### Claude Code

```sh
claude plugin install audd --marketplace AudDMusic/audd-agent-plugin
```

Then start Claude Code and run `/mcp` to sign in to AudD in your browser. For the CLI variant, install `audd-cli` instead of `audd`. Inside a session, the same install is `/plugin marketplace add AudDMusic/audd-agent-plugin`, then `/plugin install audd@audd`.

### VS Code with GitHub Copilot

Run **Chat: Install Plugin from Source** from the Command Palette and enter:

```text
https://github.com/AudDMusic/audd-agent-plugin
```

For `audd-cli`, add the repository as a marketplace in `settings.json`, then install `audd-cli` from **Chat: Open Customizations** > **Plugins**:

```json
{
  "chat.plugins.marketplaces": ["AudDMusic/audd-agent-plugin"]
}
```

### GitHub Copilot CLI

```sh
copilot plugin install AudDMusic/audd-agent-plugin
```

For the CLI variant:

```sh
copilot plugin install AudDMusic/audd-agent-plugin:plugins/audd-cli
```

### Cursor (Grok Build)

Until the plugin is listed in the marketplace, install it as a local plugin:

```sh
mkdir -p ~/.cursor/plugins/local
git clone https://github.com/AudDMusic/audd-agent-plugin ~/.cursor/plugins/local/audd
```

Run **Developer: Reload Window**, then open **Customize** and check that the `audd` and `audd-recognize-files` skills and the MCP server appear. For the CLI variant, copy the `plugins/audd-cli` folder of this repository to `~/.cursor/plugins/local/audd-cli` instead. On Enterprise plans, an admin has to allow local plugin imports.

### Codex

Add this repository as a plugin marketplace:

```sh
codex plugin marketplace add AudDMusic/audd-agent-plugin
```

In Codex CLI, enter `/plugins`, install `audd` or `audd-cli` from the AudD marketplace, and start a new session. In the ChatGPT desktop app, open **Plugins** and pick the AudD marketplace. The Codex IDE extension doesn't load plugins.

### Gemini CLI

```sh
gemini extensions install https://github.com/AudDMusic/audd-agent-plugin
```

Restart Gemini CLI, then sign in to AudD with `/mcp auth audd`. For the CLI variant, clone this repository and install the folder:

```sh
gemini extensions install ./audd-agent-plugin/plugins/audd-cli
```

Gemini CLI doesn't pass your shell's environment variables to extension servers, so sign the CLI in with `audd login` rather than relying on `AUDD_API_TOKEN`.

### Other agents

The repository root and `plugins/audd-cli` are [Agent Plugins 1.0](https://agent-plugins.org) packages (`plugin.json`, `skills/`, `mcp.json`), so other [compatible clients](https://agent-plugins.org/compatible-clients) can load them. To connect only the MCP server, follow [docs.audd.io/mcp](https://docs.audd.io/mcp).

## Install the AudD CLI (for `audd-cli`)

You can install it in one of these ways:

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

Then sign in with `audd login`, or store a token with `audd config set token your-api-token`. Other install methods (WinGet, Scoop, Windows installer, install script, Docker): [docs.audd.io/cli](https://docs.audd.io/cli).

## Permissions

- The only server in `audd` is `https://mcp.audd.io`; `audd-cli` runs `audd mcp` on your machine. The skills are Markdown only.
- With the `audd-recognize-files` skill the agent runs the AudD CLI in your shell. When `audd` is not installed it uses `npx -y @audd/cli` or `uvx audd-cli`, which download the CLI from npm or PyPI. The skill tells the agent to show you the number of requests and wait for your yes before any scan that takes more than one.
- When you sign in, grant only the scopes the work needs. Keep tool-call confirmation on for `rotate_api_token` (the old token stops working at once), the payment tools, and `make_api_request`, which spends your quota and can change your stream settings.

## Files

| Path | Read by |
|---|---|
| `skills/audd/SKILL.md` | every agent above: the `audd` skill, a copy of [docs.audd.io/skill.md](https://docs.audd.io/skill.md) |
| `skills/audd-recognize-files/SKILL.md` | every agent above: the steps for recognizing music in files with the AudD CLI |
| `plugin.json`, `mcp.json` | Agent Plugins clients: VS Code, Copilot CLI, Cursor, Codex |
| `.claude-plugin/plugin.json`, `.mcp.json` | Claude Code |
| `.claude-plugin/marketplace.json` | Claude Code, VS Code, Copilot CLI |
| `.agents/plugins/marketplace.json` | Codex |
| `gemini-extension.json` | Gemini CLI |
| `assets/audd-icon.png` | plugin directories, as the listing's icon |
| `plugins/audd-cli/` | the same set for the `audd-cli` plugin |

## Links

- API reference: [docs.audd.io](https://docs.audd.io)
- SDKs for 11 languages: [docs.audd.io/sdks](https://docs.audd.io/sdks)
- MCP server: [docs.audd.io/mcp](https://docs.audd.io/mcp)
- CLI: [docs.audd.io/cli](https://docs.audd.io/cli)
- Questions: [api@audd.io](mailto:api@audd.io)

## License

MIT. See [LICENSE](LICENSE).
