---
name: audd-recognize-files
description: "Use when asked to identify the music in audio or video files: name the song in a clip, make a tracklist with start times for a DJ set, mix, radio show or podcast, check a video, stream recording or media folder for copyrighted or commercial music before publishing, identify a folder of tracks, or say how many AudD requests such a job takes."
---

# Recognize music in files

Five steps, in this order: tool, plan, ask, scan, report.

One request is one clip on the standard endpoint, which reads the first 12 seconds of a file, or 12 seconds of audio on the enterprise endpoint, which scans the whole file. An hour of audio is 300 requests.

## 1. Tool

Use the AudD CLI: `audd` when it is installed, otherwise `npx -y @audd/cli` or `uvx audd-cli` with the same arguments. It reads the token from `AUDD_API_TOKEN`. The commands below work as written in version 0.1.4 and later, and `audd recognize --help` lists every flag.

With no Node.js or Python, call the HTTP API (https://docs.audd.io/enterprise.md) and keep the same five steps. Requests = seconds / 12, rounded up.

## 2. Plan (spends nothing)

- A clip of up to 12 seconds, or "what song is this?": `audd recognize FILE` takes 1 request, so go to step 4. `--at 1:30` sends 12 seconds from that moment of a longer file (needs ffmpeg).
- Any file longer than 12 seconds: `audd recognize FILE --enterprise --dry-run --format json` prints `plan.requests` for a full scan. Run it once per file, so you have each file's number. Without ffprobe the number is an estimate (`plan.approximate`).
- A folder of single songs: `audd recognize DIR --dry-run --format json`, 1 request a file. `plan.too_large_files` counts files over 10 MB, which the standard endpoint refuses; each of those takes 1 request as a clip (step 4).
- The `isrc`, `upc` and `score` fields are enterprise features: only the enterprise endpoint fills them, on a Startup plan or higher, enabled on request (api@audd.io). If the user asked for those fields, tell them this in step 3, before they pay for a scan that returns none.
- Ignore `plan.cost_usd`. It prices every request at $5 per 1,000, as if the plan included none.
- What the account has left: the MCP tool `get_usage_stats` (mcp.audd.io) or `usage` (the CLI's own server), or `audd usage`. The CLI needs `audd login` for it; a token alone is not enough. If none works, tell the user you could not see it; dashboard.audd.io shows it.
- To spend less: `--skip 1 --every 1` scans every other 12 seconds for half the requests. Start times get coarser, and music that plays for under half a minute can be missed.

## 3. Ask, then wait

Before anything that takes more than one request, tell the user:

- the requests for each file and the total,
- what the account has left, and how many requests go over it,
- the cheaper option and what it can miss.

Then stop until they answer. A scan that fits the allowance still needs the yes. So does one capped with `--limit`. A note sent while the scan runs is not a yes.

## 4. Scan

One file per command; `--tracklist` refuses several.

```sh
audd recognize FILE --enterprise --limit N --max-requests N --tracklist --format json --yes > FILE.audd.json
```

`N` is the number of requests the user agreed to for this file, and `--yes` is there because they agreed. For a large video, copy the audio track out with ffmpeg and send that: same cost, far smaller upload.

A folder of single songs:

```sh
audd recognize DIR --max-files N --format csv --yes > songs.csv
```

`N` is the number of files the user agreed to. The CSV has a row per file: `input`, `status` (`matched`, `no_match` or `failed`), `artist`, `title`, `album`, `release_date`, `label`, `isrc`, `upc`, `song_link`, `error`. Files over 10 MB fail in this run without being sent. Recognize each as a clip, one file per command: `audd recognize FILE --at 0:30 --format csv`, same columns. With `--enterprise --limit 1` added to the folder command, the first 12 seconds of each file go to the enterprise endpoint instead: still 1 request a file, no 10 MB limit, a row per match, and `isrc` and `upc` filled where the account has them. If the run stops partway, `audd jobs resume ID --yes` sends only the files that are left (`audd jobs list` shows the ID), and `audd jobs show ID --format csv` then prints the whole job as one CSV.

Exit codes: 0 done, no match included; 3 token rejected; 4 quota or plan; 6 a limit or `--yes` is missing. After 5 or 7 (network trouble, or some files failed), a file that was being sent may already be counted: ask before sending it again.

## 5. Report

The JSON has `tracks`, one per song: `artist`, `title`, `start` and `end` (positions in the user's file), `matches` (how many 12-second pieces matched), `label`, `song_link`, and where the account has them `isrc`, `upc` and `score`.

- Tracklist: one line per track in order, `start  Artist - Title`. Leave unidentified stretches as gaps.
- Music check: for each file, every song with its start and end, label and ISRC. Mark a track with `matches: 1` "listen to confirm".
- For a file with no tracks (`tracks` is empty or missing), write "no match" and what it means: nothing in AudD's catalog matched the audio that was scanned. Music outside the catalog, such as unreleased or custom-made tracks, does not match, so "no match" is not a clearance. A match names the recording. It does not say whether the user has a licence for it.
- End with the requests spent and what the account has left.
