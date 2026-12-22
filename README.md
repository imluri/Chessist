<p align="center"><img src="extension/icons/icon128.png" width="96" height="96" alt="Chessist"></p>
<h1 align="center">Chessist</h1>
<p align="center">Live Stockfish evaluation for Chess.com and Lichess — a desktop app + browser extension.</p>
<img width="1609" height="939" alt="chessist" src="https://github.com/user-attachments/assets/754eead5-5897-4954-81ce-8d2334497c43" />

---

## What it is

Two parts working together:

- **Chessist desktop app** (Electron + React) — runs native Stockfish, owns all settings, shows live
  evaluation, and (optionally) draws a transparent, screen-capture-invisible overlay on the board.
- **Chessist browser extension** — reads the board on chess.com / lichess.org, sends positions to the
  app, draws in-page arrows, and plays auto-moves.

Windows 10/11 and local Apple silicon macOS builds. The transparent overlay is Windows-only.

## Features

- **Native Stockfish** — one persistent engine per session; the transposition table is reused across
  moves (reset only on a new game) with a large hash and multi-threading for fast, deepening analysis.
- **Three render modes** — *Overlay* (transparent native window on the board), *In-page* (arrows drawn
  on the chess site), or *App* (the desktop window draws its own board + best-move arrows).
- **Live board + eval** in the app — score, depth, best move, kNPS, and a board rendered from the
  current position (greys out and reports "Disconnected" when no game is active).
- **Auto-move** with human-like timing, best/opponent/alternative arrows, player-color perspective,
  and win/loss balancing — all configured in the app.
- **No setup.bat, no Python** — the app downloads Stockfish on first run; the extension is a pure
  WebSocket client and the app guides loading it.

## Install

Download the Windows x64 build from [Releases](https://github.com/imluri/Chessist/releases).
Choose **Chessist Setup** for installation with **Update & restart**, or **Chessist Portable**
for a ZIP that runs without installation. Prebuilt downloads include the Bun service and overlay;
you do not need to install Node.js, Bun, or the .NET SDK to run them.

For the portable build, extract the **entire ZIP** to a persistent, writable folder and run
`Chessist.exe`. Settings, Stockfish, and the Electron profile stay in the `data` folder beside
the executable, separate from an installed copy's settings. Keep the included
`chessist-portable.json` marker and all extracted files together. Stockfish downloads on first
launch, so the first launch needs an internet connection.

Both builds guide you through loading the browser extension in **Setup**. Keep a portable app's
folder at the same path so the browser can find its extension. If you move the folder, load the
extension again from its new location. Browser extension registration is per browser/profile.
Run only one Chessist copy at a time.

### macOS and Safari (Apple silicon, local build)

Install Xcode with its command-line tools, Node.js with npm, and Homebrew. Open Xcode once to complete setup.
From the repository root run

```sh
brew install stockfish
npm ci
npm run pack:mac
open release/mac-arm64/Chessist.app
```

The build packages the Safari web extension inside Chessist. On first launch Chessist
opens its helper to register the extension and request Safari settings. Use **Setup → Safari →
Retry Safari setup** to reopen it. Safari controls activation and site permissions.
Local builds are ad hoc signed. Under Safari Settings → Advanced enable developer features,
then allow unsigned extensions in Developer settings. Repeat that permission after restarting Safari.
Enable Chessist in Extensions and grant access to the chess sites you use. Reload the board.

Use In-page or App rendering. The Windows overlay and installer updates are unavailable.
Safari lacks Chromium's debugger API, so debugger-dependent auto-moves are unsupported.
Run `npm test` for automated tests. With Chessist open and no game running,
`node scripts/mac-smoke.cjs` submits a sample position using a simulated Safari extension origin.

### Install from source

**Requirements:** [Node 20+](https://nodejs.org/) and the
[.NET SDK 8](https://dotnet.microsoft.com/download) (used to build the overlay).

1. Get the code — clone it (recommended; enables in-app auto-update):
   ```bash
   git clone https://github.com/imluri/Chessist.git
   ```
   …or download the ZIP from the repo / a release and extract it.
2. Double-click **`install.bat`**. It requests administrator rights (one UAC prompt — needed to build
   the installer), checks Node/.NET, installs dependencies and the overlay, then builds the Windows
   installer (`npm run dist`) and runs it. **Chessist installs and launches automatically.**
   - If the installer build can't run on your machine, it falls back to a portable **Chessist**
     shortcut in the project folder — launch from there and keep the folder where it is.
3. First launch downloads Stockfish — watch the **Setup** tab.
4. On the **Setup** tab, follow the **Browser extension** card: it reveals the bundled extension
   folder and walks you through `chrome://extensions` → Developer mode → **Load unpacked**. Works on
   any Chromium browser — **Chrome, Brave, or Edge**.
5. Open a game on chess.com or lichess.org. The board and evaluation appear in the app; choose your
   render mode and tweak settings via the **gear** (Settings → Game / Engine).

**Updating:** open **About → Updates**. Windows installer builds with in-app updates can download
the next stable release and restart Chessist from **Update & restart**. Older installer builds
need one manual upgrade to get this feature. Git clones can update in place from release tags
or from `main` with the beta channel. Portable and source ZIP builds link to the release page.
To update a portable build, close Chessist, back up `data`, and extract the new portable ZIP into
the same folder, replacing app files while keeping `data`. This preserves settings, Stockfish,
and the extension's path.
If your browser loaded the bundled extension folder, the extension reloads itself when a newer
version arrives in that folder. Reload older extension versions once to enable this behavior.
After an extension reload, refresh any chess tabs that were already open.

## Using the app

- **Evaluation** — the live board, score, and best-move arrow (one purple arrow by default; enable
  *Alternative arrows* for the yellow/red lines).
- **Settings** (gear, or the sidebar item) — a modal with **Game** (depth, render mode, player color,
  arrows, auto-move + timing, behavior, win/loss balance) and **Engine** (skill, ELO, threads, hash).
- **Setup** — Stockfish / Overlay / Extension status, each in its own card, plus a re-download button.

The extension popup shows whether it can reach the desktop app and whether Stockfish is ready.
If Stockfish is unavailable, open **Setup → Stockfish engine** for the error and a retry button.

## Develop

Requirements: Node 20+, .NET SDK 8 (only to build the C# overlay).

```bash
npm install
npm run build:overlay     # builds the C# overlay helper (overlay/bin/Release/net48)
npm run dev               # Vite + Electron
```

Build an installer with `npm run dist` (output in `release/`), or a Windows x64 portable ZIP with
`npm run dist:portable` (output in `release/portable/`). Build the overlay first with
`npm run build:overlay`. Both builds include a standalone Bun executable for the local WebSocket
listener. The first build may download Bun's Windows x64 baseline runtime. After `npm run dist`,
`npm run package:portable -- --publish never` reuses the built renderer, extensions, worker, and
overlay to package the portable ZIP without compiling them again. CI builds and publishes both
downloads on a `v*.*.*` tag.

The browser extension connects to the Bun service at `ws://127.0.0.1:27301`. Bun handles browser
requests and runs native Stockfish. Electron hosts the UI, saves settings, and manages the
installer and overlay. The service sends UI and overlay events over its process pipes.

## Project structure

```
Chessist/
├── electron/      # Electron main, Bun WebSocket worker, Stockfish, overlay driver, IPC
├── src/           # React renderer (sidebar, Evaluation, Settings modal, board, controls)
├── overlay/       # C# overlay helper — transparent, capture-invisible window (stdin-driven)
├── extension/     # browser extension (load unpacked)
├── scripts/       # dev helpers (build-overlay.ps1)
└── build/         # app / installer icon
```

## Credits

Created by [imluri](https://github.com/imluri/). Powered by
[Stockfish](https://stockfishchess.org/) (GPL, downloaded at first run). MIT licensed (app + extension).
