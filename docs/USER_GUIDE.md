# Player guide

[Documentation](README.md) · [Run locally](DEVELOPMENT.md) · [中文介绍](../README.zh-CN.md)

FC Career Top records the squad in your EA FC 24–27 Manager Career Mode and
lets you follow each player's overall rating and potential across seasons.
Use the [hosted dashboard](https://app.fccareer.top), or run your own instance.
Sign in with Google or register with email and password; your username is generated automatically.

## Requirements

- EA FC 24, 25, 26 or 27 on a Windows PC.
- A Live Editor version compatible with your game build:
  [FC 24](https://github.com/xAranaktu/FC-24-Live-Editor),
  [FC 25](https://github.com/xAranaktu/FC-25-Live-Editor),
  [FC 26](https://github.com/xAranaktu/FC-26-Live-Editor) or
  [FC 27](https://github.com/xAranaktu/FC-27-Live-Editor).
- An accessible FC Career Top dashboard and backend.
- FC 25 v25.2.9 and later provide native HTTP uploads. The script detects this
  capability at runtime. FC 24 and editors without it require Windows `curl`
  and write permission in the Windows temporary directory.

Follow the Live Editor project's own installation and compatibility instructions.

## Connect your career

1. Open the dashboard. A local installation uses `http://localhost:3000`.
2. Register with an email and password. Sign in with email and password; verification is disabled.
3. Select **FC 24**, **FC 25**, **FC 26** or **FC 27** using the game-version selector.
4. Start the matching game through Live Editor and load your Manager Career Mode save.
5. In **Career hub**, create or select the career for this game save. Open **Get Started** in the dashboard and copy the generated Lua script.
6. Open Live Editor's **Lua engine**, paste the script, and execute it.
7. Keep **Get Started** open to see the initial upload confirmation, game date and squad size. Check **Players** for the initial snapshot. Further snapshots are
   uploaded after in-game weeks pass while the script's event handler is registered.

The generated script contains your personal API secret key and the upload URL.
Keep it private. If you refresh your API key in Settings, copy the newly generated
script and run that version in Live Editor.

Script version **2026.11.02.2** saves unacknowledged snapshots locally and includes
them in the next normal upload. It makes one upload request per normal trigger,
with a **2-second network timeout**, and does not schedule extra retry requests.
Each request carries up to four snapshots within 1 MB. Confirmed entries are
removed; temporary failures and missing confirmations stay queued across restarts.
Each snapshot retains its original game date. No retry or recovery popup is shown.
Permanent rejections such as an older-save conflict (409) are retained locally but
excluded from automatic uploads. Copy and execute the updated script from Get
Started after the API and dashboard have both been upgraded.

The cache uses two alternating `fc_career_top_outbox_*.json` files in Windows
`LOCALAPPDATA` (or `TEMP`/`TMP` when unavailable). It contains squad snapshots,
never the API key, and is separated by server, key, game and career. It keeps up
to 256 snapshots / 16 MB without evicting older unconfirmed data. If full, it stops
adding snapshots until space is available. If local writes fail, pending data can
only remain in memory for that session. Changing the API key uses a new cache
partition; previous cache files are retained. Avoid manually deleting cache files
while pending data is needed.

When upgrading from the older tracking script, restart the game before running
the new script once. Older listeners cannot be identified safely. Later executions
of the new script replace only its own listener.

If the game and backend run on different computers, the upload URL must be
reachable from the Windows game PC. See [network configuration](DEVELOPMENT.md#game-and-backend-on-different-computers).

## Explore the data

| Page | What to look for |
| --- | --- |
| Players | Squad overview, search, sorting, overall/potential, and position-ranking badges |
| Players → Trends | Overall and potential curves grouped by playing position |
| A player → Current abilities / Growth history | Latest abilities, PlayStyles, charts and recorded attribute changes |
| Notifications | Rating, potential, skill-move, and weak-foot changes |
| Settings | Username, email, password, API key, and notification preferences |

Choose the notification types you want in Settings. FC 24–27 data are
selected separately through the game-version setting.

Player Detail also shows recorded role familiarity, hidden traits, profile,
contract data, and current-season statistics when the editor provides them.
Missing values appear as a dash. FC 27 database OVR is shown separately from
Dynamic OVR, which is not estimated. See the [version and field support
guide](PLAYER_DATA_SUPPORT.md) for game differences and API limitations.

## Current limitations and troubleshooting

| Symptom or question | Explanation / next step |
| --- | --- |
| A black command window appears | Editors without native HTTP use Windows `curl`. The window can briefly take focus; let the upload finish. Temporary files are removed after the request. |
| File creation reports `Permission denied` | The curl fallback needs write permission in the Windows temporary directory. Native HTTP does not need upload files. |
| An upload is skipped | Check the Live Editor log. Empty or incomplete rosters are not uploaded, and unsuccessful requests are not reported as saved. |
| A temporary connection failure | Unconfirmed data stays in the local queue and is bundled with a later normal upload. The script makes no extra retry or diagnostic request after a network failure. |
| Dates look wrong in FC 24 | The FC 24 script retains a day-event date workaround. Run it after loading the career and check the recorded dates. |
| Get Started is unavailable | Sign in again and check API connectivity. Email verification is not required. |
| Players do not appear | Check the selected game version, load Manager Career Mode, check Live Editor's logs, and confirm the upload URL is reachable. |
| A refreshed API key no longer works in-game | Copy the current script from Get Started and replace the older script. |
| Tracking different saves | Create a named career per save in Career hub and run its dedicated script. Old scripts continue targeting the default career. Switching the website view never retargets a running script. |
| Full historical attributes | Career hub compares recorded attributes, positions and PlayStyles across dates. Detailed history starts with the October 17 update; earlier unavailable values stay blank. |
| Using other career-mode Lua scripts | The tracking script manages only its own listener; other career-mode listeners are preserved. |

If you need help, open a [GitHub issue](https://github.com/VeejaLiu/FC-Career-Top/issues)
with the game version, the page or step involved, and relevant logs with API keys removed.

## Career hub

Create, rename, switch, archive or restore careers for each game version. Archiving preserves all history and stops uploads. Load the corresponding save before running its script; careers are selected manually, not detected from save filenames. If you return to an older game date, the API protects newer records. Create a new career and run its script to keep a separate timeline. This does not copy the previous timeline.

The sync card shows the last received upload and any latest script error, not a live connection heartbeat. Successful uploads clear earlier errors. Keep Get Started open while connecting for automatic confirmation.

Growth leaders compare the first and last observed values inside the selected period: the last 30 in-game days, the season starting July 1, or all history. Each row shows the recorded rating before and after; hover the rating pair for its observation dates. Charts use actual calendar spacing and distinct overall/potential legends. Sparse records only cover the observed part of the period; one date is insufficient to measure growth. Watchlists are private to each career. Select up to three current players in Compare, then choose View comparison (three selections show results automatically). Change players reopens the picker. Highlighted cells mark the highest available value, and dashes mean not recorded. Open a player’s Growth history to inspect attributes on two recorded dates. Departed players remain available there.

Preview and download a PNG growth card. The card contains the career name and displayed player growth, with no email, account identifiers or upload keys. Downloading does not publish it. [Try the fictional demo](https://app.fccareer.top/demo) without signing in; demo watch preferences stay in the browser tab session.
