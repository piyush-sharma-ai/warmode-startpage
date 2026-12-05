<div align="center">
  <h1>WarMode Startpage</h1>
  <p>A distraction-free, local-first browser productivity dashboard for developers and security researchers.</p>
  <p>
    <a href="https://img.shields.io/badge/Language-Vanilla_JS-f5a524?logo=javascript&logoColor=black"><img src="https://img.shields.io/badge/Language-Vanilla_JS-f5a524?logo=javascript&logoColor=black" alt="Vanilla JS" /></a>
    <a href="https://img.shields.io/badge/License-MIT-a6e3a1"><img src="https://img.shields.io/badge/License-MIT-a6e3a1" alt="MIT License" /></a>
    <a href="https://img.shields.io/badge/Offline-first-3fd9e8"><img src="https://img.shields.io/badge/Offline--first-3fd9e8" alt="Offline-first" /></a>
  </p>
</div>

---

## Overview

WarMode is a browser startpage / new-tab productivity dashboard. It is designed for people who spend their day in a terminal, browser, or editor and want a single, calm place to manage tasks, habits, bookmarks, notes, and focus tooling without accounts, tracking, or a backend.

Everything runs in the browser. User data is stored in the browser's `localStorage`; nothing is sent to a remote server by default. A small number of optional features (web fonts, favicon lookups, the "My IP" command) contact external services and are disclosed in the Privacy section.

## Features (implemented)

**Focus & timer**
- Persistent Pomodoro / focus timer with wall-clock timing (accurate even when the tab is backgrounded)
- Pause, resume, reset, and custom durations
- Completion notification (permission requested once, only when a session finishes)
- Focus-minute ledger: completed sessions, actual focus minutes, daily and overall totals
- Timer survives page refreshes and tab closes (state is persisted and restored)

**Task & habit management**
- Todo list with priority tags (`!h`, `!m`, `!l`) and automatic priority sorting
- Daily-resetting habits with a streak engine based on consecutive completion days
- Snippets: one-click copy for frequently used commands and payloads

**Bookmarks & dock**
- Editable bookmark sections with named links
- Editable, reorderable dock of frequently used sites
- Gmail / email account quick-access menu

**Omni-search & commands** (`⌘K`, then type)
- Built-in calculator, base64 encode/decode, URL encode/decode, SHA-256/SHA-1 hashing, JWT decoding, UUID generation, password generation, epoch/hex conversion, and CIDR subnet calculation
- Reverse-shell payload generator (Bash, Netcat, Python3, PHP) for authorised security testing
- Search bangs for Google, GitHub, YouTube, Shodan, ChatGPT, Claude, Perplexity, StackOverflow, MDN, NVD CVE, LeetCode, HackTheBox, TryHackMe, and DeepSeek
- `ip` command to fetch your public IP (contacts api.ipify.org; optional)
- `add` and `focus` commands to create tasks and set a focus goal from the search bar

**Cheat-sheets & custom tools**
- Built-in cheat-sheets: Google Dorks, SQLi, Linux/OffSec, PrivEsc, Nmap, Git
- Custom cheat-sheet and command-pill builder (add, edit, delete tools from the UI)

**Audio & breathing**
- Procedural focus audio via the Web Audio API: Brown Noise, Pink Rain, 40Hz Gamma binaural beats (no external audio files)
- Box breathing pacer (4-4-4-4)

**Appearance & customization**
- 17 dark themes plus 4 low-glare eye-care light palettes (Warm Paper Daylight, Warm Linen, Soft Sage, Arctic Mist — zero pure white)
- Visual **Theme Studio** (`🎨` pill or `theme` command) with live swatch previews, plus instant dark/light toggle (`⌥L` / `Alt+L`) and dark-theme cycling (`⌥T` / `Alt+T`)
- Edit mode (`⌥G` / `Alt+G`) for drag-and-drop reordering, adding/deleting bookmark categories, and inline editing of dock items, bookmarks, and tools
- Zen mode to hide panels for distraction-free focus

**Notes & data**
- Scratchpad drawer with live word/character count, Markdown export, and a 7-day Pomodoro telemetry chart
- JSON backup and restore of all user data
- Keyboard shortcuts and an interactive shortcuts reference (`⌥K`)

## Project status

| Category | Status |
|----------|--------|
| Core dashboard, persistent timer, focus ledger, tasks, habits, snippets | Implemented |
| Bookmarks, dock, Gmail menu, cheat-sheets, scratchpad | Implemented |
| Omni-search command registry & autocomplete, dynamic `{{var}}` variables | Implemented |
| Focus audio (truthful state), breathing, 17 dark themes + Daylight | Implemented |
| Versioned backup / restore, URL sanitization, fault-tolerant init | Implemented |
| Favicon privacy modes (Off / Local Letter / Google) & link-opening modes | Implemented |
| Internal task list scrolling, bottom taskbar auto-hide & manual toggle | Implemented |
| Header date & clock display, accessibility focus traps & semantic buttons | Implemented |
| Legacy `traichu_*` to `warmode_*` automatic `localStorage` migration | Implemented |
| Missions / Modes presets system | Planned |
| Standalone Chrome extension (Manifest V3) | Planned |
| Encrypted snippet vault (Web Crypto) | Planned |
| Dynamic bookmark section add/delete | Planned |
| Per-habit streaks and weekly review | Planned |
| Sankalp tracker & Devanagari webfont subset | Planned |

Planned items are drawn from the project roadmap and are not yet implemented. They are listed here for transparency only.

## Omni-search command reference

| Command | Description |
|---------|-------------|
| `cheat <key>` | Show a built-in or custom cheat-sheet (dorks, sql, linux, privesc, nmap, git) |
| `rev <ip> <port>` | Generate reverse-shell payloads |
| `b64 <text>` | Base64 encode/decode |
| `url <text>` | URL encode/decode |
| `hash <text>` | SHA-256 / SHA-1 hash |
| `jwt <token>` | Decode a JWT token |
| `uuid` | Generate a UUID |
| `pass <len>` | Generate a secure password |
| `epoch` / `hex` | Epoch and hex conversion utilities |
| `cidr <ip/mask>` | Subnet / CIDR calculation |
| `chmod <mode>` | Convert between Unix octal (`755`) and symbolic (`rwxr-xr-x`) permissions |
| `json <payload>` | Validate and pretty-print JSON locally |
| `theme [name]` | Open Theme Studio or switch theme by name |
| `pomo <minutes>` | Start a custom Pomodoro session |
| `ip` | Fetch public IP (contacts api.ipify.org) |
| `focus <goal>` | Set the current focus goal |
| `add <task> !h` | Add a todo with priority |
| `help` / `?` | Open the shortcuts and commands reference |
| `reset` | Restore default sites, emails, dock, and tools |
| `<bang> <query>` | Search bang: g, gh, yt, sh, ai, cl, px, so, mdn, cve, lc, htb, thm, ds |

Numeric input is evaluated as a calculator expression (e.g. `2+3*4`).

## Keyboard shortcuts

Shortcuts automatically display `⌥` / `⌘` on macOS and `Alt+` / `Ctrl+` on Windows & Linux:

| macOS | Windows / Linux | Action |
|-------|-----------------|--------|
| `⌘K` | `Ctrl+K` | Focus the search bar |
| `/` | `/` | Focus the search bar (when not typing in an input) |
| `⌥Z` | `Alt+Z` | Toggle Zen mode |
| `⌥P` | `Alt+P` | Start / stop Pomodoro timer |
| `⌥A` | `Alt+A` | Cycle focus audio |
| `⌥B` | `Alt+B` | Toggle box breathing |
| `⌥M` | `Alt+M` | Open Gmail / mailboxes menu |
| `⌥S` | `Alt+S` | Toggle scratchpad |
| `⌥T` | `Alt+T` | Cycle theme |
| `⌥L` | `Alt+L` | Toggle dark / light mode |
| `⌥G` | `Alt+G` | Toggle edit mode |
| `⌥K` | `Alt+K` | Open shortcuts & commands reference |
| `Escape` | `Escape` | Close open modals and overlays |

`⌥` / `Alt+` and `/` shortcuts are suppressed while you are typing inside an input, textarea, or editable text field (except `⌘K` / `Ctrl+K` and `Escape`, which always work; `⌥` / `Alt+` shortcuts also work from an empty search bar on startup).

## Technology stack

- **Language:** JavaScript (ES modules, vanilla — no frameworks or build dependencies)
- **Styling:** Hand-written CSS with custom design tokens, themes, and component styles
- **Browser APIs used:** `localStorage`, `BroadcastChannel` (cross-tab timer sync), `Notification` API, `Web Audio API`, `FileReader`, `Blob`, `fetch` (optional `ip` command only)
- **Build tool:** Python 3 script (`tools/build_bundle.py`) that concatenates `js/modules/*.js` into `js/bundle.js`
- **Testing:** Zero-dependency Node.js test runner (`tools/test.mjs`)
- **Package metadata:** `package.json` (scripts: `bundle`, `test`, `check`)

There are no npm dependencies and no `node_modules`. The project runs by opening `index.html` directly in a modern browser.

## Project structure

```
.
├── css/                # Stylesheets: reset, tokens, themes, layout, components, effects, animations, fonts
├── js/
│   ├── bundle.js       # Generated bundle (rebuild with tools/build_bundle.py)
│   ├── main.js         # Entry point: initialises all modules, fault-tolerant
│   └── modules/        # Source ES modules: timer, audio, widget, search, storage, backup, theme, hero, etc.
├── tools/
│   ├── build_bundle.py # Bundle generator
│   └── test.mjs        # Zero-dependency test runner
├── index.html          # Application shell
├── manifest.json       # Browser theme manifest
├── DESIGN.md           # Design system reference
├── package.json        # Scripts and metadata
├── LICENSE             # MIT
└── README.md
```

Source modules are the authoritative code. `js/bundle.js` is generated from them; whenever a source module changes, regenerate the bundle with `npm run bundle` (or `python3 tools/build_bundle.py`) and keep it in sync.

## Installation

No installation or build step is required. The committed `js/bundle.js` lets you run the startpage directly from disk.

```bash
git clone https://github.com/piyush-security/warmode-startpage.git
cd warmode-startpage
```

Open `index.html` in your browser (Brave, Chrome, Safari, Firefox, or Edge). To use it as your automatic new-tab page, install a "Custom New Tab URL" extension and point it at the absolute `file://` path to `index.html`.

## Build & tests

Regenerate the bundle after editing source modules:

```bash
npm run bundle
# or: python3 tools/build_bundle.py
```

Run the test suite:

```bash
npm test
# or: node tools/test.mjs
```

Run both (test then build):

```bash
npm run check
```

## Privacy & data storage

- All user data (bookmarks, todos, habits, snippets, scratchpad, timer state, theme, audio preference, focus goal) is stored in your browser's `localStorage`. It never leaves your device unless you export it yourself.
- JSON backup/restore is available from the Scratchpad drawer so you can export or move your data.
- WarMode is **offline-first**, not 100% offline. Once loaded, most features work without a network connection.

### External services (optional and disclosed)

| Service | Purpose | Avoidable? |
|---------|---------|------------|
| fonts.googleapis.com | Inter, JetBrains Mono, Space Grotesk & Chakra Petch fonts (via `css/main.css`) | Yes — select **System Offline** in Theme Studio or use offline fallback fonts |
| www.google.com/s2/favicons | Site favicon images for bookmarks and dock (only when Favicon Mode is set to **Google**) | Yes — defaults to **Off** (or choose **Local Letter**); zero external requests in both modes |
| api.ipify.org | Public IP lookup, only when you run the `ip` command | Yes — simply do not run `ip` |

No user data is sent to any external service. No logins, no accounts, no remote analytics.

## Screenshots

Screenshots are not yet included in this repository. Add them to a `screenshots/` directory and reference them here to show the dashboard, timer, and settings UI.

## Contributing

Contributions are welcome. Fork the repository, create a feature branch, and open a pull request. Please keep changes consistent with the existing vanilla-JavaScript module structure and run `npm run check` (tests + build) before submitting.

Bug reports and feature requests should be opened as GitHub issues.

## License

Distributed under the MIT License. See `LICENSE` for details.
