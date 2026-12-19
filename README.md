<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:000000,50:581c87,100:a855f7&height=240&section=header&text=CodeSunGrab&fontSize=64&fontColor=ffffff&fontAlignY=38&animation=fadeIn&desc=Grab%20any%20video%20from%20your%20terminal&descSize=20&descAlignY=60" alt="CodeSunGrab banner" width="100%">

<a href="https://github.com/CodeWithRafsun/CodeSungrab">
  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=500&size=18&pause=1200&color=A855F7&center=true&vCenter=true&width=620&lines=npm+install+-g+codesungrab;Then+just+run+sungrab;Video+%7C+Audio+%7C+Playlists+%7C+Subtitles;Powered+by+yt-dlp+%2B+FFmpeg" alt="Typing animation">
</a>

<br><br>

![Version](https://img.shields.io/badge/version-3.0.0-a855f7?style=for-the-badge&labelColor=000000)
![npm](https://img.shields.io/badge/npm-codesungrab-7c3aed?style=for-the-badge&logo=npm&logoColor=white&labelColor=000000)
![Python](https://img.shields.io/badge/python-3.7%2B-a855f7?style=for-the-badge&logo=python&logoColor=white&labelColor=000000)
![yt-dlp](https://img.shields.io/badge/engine-yt--dlp-7c3aed?style=for-the-badge&labelColor=000000)
![Open Source](https://img.shields.io/badge/open%20source-yes-a855f7?style=for-the-badge&labelColor=000000)

**A fast, interactive command-line downloader for videos, audio and playlists.**
Menus. Batch mode. Resume. Subtitles. Proxy. Speed control. One command.

[Install](#install) · [Features](#features) · [How it works](#how-it-works) · [Authentication](#authentication) · [Project structure](#project-structure) · [Troubleshooting](#troubleshooting)

</div>

---

## Quick start

```bash
npm install -g codesungrab
```

Start the tool by running:

```bash
sungrab
```

That is all. The app checks your connection, opens the menu, and you are ready to download.

---

## Live preview

```text
$ npm install -g codesungrab
added 1 package in 3s

$ sungrab

  CodeSunGrab v3.0.0
  -------------------------
  [1] Single Download
  [2] Batch Download
  [3] Playlist Download
  [4] Advanced Settings
  [5] View History
  [6] Clear History
  [7] About
  [8] Account Settings
  [9] Logout
  [0] Exit

  Choose > 1
  URL > https://youtu.be/demo
  Downloading  [################....] 80%
  [OK] Saved to ~/downloads/SunGrab/
```

---

## Features

| Feature | What it does |
| --- | --- |
| Single download | Paste a link, pick a platform, destination and format |
| Batch download | One URL per line, invalid links skipped, sequential or parallel |
| Playlist ranges | Download a whole YouTube playlist or a range such as 3 to 8 |
| MP3 extraction | Best audio stream converted at 192 kbps with FFmpeg |
| Subtitles | Manual and automatic tracks in English, Bengali and Hindi |
| Resume support | Interrupted downloads continue where they stopped |
| Proxy support | HTTP and SOCKS5 proxies |
| Speed limit | `500`, `1024`, `1M`, or `0` for unlimited |
| Parallel workers | 1 to 10 concurrent downloads, default 3 |
| Download history | URL, platform, status, path or error, size and timestamp |
| Accounts | Login and signup with Appwrite and email verification |
| Rich terminal UI | Animated banner, colors and menus built with Rich |

---

## Supported platforms

YouTube · Facebook · Instagram · Twitter / X · TikTok · SoundCloud · Twitch · Vimeo · Dailymotion · Reddit · and any other site supported by yt-dlp (choose **Others** in the menu).

---

## Install

**Requirements:** Python 3.7+, FFmpeg, internet access. Git is needed only for a source install.

<details open>
<summary><b>npm (recommended)</b></summary>

```bash
npm install -g codesungrab
sungrab
```
</details>

<details>
<summary><b>pip</b></summary>

```bash
pip install codesungrab
sungrab

# upgrade
pip install --upgrade codesungrab
```

If the `sungrab` command is not found, check that your Python scripts folder is in `PATH`, or run `python -m sungrab`.
</details>

<details>
<summary><b>Termux</b></summary>

```bash
pkg update && pkg upgrade -y
pkg install git python ffmpeg nodejs -y
termux-setup-storage
npm install -g codesungrab
sungrab
```
</details>

<details>
<summary><b>Linux (Ubuntu / Debian)</b></summary>

```bash
sudo apt update
sudo apt install -y python3 python3-pip python3-venv ffmpeg git nodejs npm
npm install -g codesungrab
sungrab
```
</details>

<details>
<summary><b>Windows</b></summary>

1. Install Python and enable **Add Python to PATH**.
2. Install FFmpeg and add its `bin` folder to `PATH`.
3. Install Node.js.
4. Run:

```powershell
npm install -g codesungrab
sungrab
```

Verify with `ffmpeg -version` and `python --version`.
</details>

<details>
<summary><b>macOS</b></summary>

```bash
brew install python ffmpeg git node
npm install -g codesungrab
sungrab
```
</details>

<details>
<summary><b>From source</b></summary>

```bash
git clone https://github.com/CodeWithRafsun/CodeSungrab.git
cd CodeSungrab
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp example.env .env
python main.py
```

For a local package install use `python -m pip install .`, or `python -m pip install -e .` for development.
</details>

---

## How it works

```text
sungrab -> Node.js launcher -> Python core -> yt-dlp engine -> FFmpeg -> your files
```

| Layer | Role |
| --- | --- |
| Node.js | Installs through npm, registers the global `sungrab` command, launches the app, and acts as the JavaScript runtime yt-dlp can use for sites such as YouTube |
| Python | Runs the application: menus, URL validation, sessions, history, config and the Rich terminal UI |
| yt-dlp | Finds and downloads the media |
| FFmpeg | Merges video and audio into MP4 and converts audio to MP3 |

---

## Usage

### Single download

1. Run `sungrab` and choose **Single Download**.
2. Pick a platform and paste the full URL (starting with `https://`).
3. Choose the destination (default or custom path).
4. Choose a format and wait for it to finish.

### Download types

| Type | Result |
| --- | --- |
| Video | Best video and audio, merged to MP4 |
| Audio only | Best audio extracted as 192 kbps MP3 |
| Video with subtitles | Video with English, Bengali and Hindi subtitles embedded when available |

### Batch download

Enter one URL per line and press Enter on an empty line to finish. Choose **sequential** (one after another) or **parallel** (thread pool, default 3 workers, up to 10).

### Playlist download

Enter a playlist URL, review the detected info, then choose all videos or a range:

```text
Start: 3
End: 8
```

### Default download folder

```text
~/downloads/SunGrab/
```

---

## Advanced settings

| Setting | Values | Example |
| --- | --- | --- |
| Proxy | HTTP or SOCKS5, blank to disable | `socks5://127.0.0.1:1080` |
| Speed limit | KB/s, value ending in `M`, or `0` | `1M` |
| Parallel workers | 1 to 10 | `3` |

---

## Authentication

CodeSunGrab uses **Appwrite** for accounts and **Gmail SMTP** for email verification.

### Setup

1. **Appwrite:** create a project, copy the endpoint and project ID, create an API key with the permissions the app needs, create a database and two collections named `users` and `downloads`, and copy the database ID.
2. **Gmail:** turn on two-step verification, generate an **App Password** for Mail, and use the 16-character password (never your normal password).
3. **Environment:** copy `example.env` to `.env` and fill it in.

```env
APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
APPWRITE_PROJECT_ID=your_project_id
APPWRITE_API_KEY=your_api_key
APPWRITE_DATABASE_ID=your_database_id
APPWRITE_USERS_COLLECTION=users
APPWRITE_DOWNLOADS_COLLECTION=downloads

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_password
SMTP_FROM_NAME=CodeSunGrab Team

SESSION_TIMEOUT_DAYS=3
```

### Flow

| Stage | What happens |
| --- | --- |
| Signup | Enter your details. The app checks username and email, creates the user in Appwrite and emails a six-digit code |
| Verify email | Open **Account Settings > Verify Email**, enter the code. If it matches and has not expired, the account is verified |
| Login | Saves a local session to `~/.sungrab/session.json` |
| Session | Valid for `SESSION_TIMEOUT_DAYS` (3 by default). While valid, `sungrab` opens the main menu directly |
| Logout | Ends the session. You sign in again next time |

Change password, update profile and in-account download history are placeholders for a future update.

---

## Project structure

```text
.
├── main.py              entry point and menu workflow
├── auth.py              Appwrite authentication and SMTP verification
├── auth_ui.py           login and signup screens
├── downloader.py        yt-dlp download engine
├── menus.py             platform and option menus
├── validator.py         URL validation
├── dashboard.py         terminal progress displays
├── config.py            settings, paths and session timeout
├── utils.py             logging, history and terminal helpers
├── platforms.py         platform definitions
├── banner.py            startup banner
├── typing_animation.py  animated terminal text
├── example.env          template for .env
└── requirements.txt     Python dependencies
```

**Dependencies:** yt-dlp, rich, requests, python-dotenv, setuptools.

**Local files** (stored in your home folder):

```text
~/.sungrab/session.json
~/.sungrab/user_cache.json
~/.sungrab_history.json
~/.sungrab_config.json
~/sungrab.log
```

Clearing history only removes the record list. Your downloaded files are not deleted.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| No internet connection | Restore your connection. The app exits when none is detected |
| FFmpeg not found | Install it and make sure it is in `PATH` (`apt install ffmpeg`, `brew install ffmpeg`, `pkg install ffmpeg`) |
| Invalid URL | Paste the full URL from the address bar and remove trailing spaces |
| URL not supported | Choose **Others** and update yt-dlp: `pip install --upgrade yt-dlp` |
| Download failed | Check connection, disk space, folder permissions, FFmpeg, and whether the site needs login or cookies. See `~/sungrab.log` |
| Login or signup fails | Check Appwrite endpoint, project ID, API key, database ID, collection names and permissions |
| No verification email | Check spam, SMTP address and app password, outgoing port 587, and Gmail sign-in blocks |
| Permission denied | On Termux run `termux-setup-storage`. Elsewhere, check the destination folder permissions |

---

## Security

- Keep `.env` out of Git and never share it.
- Use a restricted Appwrite API key and rotate it if it leaks.
- Never paste real keys or passwords into issues, screenshots or chats.
- Never share your verification code.
- Use proxies only from providers you trust.
- Log files can contain URLs and errors, so protect them.
- Keep yt-dlp and Python dependencies updated.

---

## Legal notice

Download only content you own, have permission to download, or may legally download. You are responsible for following the terms of service of each platform and the laws of your country.

---

## Contributing

CodeSunGrab is open source and contributions are welcome.

1. Fork the repository.
2. Create a virtual environment and install `requirements.txt`.
3. Make your change and test downloads on your platform.
4. Open a pull request with a clear description.

---

<div align="center">

### Excellence in every line.

**A product by CodeSun Ecosystem**

© CodeSun & Mahedi Hasan Rafsun. All rights reserved.

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:a855f7,50:581c87,100:000000&height=160&section=footer" alt="CodeSun footer" width="100%">

</div>