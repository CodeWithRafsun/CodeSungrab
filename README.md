# ☀️ CodeSungrab v3.0.0

**A modern command-line media downloader with authentication system**
Built for Termux, Linux, Windows & Mac

![Python](https://img.shields.io/badge/Python-3.7+-3776AB?style=flat&logo=python&logoColor=white)
![Termux](https://img.shields.io/badge/Termux-Compatible-000000?style=flat&logo=termux&logoColor=white)
![PyPI](https://img.shields.io/badge/PyPI-codesungrab-3776AB?style=flat&logo=pypi&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![Version](https://img.shields.io/badge/Version-3.0.0-blue.svg)
![GitHub stars](https://img.shields.io/github/stars/CodeWithRafsun/CodeSungrab?style=social)

![CodeSungrab Banner](public/codesun.png)

---

## 📌 About

CodeSungrab is a powerful, Python-based command-line media downloader that supports over 11 platforms. Now with a complete authentication system using Appwrite backend, email verification, and user session management. Developed under the CodeSun brand by Mahedi Hasan Rafsun.

### Why CodeSungrab?

- **Simple** - User-friendly interface with clear menus
- **Fast** - Parallel downloads with multi-threading
- **Smart** - Auto-detects platforms and content types
- **Secure** - Email-based authentication with OTP verification
- **Beautiful** - Clean terminal UI with banner animations
- **Powerful** - Supports 11+ platforms with advanced features
- **Free** - Open-source under MIT License

---

## ✨ Features

### Core Features
- ✓ Multi-Platform Download (11+ platforms)
- ✓ User Authentication System (Signup/Login/OTP)
- ✓ Email Verification via SMTP
- ✓ Video & Audio (Best quality / MP3)
- ✓ Playlist Download (YouTube with range selection)
- ✓ Batch Download (Sequential & Parallel)
- ✓ Parallel Downloads (Up to 10 simultaneous)
- ✓ Subtitles Support (Embedded captions)
- ✓ Download Resume (Auto-resume interrupted)
- ✓ Custom Path (Choose download location)
- ✓ URL Validation (Smart verification)
- ✓ Rich Dashboard (Beautiful terminal UI)

### Advanced Features
- ✓ Proxy Support (HTTP/SOCKS5)
- ✓ Speed Limit (KB/s or MB/s)
- ✓ Cookie Support (Authenticated content)
- ✓ Download History (Track all downloads)
- ✓ Custom Filename (Configurable templates)
- ✓ Auto-Retry (Automatic on failure)
- ✓ Session Management (Persistent login)
- ✓ Typing Animation (Smooth terminal effects)
- ✓ Error Handling (Comprehensive management)
- ✓ Logging (File-based debugging)

---

## 📱 Supported Platforms

| Platform | Support | Platform | Support |
|----------|---------|----------|---------|
| YouTube | ✅ Full | Facebook | ✅ Full |
| Instagram | ✅ Full | Twitter / X | ✅ Full |
| TikTok | ✅ Full | SoundCloud | ✅ Full |
| Twitch | ✅ Full | Vimeo | ✅ Full |
| Dailymotion | ✅ Full | Reddit | ✅ Full |
| Others | ✅ Auto | | |

> **Note:** Any platform supported by yt-dlp is automatically supported!

---

## 🔐 Authentication System (New in v3.0.0)

### Features
- Email-based signup and login
- OTP verification for account security
- Session persistence (3-day timeout)
- Secure password handling
- Profile dashboard with download stats

### User Flow
1. Launch `sungrab` → Auth Screen appears
2. Choose **Login** or **Signup**
3. Enter email → Receive OTP
4. Verify OTP → Access granted
5. Session saved for 3 days

---

## 📁 Project Structure

```text
CodeSungrab/
├── main.py              # Entry point
├── auth.py              # Authentication logic
├── auth_ui.py           # Auth terminal UI
├── banner.py            # Animated banner
├── config.py            # Environment config loader
├── dashboard.py         # Main dashboard
├── downloader.py        # Download engine
├── menus.py             # Menu system
├── platforms.py         # Platform definitions
├── typing_animation.py  # Terminal animations
├── utils.py             # Utility functions
├── validator.py         # URL and data validation
├── data/
│   ├── session.json     # User session data
│   └── user_cache.json  # Cached user info
├── public/
│   ├── codesun.png      # Logo
│   └── ascii-text-art (1).png
├── .env                 # Environment variables (ignored by git)
├── example.env          # Environment template
├── .gitignore           # Git ignore rules
├── requirements.txt     # Python dependencies
├── setup.py             # Package setup
├── install.sh           # Installation script
├── CHANGELOG.md         # Version history
├── LICENSE              # MIT License
└── README.md            # This file
```

---

## 🚀 Installation

### Prerequisites
- Python 3.7 or higher
- FFmpeg (for audio/video processing)
- Git (optional, for source installation)

### Option 1: PyPI (Recommended)

```bash
# Install
pip install codesungrab

# Run
sungrab

# Update
pip install --upgrade codesungrab
```

### Option 2: From Source

```bash
# Clone and install
git clone https://github.com/CodeWithRafsun/CodeSungrab.git
cd CodeSungrab
chmod +x install.sh
./install.sh

# Run
sungrab
```

---

## ⚙️ Environment Setup

### Step 1: Create `.env` file

```bash
cp example.env .env
```

### Step 2: Appwrite Setup

1. Go to Appwrite Console
2. Create a new project or use existing one
3. Copy Project ID from **Settings → General**
4. Create API Key from **Overview → API Keys** (save the secret key!)
5. Create a Database and copy its ID from the URL
6. Create two collections: `users` and `downloads`

### Step 3: Gmail SMTP Setup

1. Go to Google Account Security
2. Enable 2-Step Verification
3. Go to App passwords
4. Select **Mail → Other → Name: CodeSungrab**
5. Copy the 16-character app password

### Step 4: Fill `.env` file

```env
APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
APPWRITE_PROJECT_ID=your_project_id_here
APPWRITE_API_KEY=your_api_key_here
APPWRITE_DATABASE_ID=your_database_id_here
APPWRITE_USERS_COLLECTION=users
APPWRITE_DOWNLOADS_COLLECTION=downloads

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_app_password_here
SMTP_FROM_NAME=CodeSunGrab Team

SESSION_TIMEOUT_DAYS=3
```

### Step 5: Verify Installation

```bash
python main.py

# or

sungrab
```

---

## 📥 Platform-Specific Installation

### Termux (Android)

```bash
pkg update && pkg upgrade -y
pkg install git python ffmpeg -y
pip install codesungrab
sungrab
```

### Linux (Ubuntu/Debian)

```bash
sudo apt-get update
sudo apt-get install python3 python3-pip ffmpeg git -y
pip3 install codesungrab
sungrab
```

### Windows

```bash
# Install Python from python.org (check "Add to PATH")
# Install FFmpeg from ffmpeg.org (add to System PATH)

pip install codesungrab
sungrab
```

### macOS

```bash
brew install python3 ffmpeg git
pip3 install codesungrab
sungrab
```

---

# 💻 Usage Guide

## Getting Started

```text
$ sungrab

Step 1: Auth Screen
━━━ CODESUNGRAB AUTH ━━━
  [1] Login
  [2] Signup
  [0] Exit

Step 2: Enter Email & OTP
Step 3: Access Main Dashboard
Step 4: Choose Download Options
```

## Main Dashboard

```text
  [1] Single Download
  [2] Batch Download
  [3] Playlist Download
  [4] Advanced Settings
  [5] Download History
  [6] Profile
  [7] About
  [0] Logout
```

## Download Types

- Video — Best quality MP4
- Audio Only — MP3 extraction
- Video + Subtitles — With embedded captions

---

# 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| "No internet connection" | Check connection, verify URL accessibility |
| "Invalid URL format" | Ensure complete URL, remove typos |
| "URL not supported" | Check platform support, try "Others" option |
| "Download failed" | Check disk space, permissions, retry |
| "FFmpeg not found" | Install FFmpeg via package manager |
| "OTP not received" | Check spam folder, verify email address |
| "Authentication failed" | Check Appwrite credentials in `.env` |

---

# 👨‍💻 Developer

**Mahedi Hasan Rafsun**

- Country: Bangladesh 🇧🇩
- Brand: CodeSun
- GitHub: @CodeWithRafsun
- Twitter/X: @codewithrafsun
- YouTube: @codewithrafsun

---

# 🌐 Links

- Website: codewithrafsun.vercel.app
- GitHub: CodeWithRafsun/CodeSungrab
- PyPI: codesungrab
- Issues: Report Bug

---

# 📄 License

MIT License - Copyright (c) 2026 CodeSun (Mahedi Hasan Rafsun)

See `LICENSE` for full details.

---

# 🙏 Support

- ⭐ Star the repository
- 🔄 Share with your network
- 🐛 Report issues
- 💡 Suggest features
- 🚀 Contribute code

---

Made with ❤️ in Bangladesh 🇧🇩

© 2026 CodeSun. All Rights Reserved.
