import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APP_NAME,
  AUTHOR,
  BRAND,
  CONTACT_EMAIL,
  DEFAULT_DOWNLOAD_PATH,
  DESCRIPTION,
  DOWNLOAD_MODES,
  HANDLE,
  LOCATION,
  RELEASE_LABEL,
  REPO_URL,
  SUBTITLE_LANGUAGES,
  SUPPORTED_PLATFORMS,
  VERSION,
  WEBSITE_URL,
  clearHistory,
  deleteHistoryItem,
  formatSize,
  getUserConfig,
  loadHistory,
  updateUserConfig,
} from './lib/config.js';
import { PLATFORMS } from './lib/platforms.js';
import {
  getPlaylistInfo,
  inspectUrl,
  isValidTimecode,
  validateDownloadUrl,
  validateUrlBatch,
} from './lib/validator.js';
import {
  buildYtDlpCommand,
  checkYtDlpAvailable,
  getJob,
  startDownloadJob,
} from './lib/downloader.js';
import {
  ABOUT_BANNER_ART,
  COMPACT_BANNER_ART,
  MAIN_BANNER_ART,
} from './lib/banners.js';
import { createReport, listReports } from './lib/reports.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(port) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  const serverUrl = `http://localhost:${port}`;

  // ==========================================
  // Meta, Config & Catalog Routes
  // ==========================================

  app.get('/api/health', async (_req, res) => {
    const hasYtDlp = await checkYtDlpAvailable();
    res.json({
      ok: true,
      appName: APP_NAME,
      version: VERSION,
      releaseLabel: RELEASE_LABEL,
      author: AUTHOR,
      handle: HANDLE,
      brand: BRAND,
      location: LOCATION,
      repoUrl: REPO_URL,
      websiteUrl: WEBSITE_URL,
      contactEmail: CONTACT_EMAIL,
      description: DESCRIPTION,
      serverUrl,
      port,
      downloadPath: getUserConfig().downloadPath,
      defaultDownloadPath: DEFAULT_DOWNLOAD_PATH,
      engine: hasYtDlp ? 'yt-dlp' : 'dry-run',
    });
  });

  app.get('/api/banners', (_req, res) => {
    res.json({
      main: MAIN_BANNER_ART,
      compact: COMPACT_BANNER_ART,
      about: ABOUT_BANNER_ART,
    });
  });

  app.get('/api/platforms', (_req, res) => {
    res.json({
      supportedPlatforms: SUPPORTED_PLATFORMS,
      platforms: PLATFORMS,
      subtitleLanguages: SUBTITLE_LANGUAGES,
      downloadModes: DOWNLOAD_MODES,
    });
  });

  app.get('/api/config', (_req, res) => {
    res.json(getUserConfig());
  });

  app.post('/api/config', (req, res) => {
    try {
      const updated = updateUserConfig(req.body || {});
      res.json({ ok: true, config: updated });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  });

  // ==========================================
  // Inspection, Validation & Command Preview
  // ==========================================

  app.post('/api/inspect', async (req, res) => {
    const url = String(req.body?.url || '').trim();
    const result = await inspectUrl(url);
    if (!result.valid) {
      return res.status(400).json({ ok: false, error: result.error });
    }
    return res.json({ ok: true, info: result.info });
  });

  app.post('/api/validate', (req, res) => {
    const url = String(req.body?.url || '').trim();
    const checkPlaylist = Boolean(req.body?.checkPlaylist);
    if (checkPlaylist) {
      const playlist = getPlaylistInfo(url);
      if (!playlist.valid) {
        return res.status(400).json({ ok: false, error: 'Invalid playlist URL' });
      }
      return res.json({ ok: true, info: playlist.info });
    }
    const result = validateDownloadUrl(url, false);
    if (!result.valid) {
      return res.status(400).json({ ok: false, error: result.error });
    }
    return res.json({ ok: true, info: result.info });
  });

  app.post('/api/validate/batch', (req, res) => {
    const urls = Array.isArray(req.body?.urls) ? req.body.urls : [];
    const { validUrls, invalidUrls } = validateUrlBatch(urls);
    res.json({ ok: true, validUrls, invalidUrls });
  });

  app.post('/api/command-preview', (req, res) => {
    const url = String(req.body?.url || 'https://www.youtube.com/watch?v=VIDEO_ID').trim();
    const { command, args } = buildYtDlpCommand({ ...(req.body || {}), url });
    res.json({ ok: true, command, args });
  });

  // ==========================================
  // Download Routes
  // ==========================================

  app.post('/api/download/single', async (req, res) => {
    const body = req.body || {};
    const check = validateDownloadUrl(body.url);
    if (!check.valid) {
      return res.status(400).json({ ok: false, error: check.error });
    }
    if (body.clipStart && !isValidTimecode(body.clipStart)) {
      return res.status(400).json({ ok: false, error: 'Invalid clip start timecode (use MM:SS or HH:MM:SS)' });
    }
    if (body.clipEnd && !isValidTimecode(body.clipEnd)) {
      return res.status(400).json({ ok: false, error: 'Invalid clip end timecode (use MM:SS or HH:MM:SS)' });
    }

    const result = await startDownloadJob({
      ...body,
      urls: [check.info.url],
      platform: body.platform || check.info.platform,
      mediaType: body.mediaType || 'video_audio',
      mode: 'sequential',
      isPlaylist: Boolean(body.isPlaylist || check.info.isPlaylist),
    });

    if (!result.ok) {
      return res.status(400).json(result);
    }
    return res.json({ ok: true, job: result.job });
  });

  app.post('/api/download/batch', async (req, res) => {
    const body = req.body || {};
    const { validUrls, invalidUrls } = validateUrlBatch(Array.isArray(body.urls) ? body.urls : []);
    if (validUrls.length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid public URLs to download', invalidUrls });
    }

    const result = await startDownloadJob({
      ...body,
      urls: validUrls.map((v) => v.url),
      platform: body.platform || 'Others',
      mediaType: body.mediaType || 'video_audio',
      mode: body.mode === 'parallel' ? 'parallel' : 'sequential',
    });

    if (!result.ok) {
      return res.status(400).json(result);
    }
    return res.json({ ok: true, job: result.job, skipped: invalidUrls });
  });

  app.post('/api/download/playlist', async (req, res) => {
    const body = req.body || {};
    const playlist = getPlaylistInfo(body.url);
    if (!playlist.valid) {
      return res.status(400).json({ ok: false, error: 'Invalid playlist URL' });
    }

    const result = await startDownloadJob({
      ...body,
      urls: [String(body.url).trim()],
      platform: 'YouTube',
      mediaType: body.mediaType || 'video_audio',
      mode: 'sequential',
      isPlaylist: true,
      playlistRange: body.rangeStr ? String(body.rangeStr).trim() : '',
    });

    if (!result.ok) {
      return res.status(400).json(result);
    }
    return res.json({ ok: true, playlist: playlist.info, job: result.job });
  });

  app.get('/api/download/job/:id', (req, res) => {
    const job = getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ ok: false, error: 'Job not found' });
    }
    return res.json({ ok: true, job });
  });

  // ==========================================
  // History Routes
  // ==========================================

  app.get('/api/history', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const filter = String(req.query.type || 'all').trim().toLowerCase();

    let history = loadHistory();
    if (filter !== 'all') {
      history = history.filter((item) => item.mediaType === filter);
    }
    if (q) {
      history = history.filter(
        (item) =>
          item.url.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.platform.toLowerCase().includes(q)
      );
    }

    const formatted = history.map((item) => ({
      ...item,
      formattedSize: formatSize(item.size),
    }));
    res.json({ ok: true, total: formatted.length, history: formatted });
  });

  app.delete('/api/history/:id', (req, res) => {
    const removed = deleteHistoryItem(req.params.id);
    if (!removed) return res.status(404).json({ ok: false, error: 'Entry not found' });
    return res.json({ ok: true });
  });

  app.delete('/api/history', (_req, res) => {
    clearHistory();
    res.json({ ok: true, message: 'History cleared' });
  });

  // ==========================================
  // Bug Reports, Feature Requests & Contact
  // ==========================================

  app.get('/api/reports', (_req, res) => {
    res.json({ ok: true, reports: listReports() });
  });

  app.post('/api/reports', (req, res) => {
    const result = createReport(req.body || {});
    if (!result.ok) {
      return res.status(400).json(result);
    }
    return res.status(201).json(result);
  });

  // ==========================================
  // Static Assets & SPA Fallback
  // ==========================================

  const publicDir = path.join(__dirname, 'public');
  app.use(express.static(publicDir));

  app.get('*', (_req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  app.use((err, _req, res, _next) => {
    console.error('[SunGrab Mega v4] Server error:', err);
    res.status(500).json({ ok: false, error: 'Internal server error' });
  });

  return app;
}

export function startServer(port = Number.parseInt(process.env.PORT || '3000', 10) || 3000) {
  const host = '0.0.0.0';
  const app = createApp(port);
  return new Promise((resolve) => {
    const server = app.listen(port, host, () => {
      resolve({ server, port, host, url: `http://localhost:${port}` });
    });
  });
}

// Auto-start when executed directly (e.g. `node server.js` / `npm run dev`)
const isDirect =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirect) {
  startServer().then(({ url }) => {
    console.log(`${APP_NAME} (v${VERSION}) running at ${url}`);
  });
}
