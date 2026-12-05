<div align="center">
  <img src="favicons-warmode/favicon.svg" alt="WarMode Logo" width="72" height="72" />
  <h1>WarMode Startpage</h1>
  <p><strong>A calm, distraction-free, local-first browser startpage for developers, security researchers, and deep-work sessions.</strong></p>
  <p>
    <img src="https://img.shields.io/badge/Vanilla-JS-f5a524?style=flat-square&logo=javascript&logoColor=black" alt="Vanilla JS" />
    <img src="https://img.shields.io/badge/Dependencies-Zero-3fd9e8?style=flat-square" alt="Zero Dependencies" />
    <img src="https://img.shields.io/badge/Offline--First-LocalStorage-a6e3a1?style=flat-square" alt="Offline-First" />
    <img src="https://img.shields.io/badge/Themes-17_Dark_%2B_4_Light-c0caf5?style=flat-square" alt="21 Themes" />
    <img src="https://img.shields.io/badge/License-MIT-7ee787?style=flat-square" alt="MIT License" />
  </p>
  <p>
    <a href="#-easiest-setup-guide-laptop--pc">Quick Setup</a> •
    <a href="#-screenshots">Screenshots</a> •
    <a href="#-features">Features</a> •
    <a href="#-omni-search-command-reference">Commands</a> •
    <a href="#-keyboard-shortcuts">Shortcuts</a> •
    <a href="#-privacy--offline-guarantee">Privacy</a>
  </p>
</div>

<br />

<p align="center">
  <img src="screenshots/dashboard-dark.png" alt="WarMode Startpage Dark Dashboard" width="100%" />
</p>

---

## What is WarMode?

**WarMode** turns your browser's blank new-tab or home page into a fast, private command center. Everything runs locally inside your browser—no accounts, no backend servers, no telemetry, and zero build tools required to run it.

Whether you are writing code, running security labs, studying, or organizing daily tasks, WarMode keeps your **search bar, timers, tasks, habits, bookmarks, cheat-sheets, and notes** one keystroke away.

---

## 🚀 Easiest Setup Guide (Laptop & PC)

You do **not** need Node.js, Python, Git, or any coding tools to use WarMode on Windows, macOS, or Linux. Pick the option that suits you best:

### Option 1: 1-Minute Setup (No Terminal, No Git)

1. **Download the project:**
   - Click the green **`<> Code`** button at the top of this GitHub repository and choose **Download ZIP**.
2. **Unzip to a permanent folder:**
   - Extract the ZIP file somewhere safe you won't accidentally delete (for example: `Documents/warmode-startpage` on Windows/macOS/Linux).
3. **Open it in your browser:**
   - Open the folder and **double-click `index.html`** (or right-click `index.html` → *Open With* → Chrome, Brave, Edge, Firefox, or Safari).
   - That's it — WarMode is live and ready to use!

> **Tip:** Copy the address shown in your browser's URL bar (it will start with `file:///...`) — you'll use it in the next step to make WarMode open automatically.

---

### Option 2: Make WarMode Open Automatically (Home / New Tab)

#### Set as Your Browser Home / Startup Page (Built-in, No Extension Needed)

| Browser | Steps |
| :--- | :--- |
| **Google Chrome / Brave / Edge** | Open **Settings** → **On startup** → select **Open a specific page or set of pages** → paste the `file:///.../warmode-startpage/index.html` URL. |
| **Mozilla Firefox** | Open **Settings** → **Home** → under **Homepage and new windows**, choose **Custom URLs...** and paste the `file:///.../index.html` URL. |
| **Safari (macOS)** | Open **Safari → Settings → General** → paste the `file:///.../index.html` URL into **Homepage**, and set **New windows open with** & **New tabs open with** to **Homepage**. |

#### Set as Every New Tab (`Ctrl+T` / `⌘T`)

Browsers like Chrome, Brave, Edge, and Firefox lock the default New Tab URL for security unless you use a lightweight New Tab redirect extension:

- **Chrome / Brave / Edge:** Install a **Custom New Tab URL** extension from the Chrome Web Store, open its options, paste your `file:///.../index.html` path, and enable **"Allow access to file URLs"** on the extension's details page (`chrome://extensions` or `brave://extensions`).
- **Firefox:** Install **New Tab Override** from Mozilla Add-ons and point it to your local `index.html` file (or serve locally via Option 3).
- **Safari:** Built in natively — just set **New tabs open with: Homepage** in Safari Settings.

---

### Option 3: Developer Setup (Git Clone / Local Server)

```bash
git clone https://github.com/piyush-security/warmode-startpage.git
cd warmode-startpage
```

- **Open directly from disk:** Open `index.html` in any modern browser.
- **Or serve over HTTP locally** (helpful if a browser restricts `file://` New Tab extensions):
  ```bash
  python3 -m http.server 8080
  # Then open http://localhost:8080 in your browser
  ```

---

### Option 4: Run with Docker (Self-Hosted)

WarMode includes a production-ready `Dockerfile` and `nginx.conf.template`:

```bash
docker build -t warmode-startpage .
docker run -d -p 8080:8080 --name warmode warmode-startpage
```

Then visit `http://localhost:8080`.

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Eye-Care Light Mode (Daylight)</strong><br />
      <sub>Low-glare warm parchment palettes — zero pure white</sub><br /><br />
      <img src="screenshots/dashboard-light.png" alt="WarMode Eye-Care Light Theme" />
    </td>
    <td width="50%" align="center">
      <strong>Theme Studio (21 Palettes &amp; 4 Font Presets)</strong><br />
      <sub>17 dark themes + 4 eye-care light themes with live previews</sub><br /><br />
      <img src="screenshots/theme-studio.png" alt="WarMode Theme Studio" />
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <strong>Omni-Search &amp; Built-in OffSec / Dev Cheat-Sheets</strong><br />
      <sub>Instant command execution, reverse-shell generator, JWT/hash/CIDR/chmod/JSON tools</sub><br /><br />
      <img src="screenshots/omni-cheatsheet.png" alt="WarMode Omni-Search Cheat-Sheet Overlay" width="85%" />
    </td>
  </tr>
</table>

---

## ✨ Features

### 🔍 Omni-Search Bar & Built-In Dev/OffSec Utilities
Press `/` or `⌘K` (`Ctrl+K`) anywhere to jump straight into the Omni-Search bar:
- **Live Autocomplete & Command History:** Fuzzy-searches your bookmarks, dock apps, mailboxes, cheat-sheets, and built-in commands; cycle previous commands with `↑` / `↓`.
- **Developer & Security Micro-Tools (100% Local):**
  - Base64 encode/decode (`b64`), URL encode/decode (`url`), SHA-256 & SHA-1 hashing (`hash`)
  - JWT header & payload decoder (`jwt`), JSON validator & pretty-printer (`json`)
  - Unix `chmod` octal ↔ symbolic converter (`chmod 755` / `chmod rwxr-xr-x`)
  - Subnet / CIDR calculator (`cidr`), common TCP/UDP port lookup (`port`), Epoch & Hex converter (`epoch`, `hex`)
  - UUID v4 generator (`uuid`) & cryptographic password generator (`pass 20`)
  - Reverse-shell payload generator (`rev <ip> <port>`) for Bash, Netcat, Python3, and PHP (for authorized security testing)
  - Built-in math calculator (type `2+3*4`, `2^10`, `(100-25)/3`)
- **Dynamic Template Variables (`{{var}}`):** Save targets or ports once with `set ip 10.10.14.2` and reuse `{{ip}}` inside commands, cheat-sheets, and one-click snippets.
- **14 Instant Search Bangs:** Jump directly to Google (`g`), GitHub (`gh`), YouTube (`yt`), Shodan (`sh`), ChatGPT (`ai`), Claude (`cl`), Perplexity (`px`), StackOverflow (`so`), MDN (`mdn`), NVD CVE (`cve`), LeetCode (`lc`), HackTheBox (`htb`), TryHackMe (`thm`), and DeepSeek (`ds`).

### 📜 Cheat-Sheets & Custom Instant Tools
- **6 Built-in Cheat-Sheets:** Google Dorks, SQLi, Linux/OffSec, Linux PrivEsc, Nmap, and Git.
- **GUI Tool & Cheat-Sheet Builder:** Click `+ Tool / Cheat` in Edit Mode (`⌥G` / `Alt+G`) to create your own cheat-sheets or one-click command pills, reorder them via drag-and-drop, or edit/delete existing ones.

### ⏱️ Wall-Clock Pomodoro Timer & Focus Ledger
- **Accurate in Background Tabs:** Driven by wall-clock timestamps (`Date.now()`), never drifting when your browser throttles background tabs.
- **Survives Refreshes & Syncs Across Tabs:** Automatically restores running or paused timers after a page reload and stays synchronized across multiple open tabs via `BroadcastChannel`.
- **Custom Durations & Presets:** Click the terminal clock (`⌥P` / `Alt+P`) for a quick 25m session, click **⏱ Focus** for presets, or type `pomo 50` / `break 10` in Omni-Search.
- **Focus Mission Anchor & 7-Day Telemetry:** Lock in your primary objective (`focus <goal>`) and track completed sessions & actual focus minutes on a 7-day chart inside the Scratchpad drawer.

### ✅ 3-in-1 Productivity Panel (`TODO`, `HABITS`, `SNIPS`)
- **`> TODO`:** Add tasks with priority tags (`!h` High, `!m` Medium, `!l` Low) directly in the panel or from Omni-Search (`add Fix auth bug !h`). Tasks sort automatically by priority while letting you edit inline safely.
- **`> HABITS`:** Daily-resetting habit checklist with automatic consecutive-day streak tracking (`🔥`).
- **`> SNIPS`:** One-click copyable command snippets with `{{var}}` variable expansion.

### 🎨 Theme Studio (21 Curated Palettes + 4 Font Presets)
Open Theme Studio via the bottom bar (`🎨`) or by typing `theme` in Omni-Search:
- **17 Dark Palettes:** *Agni, Sagar, Van, Akasha, Himadri, Aranya, Calm Dark, HackTheBox, Catppuccin, GitHub, VS Code, Nord, Claude, ChatGPT, Atom, Athena OS,* and *Kali Linux*.
- **4 Eye-Care Light Palettes (Zero Pure-White Glare):** *Daylight, Warm Linen, Soft Sage,* and *Arctic Mist* — crafted for comfortable daytime reading without harsh `#FFFFFF` glare.
- **4 Typography Presets:** *Modern Dev* (Space Grotesk + Inter + JetBrains Mono), *Cyber Tactical* (Chakra Petch), *Pure Terminal* (100% JetBrains Mono), and *System Offline* (native OS fonts with zero network requests).
- **Zero-Flash Pre-Paint:** Your chosen theme and font load before the first browser paint.

### 🎧 Procedural Focus Audio & 🌬️ Box Breathing
- **Focus Soundscapes (`⌥A` / `Alt+A`):** Synthesized live in your browser via the Web Audio API — **Brown Noise**, **Pink Rain**, and **40Hz Gamma** binaural beats with zero external audio files.
- **Box Breathing Pacer (`⌥B` / `Alt+B`):** Guided 4-4-4-4 visual breathing mandala with round counter and optional soft transition chime.

### 🗂️ Full GUI Customization, Mailboxes, Scratchpad & Zen Mode
- **Edit Mode (`⌥G` / `Alt+G`):** Edit your terminal prompt (`user@warmode`, `~`, `$`), hero greeting/subtitle, dock apps & colors, bookmark links, and **add, rename, or delete entire bookmark categories** or drag-and-drop links between columns.
- **Root Mailboxes (`⌥M` / `Alt+M`):** Quick dropdown for multiple Gmail accounts or custom webmail URLs.
- **Brain Dump Scratchpad (`⌥S` / `Alt+S`):** Auto-saving notes drawer with live word/character count, one-click `.MD ↓` export, and full **JSON Backup & Restore**.
- **Zen Mode (`⌥Z` / `Alt+Z`) & Smart Taskbar:** Hide panels for pure focus, and toggle the bottom shortcut bar between *Always Visible*, *Auto-Hide*, or *Hidden* via the bottom-right pin (`📌`).
- **Link & Favicon Controls:** Toggle opening links in the current tab or a new tab (`🔗`), and cycle favicon privacy modes (`Off` / `Local Letter` / `Google`) right from the top bar.

---

## ⌨️ Omni-Search Command Reference

| Command | Description |
| :--- | :--- |
| `cheat <key>` | Open a built-in (`dorks`, `sql`, `linux`, `privesc`, `nmap`, `git`) or custom cheat-sheet |
| `rev <ip> <port>` | Generate reverse-shell payloads (Bash, Netcat, Python3, PHP) |
| `b64 <text>` | Base64 encode or decode text |
| `url <text>` | URL encode or decode text |
| `hash <text>` | Compute local SHA-256 and SHA-1 hashes |
| `jwt <token>` | Decode a JWT header and payload locally |
| `json <payload>` | Validate and pretty-print JSON locally |
| `chmod <mode>` | Convert between Unix octal (`755`, `4755`) and symbolic (`rwxr-xr-x`) permissions |
| `cidr <ip/mask>` | Calculate network, broadcast, mask, and usable host range |
| `port <number>` | Look up common TCP/UDP port services |
| `epoch [ts]` / `hex <val>` | Convert Unix timestamps, decimal/hex/binary numbers, or ASCII to hex |
| `uuid` | Generate and copy a UUID v4 |
| `pass [length]` | Generate and copy a cryptographically random password (default `20`) |
| `set <var> <value>` | Set a dynamic `{{var}}` variable (also `unset <var>` and `vars`) |
| `pomo [min]` / `break [min]` | Start a custom Pomodoro or break timer |
| `focus <goal>` / `clear` | Set or clear your primary focus mission |
| `add <task> [!h\|!m\|!l]` | Add a prioritized task directly to your todo list |
| `theme [name]` | Open Theme Studio or switch directly to a theme by name |
| `ip` | Fetch your public IP address (optional; contacts `api.ipify.org`) |
| `help` / `?` | Open the interactive shortcuts & commands guide |
| `reset` | Restore default bookmarks, dock, emails, tools, and cheat-sheets |
| `<bang> <query>` | Search using bangs: `g`, `gh`, `yt`, `sh`, `ai`, `cl`, `px`, `so`, `mdn`, `cve`, `lc`, `htb`, `thm`, `ds` |

---

## 🎹 Keyboard Shortcuts

WarMode automatically displays `⌘` / `⌥` on macOS and `Ctrl+` / `Alt+` on Windows & Linux:

| macOS | Windows / Linux | Action |
| :--- | :--- | :--- |
| `⌘K` or `/` | `Ctrl+K` or `/` | Focus Omni-Search bar |
| `⌥Z` | `Alt+Z` | Toggle Zen Mode (hide/show panels) |
| `⌥P` | `Alt+P` | Start / pause 25m Pomodoro timer |
| `⌥A` | `Alt+A` | Cycle Focus Audio (Off → Brown Noise → Pink Rain → 40Hz Gamma) |
| `⌥B` | `Alt+B` | Toggle 4-4-4-4 Box Breathing Pacer |
| `⌥M` | `Alt+M` | Open Root Mailboxes menu |
| `⌥S` | `Alt+S` | Toggle Brain Dump Scratchpad & 7-Day Telemetry |
| `⌥T` | `Alt+T` | Cycle through the 17 Dark Themes |
| `⌥L` | `Alt+L` | Toggle Dark / Eye-Care Light mode |
| `⌥G` | `Alt+G` | Toggle GUI Edit Mode |
| `⌥K` | `Alt+K` | Open interactive Shortcuts & Commands modal |
| `Escape` | `Escape` | Close any open modal, overlay, or drawer |

---

## 🔒 Privacy & Offline Guarantee

- **100% Local Persistence:** All bookmarks, todos, habits, snippets, scratchpad notes, focus logs, variables, and theme preferences live solely in your browser's `localStorage` (with automatic migration from legacy `traichu_*` keys).
- **Portable Backups:** Export everything to a single versioned `.json` file from the Scratchpad drawer and restore it on another browser or laptop anytime.
- **Safe by Design:** All imported and user-edited URLs are validated (`http:` / `https:` only—blocking `javascript:` / `data:` schemes), and HTML rendering escapes user content.
- **Disclosed Optional External Requests:** WarMode is **offline-first** and never sends user data anywhere. Only three optional features contact external endpoints if you choose to use them:

| Service | Purpose | How to Keep 100% Offline |
| :--- | :--- | :--- |
| `fonts.googleapis.com` | Web fonts (Inter, JetBrains Mono, Barlow Condensed, Rajdhani) | Select **System Offline** in Theme Studio (fallback system fonts always work offline) |
| `www.google.com/s2/favicons` | Website favicons for bookmarks & dock | Defaults to **Off** (or choose **Local Letter**) — zero external requests |
| `api.ipify.org` | Public IP lookup | Only runs if you explicitly execute the `ip` command |

---

## 🛠️ Project Structure & Development

WarMode uses **vanilla ES modules** with zero npm dependencies (`node_modules` is not required). Source files in `js/modules/` are bundled into `js/bundle.js` so `index.html` works directly over `file://` without CORS restrictions.

```text
warmode-startpage/
├── index.html              # Application shell & pre-paint theme bootstrap
├── css/                    # Design tokens, 21 themes, layout, animations & components
├── js/
│   ├── bundle.js           # Pre-built bundle for direct file:// usage
│   ├── main.js             # Module entry point
│   └── modules/            # Modular source code (timer, search, theme, storage, backup, etc.)
├── favicons-warmode/       # App icons & SVG logo
├── screenshots/            # README preview screenshots
├── terminal/               # Optional Kali-inspired zsh/bash prompt & banner (see terminal/README.md)
├── tools/
│   ├── build_bundle.py     # Concatenates js/modules/* into js/bundle.js
│   └── test.mjs            # Zero-dependency Node.js test suite
├── Dockerfile              # Optional Nginx container build
├── nginx.conf.template     # Nginx configuration for container deployment
├── DESIGN.md               # Visual design system specification
└── package.json            # Convenience scripts (bundle, test, check)
```

### Running Tests & Rebuilding the Bundle

If you edit any file inside `js/modules/`, run the test suite and regenerate `js/bundle.js`:

```bash
# Run all unit & regression tests (Node.js required, zero dependencies)
npm test            # or: node tools/test.mjs

# Rebuild js/bundle.js from js/modules/* (Python 3 required)
npm run bundle      # or: python3 tools/build_bundle.py

# Run tests and rebuild together
npm run check
```

### Bonus: Matching Terminal Prompt

Want your laptop terminal to match the WarMode header prompt (`┌──(user@warmode)-[~]`)? Check out the self-contained scripts in [`terminal/`](terminal/README.md) for `zsh` and `bash`.

---

## 🤝 Contributing & License

Contributions, bug reports, and theme/feature suggestions are welcome!
1. Fork the repository and create a feature branch.
2. Keep changes in vanilla JavaScript consistent with `js/modules/`.
3. Run `npm run check` (`node tools/test.mjs && python3 tools/build_bundle.py`) before opening a Pull Request.

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for full details.
