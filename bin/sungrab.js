#!/usr/bin/env node
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { startServer } from '../server.js';
import { MAIN_BANNER_ART } from '../lib/banners.js';
import {
  APP_NAME,
  BRAND,
  CONTACT_EMAIL,
  REPO_URL,
  SUPPORTED_PLATFORMS,
  VERSION,
  WEBSITE_URL,
  clearHistory,
  formatSize,
  getUserConfig,
  loadHistory,
  updateUserConfig,
} from '../lib/config.js';
import { getJob, startDownloadJob } from '../lib/downloader.js';
import { inspectUrl, validateDownloadUrl, validateUrlBatch } from '../lib/validator.js';

// ANSI 256-color White & Purple Palette (no emojis)
const C = {
  RESET: '\x1b[0m',
  BOLD: '\x1b[1m',
  DIM: '\x1b[2m',
  WHITE: '\x1b[97m',
  LAVENDER: '\x1b[38;5;183m',
  PURPLE: '\x1b[38;5;141m',
  VIOLET: '\x1b[38;5;135m',
  DEEP_PURPLE: '\x1b[38;5;99m',
  GRAY: '\x1b[38;5;245m',
  ERR: '\x1b[38;5;203m',
};

const BANNER_PALETTE = [C.WHITE, C.LAVENDER, C.PURPLE, C.VIOLET, C.DEEP_PURPLE, C.PURPLE, C.LAVENDER];
const SPINNER = ['|', '/', '-', '\\'];
const BRAILLE = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function clear() {
  output.write('\x1b[2J\x1b[H');
}

async function typeLine(text, color = C.WHITE, delay = 14) {
  output.write(color);
  for (const ch of text) {
    output.write(ch);
    await sleep(delay);
  }
  output.write(`${C.RESET}\n`);
}

async function npmProgress(label, durationMs = 1100) {
  const width = 30;
  const start = Date.now();
  let frame = 0;
  while (true) {
    const elapsed = Date.now() - start;
    const ratio = Math.min(1, elapsed / durationMs);
    const filled = Math.round(ratio * width);
    const empty = width - filled;
    const pct = String(Math.round(ratio * 100)).padStart(3, ' ');
    const bar = `${C.PURPLE}${'#'.repeat(filled)}${C.GRAY}${'-'.repeat(empty)}${C.RESET}`;
    const spin = BRAILLE[frame % BRAILLE.length];
    const color = BANNER_PALETTE[frame % BANNER_PALETTE.length];
    output.write(`\r  ${color}${spin}${C.RESET} ${C.WHITE}${label}${C.RESET} [${bar}] ${C.LAVENDER}${pct}%${C.RESET}`);
    frame += 1;
    if (ratio >= 1) break;
    await sleep(55);
  }
  output.write(`\r  ${C.LAVENDER}OK${C.RESET} ${C.WHITE}${label}${C.RESET} ${C.GRAY}(${(durationMs / 1000).toFixed(1)}s)${C.RESET}${' '.repeat(28)}\n`);
}

async function animateBanner(serverUrl) {
  const frames = output.isTTY ? 6 : 1;
  const lines = MAIN_BANNER_ART.trimStart().split('\n');
  for (let f = 0; f < frames; f += 1) {
    clear();
    lines.forEach((line, idx) => {
      const color = BANNER_PALETTE[(f + idx) % BANNER_PALETTE.length];
      output.write(`${color}${C.BOLD}${line}${C.RESET}\n`);
    });
    output.write('\n');
    output.write(`  ${C.WHITE}${C.BOLD}${APP_NAME}${C.RESET} ${C.PURPLE}v${VERSION}${C.RESET} ${C.GRAY}|${C.RESET} ${C.LAVENDER}${BRAND} Media Suite${C.RESET}\n`);
    output.write(`  ${C.GRAY}Local Web Server:${C.RESET} ${C.WHITE}${C.BOLD}${serverUrl}${C.RESET} ${C.PURPLE}(Active in browser)${C.RESET}\n`);
    output.write(`  ${C.GRAY}${'-'.repeat(66)}${C.RESET}\n`);
    if (frames > 1) await sleep(110);
  }
}

async function monitorJob(jobId) {
  let frame = 0;
  const width = 32;
  while (true) {
    const job = getJob(jobId);
    if (!job) break;
    const filled = Math.round((job.progress / 100) * width);
    const bar = `${C.PURPLE}${'='.repeat(filled)}${C.GRAY}${'.'.repeat(width - filled)}${C.RESET}`;
    const spin = SPINNER[frame % SPINNER.length];
    const first = job.items[0];
    output.write(`\r  ${C.LAVENDER}${spin}${C.RESET} [${bar}] ${C.WHITE}${String(job.progress).padStart(3, ' ')}%${C.RESET} ${C.GRAY}${first?.speed || '--'} | ${job.stage}${C.RESET}    `);
    frame += 1;
    if (job.status === 'completed') {
      output.write(`\n  ${C.LAVENDER}Done:${C.RESET} ${C.WHITE}${job.items.length} item(s) processed.${C.RESET}\n`);
      output.write(`  ${C.GRAY}Command:${C.RESET} ${C.PURPLE}${first.commandPreview}${C.RESET}\n`);
      break;
    }
    await sleep(160);
  }
}

async function runCli() {
  const { server, url: serverUrl } = await startServer();
  const rl = readline.createInterface({ input, output });

  const shutdown = () => {
    rl.close();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);

  clear();
  await typeLine(`Initializing ${APP_NAME} (v${VERSION})...`, C.LAVENDER, 12);
  await npmProgress('Starting local web server', 650);
  await npmProgress('Loading yt-dlp command presets', 550);
  await animateBanner(serverUrl);

  while (true) {
    const cfg = getUserConfig();
    output.write(`\n  ${C.PURPLE}${C.BOLD}MAIN MENU${C.RESET} ${C.GRAY}| Server: ${serverUrl} | Path: ${cfg.downloadPath}${C.RESET}\n`);
    output.write(`  ${C.GRAY}${'-'.repeat(66)}${C.RESET}\n`);
    output.write(`  ${C.PURPLE}[1]${C.RESET} ${C.WHITE}Single Download${C.RESET}      ${C.GRAY}Video+Audio, Video, Audio, Subs, Thumbnail, Transcript${C.RESET}\n`);
    output.write(`  ${C.PURPLE}[2]${C.RESET} ${C.WHITE}Batch Download${C.RESET}       ${C.GRAY}Multiple URLs (sequential or parallel)${C.RESET}\n`);
    output.write(`  ${C.PURPLE}[3]${C.RESET} ${C.WHITE}Playlist Download${C.RESET}    ${C.GRAY}Full playlist or custom index range${C.RESET}\n`);
    output.write(`  ${C.PURPLE}[4]${C.RESET} ${C.WHITE}Inspect URL${C.RESET}          ${C.GRAY}Fetch title, author, and stream formats${C.RESET}\n`);
    output.write(`  ${C.PURPLE}[5]${C.RESET} ${C.WHITE}Settings${C.RESET}             ${C.GRAY}Proxy, speed limit, workers, SponsorBlock${C.RESET}\n`);
    output.write(`  ${C.PURPLE}[6]${C.RESET} ${C.WHITE}View History${C.RESET}         ${C.GRAY}List recent downloads${C.RESET}\n`);
    output.write(`  ${C.PURPLE}[7]${C.RESET} ${C.WHITE}Clear History${C.RESET}        ${C.GRAY}Remove history entries${C.RESET}\n`);
    output.write(`  ${C.PURPLE}[8]${C.RESET} ${C.WHITE}About & Contact${C.RESET}      ${C.GRAY}Project info, docs link, support${C.RESET}\n`);
    output.write(`  ${C.PURPLE}[0]${C.RESET} ${C.GRAY}Exit${C.RESET}\n\n`);

    const choice = (await rl.question(`  ${C.LAVENDER}>${C.RESET} ${C.WHITE}Choose:${C.RESET} `)).trim();

    if (choice === '0') {
      output.write(`\n  ${C.LAVENDER}Closing ${APP_NAME} and local server...${C.RESET}\n`);
      shutdown();
      return;
    }

    if (choice === '1') {
      const targetUrl = (await rl.question(`  ${C.PURPLE}URL:${C.RESET} `)).trim();
      const check = validateDownloadUrl(targetUrl);
      if (!check.valid) {
        output.write(`  ${C.ERR}Error:${C.RESET} ${check.error}\n`);
        continue;
      }
      output.write(`  ${C.GRAY}Modes: 1=Video+Audio  2=Video Only  3=Audio Only  4=Video+Subs  5=Thumbnail  6=Transcript  7=Metadata${C.RESET}\n`);
      const m = (await rl.question(`  ${C.PURPLE}Mode [1]:${C.RESET} `)).trim() || '1';
      const modeMap = {
        '1': 'video_audio',
        '2': 'video_only',
        '3': 'audio_only',
        '4': 'video_subs',
        '5': 'thumbnail',
        '6': 'transcript',
        '7': 'metadata',
      };
      const mediaType = modeMap[m] || 'video_audio';
      const clipStart = (await rl.question(`  ${C.PURPLE}Clip start (MM:SS, blank for full):${C.RESET} `)).trim();
      const clipEnd = clipStart ? (await rl.question(`  ${C.PURPLE}Clip end (MM:SS, blank for end):${C.RESET} `)).trim() : '';

      await npmProgress('Preparing download job', 450);
      const res = await startDownloadJob({
        urls: [check.info.url],
        platform: check.info.platform,
        mediaType,
        clipStart,
        clipEnd,
      });
      if (res.ok) await monitorJob(res.job.id);
      else output.write(`  ${C.ERR}Error:${C.RESET} ${res.error}\n`);
    } else if (choice === '2') {
      output.write(`  ${C.GRAY}Enter one URL per line. Submit empty line to start:${C.RESET}\n`);
      const urls = [];
      while (true) {
        const line = (await rl.question(`  ${C.PURPLE}+${C.RESET} `)).trim();
        if (!line) break;
        urls.push(line);
      }
      const { validUrls, invalidUrls } = validateUrlBatch(urls);
      if (invalidUrls.length) {
        output.write(`  ${C.GRAY}Skipped ${invalidUrls.length} invalid URL(s).${C.RESET}\n`);
      }
      if (!validUrls.length) {
        output.write(`  ${C.ERR}No valid URLs provided.${C.RESET}\n`);
        continue;
      }
      const modeAns = (await rl.question(`  ${C.PURPLE}Batch mode (1=sequential, 2=parallel) [2]:${C.RESET} `)).trim();
      const res = await startDownloadJob({
        urls: validUrls.map((v) => v.url),
        mode: modeAns === '1' ? 'sequential' : 'parallel',
      });
      if (res.ok) await monitorJob(res.job.id);
    } else if (choice === '3') {
      const playlistUrl = (await rl.question(`  ${C.PURPLE}Playlist URL:${C.RESET} `)).trim();
      const rangeStr = (await rl.question(`  ${C.PURPLE}Range (e.g. 1-5, blank for all):${C.RESET} `)).trim();
      const res = await startDownloadJob({ urls: [playlistUrl], isPlaylist: true, playlistRange: rangeStr });
      if (res.ok) await monitorJob(res.job.id);
      else output.write(`  ${C.ERR}Error:${C.RESET} ${res.error}\n`);
    } else if (choice === '4') {
      const targetUrl = (await rl.question(`  ${C.PURPLE}URL to inspect:${C.RESET} `)).trim();
      await npmProgress('Inspecting metadata', 500);
      const res = await inspectUrl(targetUrl);
      if (!res.valid) {
        output.write(`  ${C.ERR}Error:${C.RESET} ${res.error}\n`);
        continue;
      }
      output.write(`  ${C.WHITE}Title:${C.RESET}    ${res.info.title}\n`);
      output.write(`  ${C.WHITE}Author:${C.RESET}   ${res.info.author}\n`);
      output.write(`  ${C.WHITE}Platform:${C.RESET} ${res.info.platform}\n`);
      res.info.formats.slice(0, 6).forEach((fmt) => {
        output.write(`  ${C.PURPLE}-${C.RESET} ${fmt.resolution.padEnd(22)} ${C.GRAY}${fmt.ext} | ${fmt.vcodec} | ${fmt.bitrate}${C.RESET}\n`);
      });
    } else if (choice === '5') {
      const proxy = (await rl.question(`  ${C.PURPLE}Proxy (blank to clear):${C.RESET} `)).trim();
      const speedLimit = (await rl.question(`  ${C.PURPLE}Speed limit (e.g. 500, 1M, 0=unlimited):${C.RESET} `)).trim();
      const workers = (await rl.question(`  ${C.PURPLE}Max workers (1-10) [${cfg.maxWorkers}]:${C.RESET} `)).trim();
      try {
        updateUserConfig({
          proxy: proxy || null,
          speedLimit: speedLimit || '0',
          ...(workers ? { maxWorkers: workers } : {}),
        });
        output.write(`  ${C.LAVENDER}Settings updated.${C.RESET}\n`);
      } catch (err) {
        output.write(`  ${C.ERR}Error:${C.RESET} ${err.message}\n`);
      }
    } else if (choice === '6') {
      const items = loadHistory();
      if (!items.length) {
        output.write(`  ${C.GRAY}No downloads recorded yet.${C.RESET}\n`);
      } else {
        items.slice(-15).reverse().forEach((item, idx) => {
          output.write(`  ${C.PURPLE}[${idx + 1}]${C.RESET} ${C.WHITE}${item.platform}${C.RESET} | ${item.mediaType} | ${formatSize(item.size)} | ${C.GRAY}${item.filepath}${C.RESET}\n`);
        });
      }
    } else if (choice === '7') {
      clearHistory();
      output.write(`  ${C.LAVENDER}History cleared.${C.RESET}\n`);
    } else if (choice === '8') {
      output.write(`\n  ${C.WHITE}${C.BOLD}${APP_NAME} (v${VERSION})${C.RESET}\n`);
      output.write(`  ${C.GRAY}Developer:${C.RESET} Mahedi Hasan Rafsun (${BRAND})\n`);
      output.write(`  ${C.GRAY}Web UI:${C.RESET}    ${serverUrl}\n`);
      output.write(`  ${C.GRAY}Repo:${C.RESET}      ${REPO_URL}\n`);
      output.write(`  ${C.GRAY}Website:${C.RESET}   ${WEBSITE_URL}\n`);
      output.write(`  ${C.GRAY}Email:${C.RESET}     ${CONTACT_EMAIL}\n`);
      output.write(`  ${C.GRAY}Platforms:${C.RESET} ${SUPPORTED_PLATFORMS.join(', ')}\n`);
    } else {
      output.write(`  ${C.ERR}Invalid option.${C.RESET}\n`);
    }
  }
}

runCli().catch((err) => {
  console.error(`${C.ERR}Fatal error:${C.RESET} ${err.message}`);
  process.exit(1);
});
