(() => {
  const ICONS = {
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    arrowUpRight: '<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>',
  };

  const NAV_ITEMS = [
    { id: 'downloader', label: 'Downloader', icon: 'download' },
    { id: 'batch', label: 'Batch Queue', icon: 'layers' },
    { id: 'playlist', label: 'Playlists', icon: 'list' },
    { id: 'inspector', label: 'Inspector', icon: 'search' },
    { id: 'cli', label: 'CLI Console', icon: 'terminal' },
    { id: 'history', label: 'History', icon: 'clock' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
    { id: 'about', label: 'About', icon: 'info' },
    { id: 'docs', label: 'Documentation', icon: 'book' },
    { id: 'report', label: 'Report & Contact', icon: 'flag' },
  ];

  const BANNER_COLORS = ['#ffffff', '#e9d5ff', '#d8b4fe', '#c084fc', '#a855f7', '#9333ea', '#c084fc', '#e9d5ff'];
  const BRAILLE = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

  const state = {
    view: 'downloader',
    meta: null,
    banners: null,
    platforms: [],
    subtitleLanguages: [],
    downloadModes: [],
    config: null,
    activeMode: 'video_audio',
    activePoll: null,
    cliBannerTimer: null,
    navFilter: '',
  };

  const viewRoot = document.getElementById('viewRoot');
  const sidebarNav = document.getElementById('sidebarNav');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const topbarCrumb = document.getElementById('topbarCrumb');

  function svgIcon(name, size = 16) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', String(size));
    s.setAttribute('height', String(size));
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.8');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.innerHTML = ICONS[name] || '';
    return s;
  }

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'onClick') node.addEventListener('click', v);
      else if (k === 'onSubmit') node.addEventListener('submit', v);
      else if (k === 'onChange') node.addEventListener('change', v);
      else if (k === 'onInput') node.addEventListener('input', v);
      else if (k === 'checked') node.checked = Boolean(v);
      else if (k === 'value') node.value = String(v);
      else node.setAttribute(k, String(v));
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(
        typeof child === 'string' || typeof child === 'number'
          ? document.createTextNode(String(child))
          : child
      );
    }
    return node;
  }

  async function api(url, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  function stopTimers() {
    if (state.activePoll) {
      clearInterval(state.activePoll);
      state.activePoll = null;
    }
    if (state.cliBannerTimer) {
      clearInterval(state.cliBannerTimer);
      state.cliBannerTimer = null;
    }
  }

  function copyText(text, btn) {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = prev; }, 1200);
      }
    }).catch(() => {});
  }

  function downloadBlob(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function closeDrawer() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
  }

  function renderSidebar() {
    sidebarNav.innerHTML = '';
    const q = state.navFilter.trim().toLowerCase();
    NAV_ITEMS.filter((item) => !q || item.label.toLowerCase().includes(q)).forEach((item) => {
      const btn = el('button', {
        type: 'button',
        class: `nav-item${state.view === item.id ? ' active' : ''}`,
        onClick: () => navigate(item.id),
      }, svgIcon(item.icon, 16), el('span', {}, item.label));
      sidebarNav.appendChild(btn);
    });
  }

  function setCrumb(label) {
    topbarCrumb.innerHTML = '';
    topbarCrumb.appendChild(document.createTextNode('SunGrab Mega / '));
    topbarCrumb.appendChild(el('strong', {}, label));
  }

  function navigate(viewId) {
    stopTimers();
    state.view = viewId;
    window.location.hash = viewId;
    renderSidebar();
    closeDrawer();
    const match = NAV_ITEMS.find((i) => i.id === viewId);
    setCrumb(match ? match.label : 'Downloader');
    viewRoot.innerHTML = '';
    window.scrollTo({ top: 0 });

    switch (viewId) {
      case 'downloader': renderDownloader(); break;
      case 'batch': renderBatch(); break;
      case 'playlist': renderPlaylist(); break;
      case 'inspector': renderInspector(); break;
      case 'cli': renderCliConsole(); break;
      case 'history': renderHistory(); break;
      case 'settings': renderSettings(); break;
      case 'about': renderAbout(); break;
      case 'docs': renderDocs(); break;
      case 'report': renderReport(); break;
      default: renderDownloader(); break;
    }
  }

  function commandBox(cmdText) {
    const code = el('div', { class: 'cmd-code' }, cmdText);
    const copyBtn = el('button', {
      type: 'button',
      class: 'btn btn-outline btn-sm btn-rect',
      onClick: () => copyText(code.textContent, copyBtn),
    }, 'Copy');
    const wrap = el('div', { class: 'cmd-block' }, code, copyBtn);
    return { wrap, code };
  }

  function renderJobPanel(job, mount) {
    mount.innerHTML = '';
    const stageEl = el('span', { class: 'c-purple' }, job.stage || 'Running');
    const notice = el('div', { class: 'alert purple', style: 'margin-bottom:14px;' },
      el('div', { style: 'color:#fafafa;font-weight:600;margin-bottom:2px;' },
        job.engine === 'yt-dlp' ? 'Native yt-dlp engine active' : 'Dry-run simulation mode'
      ),
      el('div', {}, job.engineNotice)
    );

    const rows = job.items.map((item) => {
      const fill = el('div', { class: 'progress-fill' });
      const stats = el('span', { class: 'tabular', style: 'color:#a1a1aa;font-family:var(--font-mono);font-size:12px;' }, '0% · queued');
      const extraActions = el('div', { style: 'margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;' });
      const { wrap: cmdWrap } = commandBox(item.commandPreview);
      const card = el('div', { class: 'progress-card' },
        el('div', { class: 'progress-head' },
          el('strong', { style: 'color:#fafafa;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' }, `${item.platform} · ${item.title}`),
          stats
        ),
        el('div', { class: 'progress-track' }, fill),
        el('div', { style: 'margin-top:10px;' }, cmdWrap),
        extraActions
      );
      return { card, fill, stats, extraActions };
    });

    const box = el('div', { class: 'surface', style: 'margin-top:20px;' },
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:12px;flex-wrap:wrap;' },
        el('strong', { style: 'font-family:var(--font-display);font-size:16px;' }, `Download Queue (${job.items.length})`),
        stageEl
      ),
      notice,
      rows.map((r) => r.card)
    );

    mount.appendChild(box);

    state.activePoll = setInterval(async () => {
      const resp = await api(`/api/download/job/${job.id}`);
      if (!resp.ok) {
        clearInterval(state.activePoll);
        state.activePoll = null;
        return;
      }
      const cur = resp.data.job;
      stageEl.textContent = cur.stage || cur.status;
      cur.items.forEach((it, idx) => {
        const r = rows[idx];
        if (!r) return;
        r.fill.style.transform = `scaleX(${Math.max(0, Math.min(100, it.progress)) / 100})`;
        if (it.status === 'completed') r.fill.classList.add('done');
        r.stats.textContent = `${it.progress}% · ${it.status}${it.speed && it.speed !== '--' ? ` · ${it.speed}` : ''}`;
        if (it.status === 'completed' && it.artifactContent && !r.extraActions.dataset.ready) {
          r.extraActions.dataset.ready = '1';
          r.extraActions.appendChild(
            el('button', {
              type: 'button',
              class: 'btn btn-purple btn-sm btn-rect',
              onClick: () => downloadBlob(it.artifactFilename || 'output.txt', it.artifactContent),
            }, `Save ${it.artifactFilename || 'File'}`)
          );
        }
      });

      if (cur.status === 'completed') {
        clearInterval(state.activePoll);
        state.activePoll = null;
        stageEl.textContent = 'Completed';
      }
    }, 200);
  }

  // ==========================================
  // VIEW: Downloader (Hero + Full Single Workbench)
  // ==========================================

  function renderDownloader() {
    const serverUrl = state.meta?.serverUrl || window.location.origin;

    // Hero Section matching attached CodeSun screenshots
    viewRoot.appendChild(el('div', { class: 'kicker' },
      el('span', { class: 'kicker-rule' }),
      'SUNGRAB MEGA · v4.0.0 · OPEN MEDIA SUITE'
    ));
    viewRoot.appendChild(el('h1', { class: 'hero-title' },
      'Media extraction built for ',
      el('em', {}, 'total control.')
    ));
    viewRoot.appendChild(el('p', { class: 'lead' },
      'Grab video, audio, subtitles, high-resolution thumbnails, transcripts, and trimmed clips from YouTube, TikTok, Instagram, SoundCloud, and every yt-dlp supported site. No account required.'
    ));
    viewRoot.appendChild(el('div', { class: 'cta-row' },
      el('button', {
        type: 'button',
        class: 'btn btn-primary',
        onClick: () => document.getElementById('dlUrlInput')?.focus(),
      }, 'Start Downloading', svgIcon('arrowRight', 15)),
      el('button', {
        type: 'button',
        class: 'btn btn-outline',
        onClick: () => navigate('cli'),
      }, 'Open CLI Console'),
      el('button', {
        type: 'button',
        class: 'btn btn-ghost',
        onClick: () => navigate('docs'),
      }, 'Documentation'),
      el('a', {
        href: 'https://github.com/CodeWithRafsun/CodeSungrab',
        target: '_blank',
        rel: 'noreferrer',
        class: 'btn btn-ghost',
      }, 'View GitHub', svgIcon('arrowRight', 14))
    ));
    viewRoot.appendChild(el('div', { class: 'meta-line' },
      el('span', {}, `Local server: ${serverUrl}`),
      el('span', {}, '·'),
      el('span', {}, state.meta?.engine === 'yt-dlp' ? 'Engine: yt-dlp ready' : 'Engine: dry-run command generator'),
      el('span', {}, '·'),
      el('span', {}, `Output: ${state.config?.downloadPath || ''}`)
    ));

    viewRoot.appendChild(el('hr', { class: 'divider' }));

    // Mode Branch Grid (matching Screenshot 3 "Browse by branch.")
    viewRoot.appendChild(el('div', { class: 'kicker' }, 'MODES'));
    viewRoot.appendChild(el('h2', { class: 'section-title' }, 'Choose by ', el('em', {}, 'output type.')));
    viewRoot.appendChild(el('p', { class: 'lead', style: 'margin-bottom:18px;' },
      'Switch between full merged media, isolated video or audio tracks, subtitles, standalone thumbnail images, transcripts, or raw metadata exports.'
    ));

    const branchCards = new Map();
    const branchGrid = el('div', { class: 'branch-grid', style: 'margin-bottom:26px;' });
    const modeSpecificWrap = el('div', { class: 'field field-full' });

    const urlInput = el('input', {
      id: 'dlUrlInput',
      type: 'url',
      class: 'input input-mono',
      placeholder: 'https://www.youtube.com/watch?v=...',
    });
    const platformSelect = el('select', { class: 'select' },
      state.platforms.map((p) => el('option', { value: p }, p))
    );
    const qualitySelect = el('select', { class: 'select' },
      [
        ['best', 'Best Available'],
        ['2160', '2160p (4K)'],
        ['1440', '1440p (2K)'],
        ['1080', '1080p (Full HD)'],
        ['720', '720p (HD)'],
        ['480', '480p (SD)'],
        ['360', '360p (Compact)'],
      ].map(([v, label]) => el('option', { value: v }, label))
    );
    const containerSelect = el('select', { class: 'select' },
      ['mp4', 'mkv', 'webm'].map((c) => el('option', { value: c, selected: state.config?.outputContainer === c }, c.toUpperCase()))
    );
    const audioFormatSelect = el('select', { class: 'select' },
      ['mp3', 'm4a', 'flac', 'wav', 'opus'].map((f) => el('option', { value: f }, f.toUpperCase()))
    );
    const audioQualitySelect = el('select', { class: 'select' },
      [['320', '320 kbps'], ['256', '256 kbps'], ['192', '192 kbps'], ['128', '128 kbps'], ['0', 'Best VBR']].map(([v, l]) => el('option', { value: v }, l))
    );
    const subLangInput = el('input', { type: 'text', class: 'input input-mono', value: 'en,bn,hi', placeholder: 'en,bn,hi or all' });
    const embedSubsCheck = el('input', { type: 'checkbox', checked: true });
    const thumbFmtSelect = el('select', { class: 'select' },
      ['jpg', 'png', 'webp'].map((f) => el('option', { value: f }, f.toUpperCase()))
    );
    const transcriptFmtSelect = el('select', { class: 'select' },
      [['txt', 'Plain Text (.txt)'], ['srt', 'SubRip (.srt)'], ['vtt', 'WebVTT (.vtt)']].map(([v, l]) => el('option', { value: v }, l))
    );
    const transcriptTsCheck = el('input', { type: 'checkbox', checked: true });

    // Power yt-dlp controls
    const clipStart = el('input', { type: 'text', class: 'input input-mono', placeholder: '00:00:30' });
    const clipEnd = el('input', { type: 'text', class: 'input input-mono', placeholder: '00:02:15' });
    const downloadPathInput = el('input', { type: 'text', class: 'input input-mono', value: state.config?.downloadPath || '' });
    const sponsorBlockSelect = el('select', { class: 'select' },
      [['none', 'Off'], ['remove', 'Remove sponsor / intro / outro'], ['mark', 'Mark chapters only']].map(([v, l]) => el('option', { value: v }, l))
    );
    const saveThumbSeparateCheck = el('input', { type: 'checkbox' });
    const embedMetaCheck = el('input', { type: 'checkbox', checked: state.config?.embedMetadata ?? true });
    const embedChaptersCheck = el('input', { type: 'checkbox', checked: state.config?.embedChapters ?? false });
    const splitChaptersCheck = el('input', { type: 'checkbox', checked: state.config?.splitChapters ?? false });
    const writeInfoJsonCheck = el('input', { type: 'checkbox' });
    const writeDescCheck = el('input', { type: 'checkbox' });
    const archiveCheck = el('input', { type: 'checkbox', checked: state.config?.archiveEnabled ?? false });
    const tiktokSelect = el('select', { class: 'select' },
      [['with_watermark', 'Standard (with watermark)'], ['without_watermark', 'Clean (no watermark)']].map(([v, l]) => el('option', { value: v }, l))
    );

    const previewMount = el('div');
    const statusMount = el('div');
    const jobMount = el('div');
    const cmdView = commandBox('yt-dlp --version');

    function collectPayload() {
      return {
        url: urlInput.value.trim(),
        platform: platformSelect.value,
        mediaType: state.activeMode,
        quality: qualitySelect.value,
        container: containerSelect.value,
        audioFormat: audioFormatSelect.value,
        audioQuality: audioQualitySelect.value,
        subLangs: subLangInput.value.split(',').map((s) => s.trim()).filter(Boolean),
        embedSubs: embedSubsCheck.checked,
        thumbnailFormat: thumbFmtSelect.value,
        saveThumbnailSeparate: saveThumbSeparateCheck.checked,
        transcriptFormat: transcriptFmtSelect.value,
        transcriptTimestamps: transcriptTsCheck.checked,
        clipStart: clipStart.value.trim(),
        clipEnd: clipEnd.value.trim(),
        downloadPath: downloadPathInput.value.trim(),
        sponsorBlock: sponsorBlockSelect.value,
        embedMetadata: embedMetaCheck.checked,
        embedChapters: embedChaptersCheck.checked,
        splitChapters: splitChaptersCheck.checked,
        writeInfoJson: writeInfoJsonCheck.checked,
        writeDescription: writeDescCheck.checked,
        archiveEnabled: archiveCheck.checked,
        tiktokMode: tiktokSelect.value,
      };
    }

    async function refreshCommandPreview() {
      const payload = collectPayload();
      if (!payload.url) payload.url = 'https://www.youtube.com/watch?v=VIDEO_ID';
      const resp = await api('/api/command-preview', { method: 'POST', body: JSON.stringify(payload) });
      if (resp.ok) cmdView.code.textContent = resp.data.command;
    }

    function renderModeFields() {
      modeSpecificWrap.innerHTML = '';
      if (state.activeMode === 'audio_only') {
        modeSpecificWrap.appendChild(el('div', { class: 'form-grid' },
          el('div', { class: 'field' }, el('label', {}, 'Audio Format'), audioFormatSelect),
          el('div', { class: 'field' }, el('label', {}, 'Audio Quality / Bitrate'), audioQualitySelect),
        ));
      } else if (state.activeMode === 'video_subs') {
        modeSpecificWrap.appendChild(el('div', { class: 'form-grid' },
          el('div', { class: 'field' }, el('label', {}, 'Subtitle Languages (comma-separated)'), subLangInput),
          el('div', { class: 'field' }, el('label', {}, 'Embedding'), el('label', { class: 'check-item', style: 'margin-top:8px;' }, embedSubsCheck, 'Embed subtitles into output video')),
        ));
      } else if (state.activeMode === 'thumbnail') {
        modeSpecificWrap.appendChild(el('div', { class: 'form-grid' },
          el('div', { class: 'field' }, el('label', {}, 'Thumbnail Image Format'), thumbFmtSelect),
          el('div', { class: 'field' }, el('label', {}, 'Note'), el('div', { class: 'meta-line', style: 'margin-top:10px;' }, 'Downloads the highest-resolution cover image only (--skip-download).')),
        ));
      } else if (state.activeMode === 'transcript') {
        modeSpecificWrap.appendChild(el('div', { class: 'form-grid' },
          el('div', { class: 'field' }, el('label', {}, 'Transcript Format'), transcriptFmtSelect),
          el('div', { class: 'field' }, el('label', {}, 'Language Codes'), subLangInput),
          el('div', { class: 'field field-full' }, el('label', { class: 'check-item' }, transcriptTsCheck, 'Include timecodes in exported transcript')),
        ));
      } else if (state.activeMode === 'metadata') {
        modeSpecificWrap.appendChild(el('div', { class: 'meta-line' },
          'Exports .info.json, video description text, and comment metadata without downloading media streams.'
        ));
      } else if (platformSelect.value === 'TikTok') {
        modeSpecificWrap.appendChild(el('div', { class: 'field' }, el('label', {}, 'TikTok Stream Mode'), tiktokSelect));
      }
    }

    state.downloadModes.forEach((m) => {
      const card = el('button', {
        type: 'button',
        class: `branch-card${state.activeMode === m.id ? ' active' : ''}`,
        onClick: () => {
          state.activeMode = m.id;
          branchCards.forEach((c, id) => c.classList.toggle('active', id === m.id));
          renderModeFields();
          refreshCommandPreview();
        },
      },
        el('div', { class: 'branch-head' }, el('span', {}, m.label), svgIcon('arrowUpRight', 15)),
        el('div', { class: 'branch-desc' }, m.description)
      );
      branchCards.set(m.id, card);
      branchGrid.appendChild(card);
    });
    viewRoot.appendChild(branchGrid);

    const inspectBtn = el('button', {
      type: 'button',
      class: 'btn btn-outline btn-rect',
      onClick: async () => {
        statusMount.innerHTML = '';
        previewMount.innerHTML = '';
        const target = urlInput.value.trim();
        if (!target) {
          statusMount.appendChild(el('div', { class: 'alert error' }, 'Enter a URL first to inspect metadata.'));
          return;
        }
        inspectBtn.textContent = 'Inspecting...';
        const resp = await api('/api/inspect', { method: 'POST', body: JSON.stringify({ url: target }) });
        inspectBtn.textContent = 'Inspect URL';
        if (!resp.ok) {
          statusMount.appendChild(el('div', { class: 'alert error' }, resp.data.error || 'Could not inspect URL.'));
          return;
        }
        const info = resp.data.info;
        if (state.platforms.includes(info.platform)) platformSelect.value = info.platform;
        previewMount.appendChild(el('div', { class: 'surface-tight', style: 'margin-top:16px;' },
          el('div', { class: 'preview-split' },
            el('div', { class: 'thumb-frame' },
              info.thumbnailUrl
                ? el('img', { src: info.thumbnailUrl, alt: info.title, referrerpolicy: 'no-referrer' })
                : 'No preview thumbnail'
            ),
            el('div', {},
              el('div', { class: 'meta-line', style: 'margin-bottom:6px;' },
                el('span', {}, info.platform),
                el('span', {}, '·'),
                el('span', {}, info.metadataSource === 'oembed' ? 'Live metadata' : 'Parsed URL')
              ),
              el('div', { style: 'font-family:var(--font-display);font-size:18px;font-weight:600;margin-bottom:4px;' }, info.title),
              el('div', { style: 'color:#a1a1aa;font-size:13px;margin-bottom:10px;' }, `Channel / Author: ${info.author}`),
              info.thumbnailUrl
                ? el('a', { href: info.thumbnailUrl, target: '_blank', rel: 'noreferrer', class: 'btn btn-outline btn-sm btn-rect' }, 'Open Thumbnail Image')
                : null
            )
          )
        ));
        refreshCommandPreview();
      },
    }, 'Inspect URL');

    const form = el('form', {
      class: 'surface',
      onInput: () => refreshCommandPreview(),
      onChange: () => { renderModeFields(); refreshCommandPreview(); },
      onSubmit: async (e) => {
        e.preventDefault();
        statusMount.innerHTML = '';
        const payload = collectPayload();
        const resp = await api('/api/download/single', { method: 'POST', body: JSON.stringify(payload) });
        if (!resp.ok) {
          statusMount.appendChild(el('div', { class: 'alert error' }, resp.data.error || 'Download failed to start.'));
          return;
        }
        renderJobPanel(resp.data.job, jobMount);
      },
    },
      el('div', { class: 'form-grid' },
        el('div', { class: 'field field-full' },
          el('label', { for: 'dlUrlInput' }, 'Media URL'),
          el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;' },
            el('div', { style: 'flex:1;min-width:240px;' }, urlInput),
            inspectBtn
          )
        ),
        el('div', { class: 'field' }, el('label', {}, 'Platform'), platformSelect),
        el('div', { class: 'field' }, el('label', {}, 'Video Quality'), qualitySelect),
        el('div', { class: 'field' }, el('label', {}, 'Output Container'), containerSelect),
        el('div', { class: 'field' }, el('label', {}, 'Download Folder'), downloadPathInput),
        modeSpecificWrap,
        el('div', { class: 'field' }, el('label', {}, 'Clip Start (MM:SS or HH:MM:SS, optional)'), clipStart),
        el('div', { class: 'field' }, el('label', {}, 'Clip End (MM:SS or HH:MM:SS, optional)'), clipEnd),
        el('div', { class: 'field' }, el('label', {}, 'SponsorBlock'), sponsorBlockSelect),
        el('div', { class: 'field' },
          el('label', {}, 'Additional yt-dlp Flags'),
          el('div', { class: 'check-grid' },
            el('label', { class: 'check-item' }, saveThumbSeparateCheck, 'Save thumbnail separately'),
            el('label', { class: 'check-item' }, embedMetaCheck, 'Embed metadata'),
            el('label', { class: 'check-item' }, embedChaptersCheck, 'Embed chapters'),
            el('label', { class: 'check-item' }, splitChaptersCheck, 'Split by chapters'),
            el('label', { class: 'check-item' }, writeInfoJsonCheck, 'Write info.json'),
            el('label', { class: 'check-item' }, writeDescCheck, 'Write description'),
            el('label', { class: 'check-item' }, archiveCheck, 'Skip duplicates (archive)')
          )
        ),
        el('div', { class: 'field field-full' },
          el('label', {}, 'Generated yt-dlp Command'),
          cmdView.wrap
        ),
      ),
      previewMount,
      statusMount,
      el('div', { style: 'margin-top:20px;display:flex;gap:12px;flex-wrap:wrap;' },
        el('button', { type: 'submit', class: 'btn btn-purple' }, 'Queue Download', svgIcon('arrowRight', 15)),
        el('button', { type: 'button', class: 'btn btn-outline', onClick: () => navigate('cli') }, 'Run in CLI Console')
      )
    );

    renderModeFields();
    refreshCommandPreview();
    viewRoot.appendChild(form);
    viewRoot.appendChild(jobMount);
  }

  // ==========================================
  // VIEW: Batch Queue
  // ==========================================

  function renderBatch() {
    viewRoot.appendChild(el('div', { class: 'kicker' }, el('span', { class: 'kicker-rule' }), 'BATCH PROCESSING'));
    viewRoot.appendChild(el('h1', { class: 'section-title' }, 'Download multiple links ', el('em', {}, 'in one queue.')));
    viewRoot.appendChild(el('p', { class: 'lead' }, 'Paste one URL per line. Invalid URLs are filtered automatically before processing sequentially or in parallel.'));

    const urlsArea = el('textarea', { class: 'textarea', placeholder: 'https://www.youtube.com/watch?v=...\nhttps://vimeo.com/123456789\nhttps://soundcloud.com/...' });
    const modeSel = el('select', { class: 'select' },
      state.downloadModes.map((m) => el('option', { value: m.id }, m.label))
    );
    const qualitySel = el('select', { class: 'select' },
      [['best', 'Best'], ['1080', '1080p'], ['720', '720p'], ['480', '480p']].map(([v, l]) => el('option', { value: v }, l))
    );
    const runMode = el('select', { class: 'select' },
      [['parallel', `Parallel (up to ${state.config?.maxWorkers || 3} workers)`], ['sequential', 'Sequential (one by one)']].map(([v, l]) => el('option', { value: v }, l))
    );
    const statusMount = el('div');
    const jobMount = el('div');

    viewRoot.appendChild(el('form', {
      class: 'surface',
      onSubmit: async (e) => {
        e.preventDefault();
        statusMount.innerHTML = '';
        const urls = urlsArea.value.split('\n').map((u) => u.trim()).filter(Boolean);
        const resp = await api('/api/download/batch', {
          method: 'POST',
          body: JSON.stringify({ urls, mediaType: modeSel.value, quality: qualitySel.value, mode: runMode.value }),
        });
        if (!resp.ok) {
          statusMount.appendChild(el('div', { class: 'alert error' }, resp.data.error || 'Batch failed.'));
          return;
        }
        if (resp.data.skipped?.length) {
          statusMount.appendChild(el('div', { class: 'alert' }, `Skipped ${resp.data.skipped.length} invalid URL(s).`));
        }
        renderJobPanel(resp.data.job, jobMount);
      },
    },
      el('div', { class: 'form-grid' },
        el('div', { class: 'field field-full' }, el('label', {}, 'URLs (one per line)'), urlsArea),
        el('div', { class: 'field' }, el('label', {}, 'Output Mode'), modeSel),
        el('div', { class: 'field' }, el('label', {}, 'Quality'), qualitySel),
        el('div', { class: 'field field-full' }, el('label', {}, 'Execution Mode'), runMode),
      ),
      statusMount,
      el('div', { style: 'margin-top:18px;' }, el('button', { type: 'submit', class: 'btn btn-purple' }, 'Start Batch Queue'))
    ));
    viewRoot.appendChild(jobMount);
  }

  // ==========================================
  // VIEW: Playlist Downloader
  // ==========================================

  function renderPlaylist() {
    viewRoot.appendChild(el('div', { class: 'kicker' }, el('span', { class: 'kicker-rule' }), 'PLAYLISTS'));
    viewRoot.appendChild(el('h1', { class: 'section-title' }, 'Full playlists or ', el('em', {}, 'exact item ranges.')));
    viewRoot.appendChild(el('p', { class: 'lead' }, 'Control range slicing, reverse ordering, maximum item count, subtitles, and audio extraction for YouTube playlists.'));

    const urlIn = el('input', { type: 'url', class: 'input input-mono', placeholder: 'https://www.youtube.com/playlist?list=PL...' });
    const rangeIn = el('input', { type: 'text', class: 'input input-mono', placeholder: 'e.g. 1-5 or 2,4,8 (blank for all)' });
    const maxIn = el('input', { type: 'number', class: 'input', min: '1', max: '500', placeholder: 'Optional limit' });
    const modeSel = el('select', { class: 'select' },
      state.downloadModes.filter((m) => m.id !== 'metadata').map((m) => el('option', { value: m.id }, m.label))
    );
    const reverseCheck = el('input', { type: 'checkbox' });
    const statusMount = el('div');
    const jobMount = el('div');

    viewRoot.appendChild(el('form', {
      class: 'surface',
      onSubmit: async (e) => {
        e.preventDefault();
        statusMount.innerHTML = '';
        const resp = await api('/api/download/playlist', {
          method: 'POST',
          body: JSON.stringify({
            url: urlIn.value.trim(),
            rangeStr: rangeIn.value.trim(),
            maxDownloads: maxIn.value.trim(),
            mediaType: modeSel.value,
            playlistReverse: reverseCheck.checked,
          }),
        });
        if (!resp.ok) {
          statusMount.appendChild(el('div', { class: 'alert error' }, resp.data.error || 'Invalid playlist URL.'));
          return;
        }
        renderJobPanel(resp.data.job, jobMount);
      },
    },
      el('div', { class: 'form-grid' },
        el('div', { class: 'field field-full' }, el('label', {}, 'Playlist URL'), urlIn),
        el('div', { class: 'field' }, el('label', {}, 'Item Range'), rangeIn),
        el('div', { class: 'field' }, el('label', {}, 'Max Items'), maxIn),
        el('div', { class: 'field' }, el('label', {}, 'Output Mode'), modeSel),
        el('div', { class: 'field' }, el('label', {}, 'Order'), el('label', { class: 'check-item', style: 'margin-top:8px;' }, reverseCheck, 'Download in reverse order (--playlist-reverse)')),
      ),
      statusMount,
      el('div', { style: 'margin-top:18px;' }, el('button', { type: 'submit', class: 'btn btn-purple' }, 'Queue Playlist'))
    ));
    viewRoot.appendChild(jobMount);
  }

  // ==========================================
  // VIEW: Inspector
  // ==========================================

  function renderInspector() {
    viewRoot.appendChild(el('div', { class: 'kicker' }, el('span', { class: 'kicker-rule' }), 'INSPECTOR'));
    viewRoot.appendChild(el('h1', { class: 'section-title' }, 'Inspect metadata and ', el('em', {}, 'stream formats.')));
    viewRoot.appendChild(el('p', { class: 'lead' }, 'Fetch title, author, thumbnail preview, and copy ready-to-run yt-dlp format commands for any supported link.'));

    const urlIn = el('input', { type: 'url', class: 'input input-mono', placeholder: 'https://www.youtube.com/watch?v=...' });
    const outMount = el('div', { style: 'margin-top:20px;' });

    viewRoot.appendChild(el('form', {
      class: 'surface',
      onSubmit: async (e) => {
        e.preventDefault();
        outMount.innerHTML = '';
        const resp = await api('/api/inspect', { method: 'POST', body: JSON.stringify({ url: urlIn.value.trim() }) });
        if (!resp.ok) {
          outMount.appendChild(el('div', { class: 'alert error' }, resp.data.error || 'Could not inspect URL.'));
          return;
        }
        const info = resp.data.info;
        outMount.appendChild(el('div', { class: 'surface', style: 'margin-bottom:18px;' },
          el('div', { class: 'preview-split' },
            el('div', { class: 'thumb-frame' },
              info.thumbnailUrl
                ? el('img', { src: info.thumbnailUrl, alt: info.title, referrerpolicy: 'no-referrer' })
                : 'No preview image'
            ),
            el('div', {},
              el('div', { class: 'meta-line', style: 'margin-bottom:6px;' }, info.platform, ' · ', info.metadataSource === 'oembed' ? 'Live oEmbed' : 'Parsed'),
              el('h3', { style: 'font-family:var(--font-display);font-size:20px;margin:0 0 6px;' }, info.title),
              el('div', { style: 'color:#a1a1aa;font-size:13.5px;margin-bottom:12px;' }, `Author: ${info.author}`),
              el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;' },
                info.thumbnailUrl ? el('a', { href: info.thumbnailUrl, target: '_blank', rel: 'noreferrer', class: 'btn btn-outline btn-sm btn-rect' }, 'Open Thumbnail') : null,
                el('button', {
                  type: 'button',
                  class: 'btn btn-purple btn-sm btn-rect',
                  onClick: () => copyText(`yt-dlp -F "${info.url}"`),
                }, 'Copy -F Format Command')
              )
            )
          )
        ));

        outMount.appendChild(el('div', { class: 'table-wrap' },
          el('table', { class: 'data-table' },
            el('thead', {}, el('tr', {},
              el('th', {}, 'Resolution'),
              el('th', {}, 'Ext'),
              el('th', {}, 'Video Codec'),
              el('th', {}, 'Audio Codec'),
              el('th', { class: 'num' }, 'Bitrate'),
              el('th', {}, 'Action')
            )),
            el('tbody', {}, info.formats.map((fmt) =>
              el('tr', {},
                el('td', {}, fmt.resolution),
                el('td', { style: 'font-family:var(--font-mono);' }, fmt.ext),
                el('td', { style: 'color:#a1a1aa;' }, fmt.vcodec),
                el('td', { style: 'color:#a1a1aa;' }, fmt.acodec),
                el('td', { class: 'num' }, fmt.bitrate),
                el('td', {}, el('button', {
                  type: 'button',
                  class: 'btn btn-outline btn-sm btn-rect',
                  onClick: (ev) => copyText(`yt-dlp -f "${fmt.id}" "${info.url}"`, ev.currentTarget),
                }, 'Copy Command'))
              )
            ))
          )
        ));
      },
    },
      el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;' },
        el('div', { style: 'flex:1;min-width:240px;' }, urlIn),
        el('button', { type: 'submit', class: 'btn btn-purple btn-rect' }, 'Inspect Formats')
      )
    ));
    viewRoot.appendChild(outMount);
  }

  // ==========================================
  // VIEW: Interactive CLI Console (White & Purple + Auto Color Switch)
  // ==========================================

  async function renderCliConsole() {
    viewRoot.appendChild(el('div', { class: 'kicker' }, el('span', { class: 'kicker-rule' }), 'INTERACTIVE CLI'));
    viewRoot.appendChild(el('h1', { class: 'section-title' }, 'Terminal console with ', el('em', {}, 'live animations.')));
    viewRoot.appendChild(el('p', { class: 'lead' }, 'White and purple emoji-free SunGrab Mega v4 shell with auto-color-switching ASCII banner, npm-style progress animations, and direct commands.'));

    const bannerPre = el('pre', { class: 'cli-ascii' }, state.banners?.main || 'SunGrab Mega v4');
    const logArea = el('div');
    const cliBody = el('div', { class: 'cli-body' }, bannerPre, logArea);
    const cliInput = el('input', { type: 'text', placeholder: 'Type help, inspect <url>, download <url> [mode], history, about, settings, clear' });

    let colorIdx = 0;
    bannerPre.style.color = BANNER_COLORS[0];
    state.cliBannerTimer = setInterval(() => {
      colorIdx = (colorIdx + 1) % BANNER_COLORS.length;
      bannerPre.style.color = BANNER_COLORS[colorIdx];
    }, 320);

    function appendLine(text, cls = 'cli-line-white') {
      const div = el('div', { class: cls }, text);
      logArea.appendChild(div);
      cliBody.scrollTop = cliBody.scrollHeight;
      return div;
    }

    async function typeOut(text, cls = 'cli-line-purple', speed = 12) {
      const div = appendLine('', cls);
      for (const ch of text) {
        if (!div.isConnected) return;
        div.textContent += ch;
        cliBody.scrollTop = cliBody.scrollHeight;
        await new Promise((r) => setTimeout(r, speed));
      }
    }

    async function npmBar(label, ms = 850) {
      const line = appendLine('', 'cli-line-purple');
      const total = 24;
      const start = Date.now();
      let frame = 0;
      while (line.isConnected) {
        const ratio = Math.min(1, (Date.now() - start) / ms);
        const fill = Math.round(ratio * total);
        const bar = `${'#'.repeat(fill)}${'-'.repeat(total - fill)}`;
        const pct = String(Math.round(ratio * 100)).padStart(3, ' ');
        line.textContent = `  ${BRAILLE[frame % BRAILLE.length]} ${label}  [${bar}] ${pct}%`;
        frame += 1;
        if (ratio >= 1) break;
        await new Promise((r) => setTimeout(r, 55));
      }
      line.className = 'cli-line-white';
      line.textContent = `  OK ${label} (${(ms / 1000).toFixed(1)}s)`;
    }

    async function runCommand(raw) {
      const trimmed = raw.trim();
      if (!trimmed) return;
      appendLine(`sungrab> ${trimmed}`, 'cli-line-muted');
      const [cmd, ...rest] = trimmed.split(/\s+/);
      const lower = cmd.toLowerCase();

      if (lower === 'clear') {
        logArea.innerHTML = '';
        return;
      }
      if (lower === 'help') {
        appendLine('Available commands:', 'cli-line-purple');
        appendLine('  help                         Show this help list');
        appendLine('  inspect <url>                Inspect metadata and formats');
        appendLine('  download <url> [mode]        Modes: video_audio, video_only, audio_only, video_subs, thumbnail, transcript, metadata');
        appendLine('  history                      Display recent downloads');
        appendLine('  settings                     Show active configuration');
        appendLine('  server                       Print local web server address');
        appendLine('  about                        Display project details');
        appendLine('  clear                        Clear terminal output');
        return;
      }
      if (lower === 'server') {
        appendLine(`Local Web Server: ${state.meta?.serverUrl || window.location.origin}`, 'cli-line-purple');
        return;
      }
      if (lower === 'about') {
        appendLine('SunGrab Mega v4 (v4.0.0) — CodeSun Open Media Suite', 'cli-line-white');
        appendLine('Developer: Mahedi Hasan Rafsun (@codewithrafsun)', 'cli-line-muted');
        appendLine('Zero authentication. Zero clutter. Powered by yt-dlp + FFmpeg.', 'cli-line-muted');
        return;
      }
      if (lower === 'settings') {
        const cfg = state.config || {};
        appendLine(`Download Path: ${cfg.downloadPath}`, 'cli-line-white');
        appendLine(`Max Workers: ${cfg.maxWorkers} | Concurrent Fragments: ${cfg.concurrentFragments}`, 'cli-line-muted');
        appendLine(`Speed Limit: ${cfg.speedLimitLabel || 'Unlimited'} | Proxy: ${cfg.proxy || 'None'}`, 'cli-line-muted');
        return;
      }
      if (lower === 'history') {
        const resp = await api('/api/history');
        const list = resp.data.history || [];
        if (!list.length) return appendLine('No downloads in history yet.', 'cli-line-muted');
        list.slice(-10).reverse().forEach((h, i) => {
          appendLine(`  [${i + 1}] ${h.platform} | ${h.mediaType} | ${h.formattedSize} | ${h.title}`, 'cli-line-white');
        });
        return;
      }
      if (lower === 'inspect') {
        const url = rest[0];
        if (!url) return appendLine('Usage: inspect <url>', 'cli-line-err');
        await npmBar('Resolving URL metadata', 650);
        const resp = await api('/api/inspect', { method: 'POST', body: JSON.stringify({ url }) });
        if (!resp.ok) return appendLine(`Error: ${resp.data.error}`, 'cli-line-err');
        const info = resp.data.info;
        appendLine(`  Title:    ${info.title}`, 'cli-line-white');
        appendLine(`  Author:   ${info.author}`, 'cli-line-muted');
        appendLine(`  Platform: ${info.platform}`, 'cli-line-purple');
        info.formats.slice(0, 5).forEach((f) => {
          appendLine(`    - ${f.resolution.padEnd(22)} ${f.ext} | ${f.bitrate}`, 'cli-line-muted');
        });
        return;
      }
      if (lower === 'download') {
        const url = rest[0];
        const mediaType = rest[1] || 'video_audio';
        if (!url) return appendLine('Usage: download <url> [mode]', 'cli-line-err');
        await npmBar(`Preparing ${mediaType} job`, 550);
        const resp = await api('/api/download/single', { method: 'POST', body: JSON.stringify({ url, mediaType }) });
        if (!resp.ok) return appendLine(`Error: ${resp.data.error}`, 'cli-line-err');
        const progLine = appendLine('', 'cli-line-purple');
        const jobId = resp.data.job.id;
        let tick = 0;
        const t = setInterval(async () => {
          const jr = await api(`/api/download/job/${jobId}`);
          if (!jr.ok || !progLine.isConnected) return clearInterval(t);
          const cur = jr.data.job;
          const barW = 26;
          const fill = Math.round((cur.progress / 100) * barW);
          progLine.textContent = `  ${BRAILLE[tick % BRAILLE.length]} [${'='.repeat(fill)}${'.'.repeat(barW - fill)}] ${String(cur.progress).padStart(3, ' ')}%  ${cur.stage}`;
          tick += 1;
          if (cur.status === 'completed') {
            clearInterval(t);
            progLine.className = 'cli-line-white';
            progLine.textContent = `  OK Completed: ${cur.items[0].title}`;
            appendLine(`  Command: ${cur.items[0].commandPreview}`, 'cli-line-muted');
          }
        }, 180);
        return;
      }

      appendLine(`Unknown command: ${cmd}. Type "help" for available commands.`, 'cli-line-err');
    }

    const cliWin = el('div', { class: 'cli-window' },
      el('div', { class: 'cli-topbar' },
        el('span', {}, `sungrab · v4.0.0 · Local Server: ${state.meta?.serverUrl || window.location.origin}`),
        el('button', { type: 'button', class: 'btn btn-outline btn-sm btn-rect', onClick: () => runCommand('help') }, 'Help')
      ),
      cliBody,
      el('form', {
        class: 'cli-prompt',
        onSubmit: (e) => {
          e.preventDefault();
          const val = cliInput.value;
          cliInput.value = '';
          runCommand(val);
        },
      },
        el('span', {}, 'sungrab>'),
        cliInput,
        el('button', { type: 'submit', class: 'btn btn-purple btn-sm btn-rect' }, 'Run')
      )
    );

    viewRoot.appendChild(cliWin);
    await typeOut('SunGrab Mega v4.0.0 — Zero Auth Open Media Suite', 'cli-line-white', 12);
    appendLine(`Web Interface active at ${state.meta?.serverUrl || window.location.origin}`, 'cli-line-purple');
    await npmBar('Loading yt-dlp presets', 600);
    appendLine('Type "help" to list commands or paste a URL with "download <url>".', 'cli-line-muted');
  }

  // ==========================================
  // VIEW: History
  // ==========================================

  async function renderHistory() {
    viewRoot.appendChild(el('div', { class: 'kicker' }, el('span', { class: 'kicker-rule' }), 'HISTORY'));
    viewRoot.appendChild(el('h1', { class: 'section-title' }, 'Recent downloads and ', el('em', {}, 'saved commands.')));

    const searchIn = el('input', { type: 'text', class: 'input', placeholder: 'Filter by title, platform, or URL...' });
    const typeFilter = el('select', { class: 'select' },
      el('option', { value: 'all' }, 'All Modes'),
      state.downloadModes.map((m) => el('option', { value: m.id }, m.label))
    );
    const listMount = el('div', { style: 'margin-top:16px;' });

    async function load() {
      const q = encodeURIComponent(searchIn.value.trim());
      const type = encodeURIComponent(typeFilter.value);
      const resp = await api(`/api/history?q=${q}&type=${type}`);
      const items = resp.data.history || [];
      listMount.innerHTML = '';

      if (!items.length) {
        listMount.appendChild(el('div', { class: 'surface', style: 'text-align:center;color:#a1a1aa;padding:36px 20px;' },
          el('div', { style: 'margin-bottom:12px;' }, 'No download history matches your filter.'),
          el('button', { type: 'button', class: 'btn btn-purple btn-sm', onClick: () => navigate('downloader') }, 'Queue First Download')
        ));
        return;
      }

      listMount.appendChild(el('div', { class: 'table-wrap' },
        el('table', { class: 'data-table' },
          el('thead', {}, el('tr', {},
            el('th', {}, 'Title'),
            el('th', {}, 'Platform'),
            el('th', {}, 'Mode'),
            el('th', { class: 'num' }, 'Size'),
            el('th', {}, 'Actions')
          )),
          el('tbody', {}, items.slice().reverse().map((item) =>
            el('tr', {},
              el('td', {}, el('div', { style: 'font-weight:500;color:#fafafa;' }, item.title || item.url), el('div', { style: 'font-size:11.5px;color:#71717a;font-family:var(--font-mono);' }, item.timestamp.slice(0, 19).replace('T', ' '))),
              el('td', {}, item.platform),
              el('td', { style: 'color:#c084fc;font-family:var(--font-mono);font-size:12px;' }, item.mediaType),
              el('td', { class: 'num' }, item.formattedSize),
              el('td', {}, el('div', { style: 'display:flex;gap:6px;' },
                item.command ? el('button', { type: 'button', class: 'btn btn-outline btn-sm btn-rect', onClick: (ev) => copyText(item.command, ev.currentTarget) }, 'Copy Cmd') : null,
                el('button', { type: 'button', class: 'btn btn-danger btn-sm btn-rect', onClick: async () => { await api(`/api/history/${item.id}`, { method: 'DELETE' }); load(); } }, 'Delete')
              ))
            )
          ))
        )
      ));
    }

    searchIn.addEventListener('input', load);
    typeFilter.addEventListener('change', load);

    viewRoot.appendChild(el('div', { class: 'surface-tight', style: 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;' },
      el('div', { style: 'flex:1;min-width:220px;' }, searchIn),
      el('div', { style: 'min-width:190px;' }, typeFilter),
      el('button', {
        type: 'button',
        class: 'btn btn-danger btn-sm btn-rect',
        onClick: async () => { await api('/api/history', { method: 'DELETE' }); load(); },
      }, 'Clear All')
    ));
    viewRoot.appendChild(listMount);
    load();
  }

  // ==========================================
  // VIEW: Settings
  // ==========================================

  async function renderSettings() {
    const cfgResp = await api('/api/config');
    if (cfgResp.ok) state.config = cfgResp.data;
    const c = state.config || {};

    viewRoot.appendChild(el('div', { class: 'kicker' }, el('span', { class: 'kicker-rule' }), 'SETTINGS'));
    viewRoot.appendChild(el('h1', { class: 'section-title' }, 'Default engine and ', el('em', {}, 'network behavior.')));

    const pathIn = el('input', { class: 'input input-mono', value: c.downloadPath || '' });
    const tplIn = el('input', { class: 'input input-mono', value: c.filenameTemplate || '' });
    const proxyIn = el('input', { class: 'input input-mono', value: c.proxy || '', placeholder: 'http://proxy:port or socks5://127.0.0.1:1080' });
    const speedIn = el('input', { class: 'input input-mono', value: c.speedLimit ? c.speedLimitLabel : '0', placeholder: '500, 1024, 1M, or 0' });
    const workersIn = el('input', { class: 'input', type: 'number', min: '1', max: '10', value: String(c.maxWorkers || 3) });
    const fragsIn = el('input', { class: 'input', type: 'number', min: '1', max: '16', value: String(c.concurrentFragments || 4) });
    const cookiesFileIn = el('input', { class: 'input input-mono', value: c.cookiesFile || '', placeholder: '/path/to/cookies.txt' });
    const cookiesBrowserSel = el('select', { class: 'select' },
      [['', 'Disabled'], ['chrome', 'Chrome'], ['firefox', 'Firefox'], ['edge', 'Edge'], ['brave', 'Brave'], ['safari', 'Safari']].map(([v, l]) =>
        el('option', { value: v, selected: c.cookiesFromBrowser === v }, l)
      )
    );
    const sbSel = el('select', { class: 'select' },
      [['none', 'Off'], ['remove', 'Remove sponsor segments'], ['mark', 'Mark chapters']].map(([v, l]) =>
        el('option', { value: v, selected: c.sponsorBlock === v }, l)
      )
    );
    const embedMeta = el('input', { type: 'checkbox', checked: Boolean(c.embedMetadata) });
    const embedChap = el('input', { type: 'checkbox', checked: Boolean(c.embedChapters) });
    const archiveEn = el('input', { type: 'checkbox', checked: Boolean(c.archiveEnabled) });
    const msgMount = el('div');

    viewRoot.appendChild(el('form', {
      class: 'surface',
      onSubmit: async (e) => {
        e.preventDefault();
        msgMount.innerHTML = '';
        const resp = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            downloadPath: pathIn.value.trim(),
            filenameTemplate: tplIn.value.trim(),
            proxy: proxyIn.value.trim(),
            speedLimit: speedIn.value.trim(),
            maxWorkers: workersIn.value.trim(),
            concurrentFragments: fragsIn.value.trim(),
            cookiesFile: cookiesFileIn.value.trim(),
            cookiesFromBrowser: cookiesBrowserSel.value,
            sponsorBlock: sbSel.value,
            embedMetadata: embedMeta.checked,
            embedChapters: embedChap.checked,
            archiveEnabled: archiveEn.checked,
          }),
        });
        if (!resp.ok) {
          msgMount.appendChild(el('div', { class: 'alert error' }, resp.data.error || 'Could not save settings.'));
          return;
        }
        state.config = resp.data.config;
        msgMount.appendChild(el('div', { class: 'alert purple' }, 'Configuration saved for this session.'));
      },
    },
      el('div', { class: 'form-grid' },
        el('div', { class: 'field field-full' }, el('label', {}, 'Default Download Folder'), pathIn),
        el('div', { class: 'field field-full' }, el('label', {}, 'Output Filename Template'), tplIn),
        el('div', { class: 'field' }, el('label', {}, 'Proxy URL (HTTP / SOCKS5)'), proxyIn),
        el('div', { class: 'field' }, el('label', {}, 'Speed Limit (KB/s, M, or 0 for unlimited)'), speedIn),
        el('div', { class: 'field' }, el('label', {}, 'Max Parallel Workers (1-10)'), workersIn),
        el('div', { class: 'field' }, el('label', {}, 'Concurrent Fragments (-N, 1-16)'), fragsIn),
        el('div', { class: 'field' }, el('label', {}, 'Cookies File Path'), cookiesFileIn),
        el('div', { class: 'field' }, el('label', {}, 'Cookies From Browser'), cookiesBrowserSel),
        el('div', { class: 'field field-full' }, el('label', {}, 'Default SponsorBlock Mode'), sbSel),
        el('div', { class: 'field field-full' },
          el('div', { class: 'check-grid' },
            el('label', { class: 'check-item' }, embedMeta, 'Embed media metadata by default'),
            el('label', { class: 'check-item' }, embedChap, 'Embed chapter markers by default'),
            el('label', { class: 'check-item' }, archiveEn, 'Enable duplicate-skip archive file')
          )
        ),
      ),
      msgMount,
      el('div', { style: 'margin-top:20px;' }, el('button', { type: 'submit', class: 'btn btn-purple' }, 'Save Settings'))
    ));
  }

  // ==========================================
  // VIEW: About (Screenshot 1 & 4 Editorial Style)
  // ==========================================

  function renderAbout() {
    viewRoot.appendChild(el('div', { class: 'kicker' }, el('span', { class: 'kicker-rule' }), 'ABOUT'));
    viewRoot.appendChild(el('h1', { class: 'hero-title' },
      'A media tool built for ',
      el('em', {}, 'the next decade.')
    ));
    viewRoot.appendChild(el('p', { class: 'lead' },
      'SunGrab Mega v4 is part of the CodeSun independent technology ecosystem — dedicated to building fast, accessible, privacy-first developer utilities with zero sign-up barriers.'
    ));
    viewRoot.appendChild(el('p', { class: 'lead', style: 'margin-top:-10px;' },
      'Founded by Mahedi Hasan Rafsun and operated from Gazipur, Bangladesh, SunGrab brings both a colorful terminal experience and a clean local web interface together in one command.'
    ));

    viewRoot.appendChild(el('div', { class: 'statement-list' },
      el('div', { class: 'statement-item' },
        el('div', { class: 'statement-label' }, 'MISSION'),
        el('div', { class: 'statement-body' }, 'Make media archiving, audio extraction, subtitle saving, and transcript downloads simple, fast, and completely free from unnecessary logins or clutter.')
      ),
      el('div', { class: 'statement-item' },
        el('div', { class: 'statement-label' }, 'VISION'),
        el('div', { class: 'statement-body' }, 'Deliver one unified open-source utility combining an expressive CLI interface, an automatic local web server, and full yt-dlp power features.')
      ),
      el('div', { class: 'statement-item' },
        el('div', { class: 'statement-label' }, 'VALUES'),
        el('div', { class: 'statement-body' }, 'Open source. Zero auth. Privacy. Speed. Accessibility. Clean engineering. Cross-platform simplicity.')
      ),
      el('div', { class: 'statement-item' },
        el('div', { class: 'statement-label' }, 'CREATOR'),
        el('div', { class: 'statement-body' }, 'Mahedi Hasan Rafsun (@codewithrafsun) — student developer focused on software engineering, cybersecurity, automation, and open-source tools under CodeSun.')
      ),
    ));

    viewRoot.appendChild(el('hr', { class: 'divider' }));
    viewRoot.appendChild(el('h2', { class: 'section-title' }, 'Release ', el('em', {}, 'evolution.')));
    viewRoot.appendChild(el('div', { class: 'table-wrap', style: 'margin-top:16px;' },
      el('table', { class: 'data-table' },
        el('thead', {}, el('tr', {}, el('th', {}, 'Version'), el('th', {}, 'Highlights'))),
        el('tbody', {}, [
          ['v1.0', 'Initial command-line video and audio downloader built on yt-dlp.'],
          ['v2.0', 'Added batch queue, playlist range download, subtitles, proxy, and speed limit control.'],
          ['v3.0', 'Introduced Appwrite authentication and themed terminal dashboards.'],
          ['v4.0.0', 'Removed all authentication, introduced black & purple CodeSun UI, built-in local web server, transcript/thumbnail/clip tools, SponsorBlock, chapters, and auto-color-switching CLI banner.'],
        ].map(([ver, desc]) =>
          el('tr', {},
            el('td', { style: 'font-family:var(--font-mono);color:#c084fc;white-space:nowrap;' }, ver),
            el('td', { style: 'color:#a1a1aa;' }, desc)
          )
        ))
      )
    ));
  }

  // ==========================================
  // VIEW: Documentation
  // ==========================================

  function renderDocs() {
    viewRoot.appendChild(el('div', { class: 'kicker' }, el('span', { class: 'kicker-rule' }), 'DOCUMENTATION'));
    viewRoot.appendChild(el('h1', { class: 'section-title' }, 'Guides, flags, and ', el('em', {}, 'workflows.')));

    const content = el('div', {},
      el('section', { class: 'docs-section', id: 'doc-quickstart' },
        el('h3', {}, '01. Quick Start & Auto Local Server'),
        el('p', {}, 'SunGrab Mega v4 removes all login requirements. Start the tool directly and it boots the local web interface automatically at http://localhost:3000 while keeping the interactive terminal active.'),
        el('pre', { class: 'code-snippet' }, 'npm install\nnpm run cli   # Starts localhost:3000 + interactive CLI\nnpm run dev   # Starts the web interface directly')
      ),
      el('section', { class: 'docs-section', id: 'doc-modes' },
        el('h3', {}, '02. Supported Download Modes'),
        el('p', {}, 'Every mode works both inside the browser downloader and inside the CLI Console:'),
        el('ul', { style: 'color:#a1a1aa;line-height:1.85;padding-left:20px;' },
          el('li', {}, el('strong', { style: 'color:#fafafa;' }, 'Video + Audio: '), 'Merges best video and audio streams into MP4, MKV, or WebM.'),
          el('li', {}, el('strong', { style: 'color:#fafafa;' }, 'Video Only: '), 'Saves the pure video track with no audio stream.'),
          el('li', {}, el('strong', { style: 'color:#fafafa;' }, 'Audio Only: '), 'Extracts MP3 (128–320 kbps), M4A, FLAC, WAV, or OPUS via FFmpeg.'),
          el('li', {}, el('strong', { style: 'color:#fafafa;' }, 'Video with Subtitles: '), 'Downloads manual and auto-generated captions and embeds them or saves alongside.'),
          el('li', {}, el('strong', { style: 'color:#fafafa;' }, 'Thumbnail Image: '), 'Fetches the highest-resolution cover image as JPG, PNG, or WebP.'),
          el('li', {}, el('strong', { style: 'color:#fafafa;' }, 'Transcript Download: '), 'Exports .txt, .srt, or .vtt transcripts with optional timestamps.'),
          el('li', {}, el('strong', { style: 'color:#fafafa;' }, 'Metadata & Info JSON: '), 'Writes .info.json, description text, and comment metadata.')
        )
      ),
      el('section', { class: 'docs-section', id: 'doc-ytdlp' },
        el('h3', {}, '03. Advanced yt-dlp Power Features'),
        el('p', {}, 'Use the Downloader form to assemble exact yt-dlp commands including clip trimming, SponsorBlock, chapters, cookies, and concurrent fragments:'),
        el('pre', { class: 'code-snippet' }, '# Clip a video segment\nyt-dlp --download-sections "*00:01:00-00:02:30" --force-keyframes-at-cuts "<URL>"\n\n# Remove sponsors and embed chapters\nyt-dlp --sponsorblock-remove sponsor,intro,outro --embed-chapters "<URL>"\n\n# Extract highest-res JPG thumbnail only\nyt-dlp --skip-download --write-thumbnail --convert-thumbnails jpg "<URL>"\n\n# Export English + Bengali subtitles as SRT\nyt-dlp --skip-download --write-sub --write-auto-sub --sub-lang en,bn --convert-subs srt "<URL>"')
      ),
      el('section', { class: 'docs-section', id: 'doc-platforms' },
        el('h3', {}, '04. Supported Platforms'),
        el('p', {}, state.platforms.join(' · ') + ' — plus any extractor supported by yt-dlp.')
      ),
      el('section', { class: 'docs-section', id: 'doc-troubleshoot' },
        el('h3', {}, '05. Troubleshooting & Legal Notice'),
        el('p', {}, 'If a cloud sandbox does not include the yt-dlp binary, SunGrab Mega v4 still validates URLs, previews metadata, simulates progress, and generates the exact copyable command for your local machine.'),
        el('p', {}, 'Download only content you own, have permission to archive, or are legally allowed to download under applicable laws and platform terms.')
      )
    );

    const toc = el('nav', { class: 'docs-toc', 'aria-label': 'On this page' },
      el('div', { style: 'font-family:var(--font-mono);font-size:11px;color:#fafafa;margin-bottom:4px;' }, 'ON THIS PAGE'),
      el('a', { href: '#doc-quickstart' }, '01. Quick Start'),
      el('a', { href: '#doc-modes' }, '02. Download Modes'),
      el('a', { href: '#doc-ytdlp' }, '03. Advanced yt-dlp Flags'),
      el('a', { href: '#doc-platforms' }, '04. Platforms'),
      el('a', { href: '#doc-troubleshoot' }, '05. Troubleshooting'),
    );

    viewRoot.appendChild(el('div', { class: 'docs-layout' }, content, toc));
  }

  // ==========================================
  // VIEW: Report & Contact
  // ==========================================

  async function renderReport() {
    viewRoot.appendChild(el('div', { class: 'kicker' }, el('span', { class: 'kicker-rule' }), 'REPORT & CONTACT'));
    viewRoot.appendChild(el('h1', { class: 'section-title' }, 'Report issues or ', el('em', {}, 'reach out.')));
    viewRoot.appendChild(el('p', { class: 'lead' }, 'Log a bug report, request support for a platform, or contact the maintainer directly.'));

    const typeSel = el('select', { class: 'select' },
      [['bug', 'Bug Report'], ['feature', 'Feature Request'], ['platform', 'Platform Support'], ['docs', 'Documentation'], ['contact', 'General Contact']].map(([v, l]) => el('option', { value: v }, l))
    );
    const titleIn = el('input', { class: 'input', placeholder: 'Short summary of the issue or request' });
    const urlIn = el('input', { class: 'input input-mono', placeholder: 'Optional affected URL' });
    const emailIn = el('input', { class: 'input', type: 'email', placeholder: 'Optional reply email' });
    const descIn = el('textarea', { class: 'textarea', placeholder: 'Steps to reproduce, expected behavior, or message...' });
    const msgMount = el('div');
    const listMount = el('div', { style: 'margin-top:24px;' });

    async function loadReports() {
      const resp = await api('/api/reports');
      const reports = resp.data.reports || [];
      listMount.innerHTML = '';
      if (!reports.length) return;
      listMount.appendChild(el('h2', { style: 'font-family:var(--font-display);font-size:18px;margin:0 0 12px;' }, 'Recent Submissions'));
      listMount.appendChild(el('div', { class: 'table-wrap' },
        el('table', { class: 'data-table' },
          el('thead', {}, el('tr', {}, el('th', {}, 'ID'), el('th', {}, 'Type'), el('th', {}, 'Title'), el('th', {}, 'Created'))),
          el('tbody', {}, reports.map((r) =>
            el('tr', {},
              el('td', { style: 'font-family:var(--font-mono);color:#c084fc;' }, r.id),
              el('td', {}, r.type),
              el('td', {}, r.title),
              el('td', { style: 'font-family:var(--font-mono);color:#71717a;' }, r.createdAt.slice(0, 10))
            )
          ))
        )
      ));
    }

    const contactStrip = el('div', { class: 'grid-3', style: 'margin-bottom:24px;' },
      el('div', { class: 'surface-tight' },
        el('div', { style: 'font-family:var(--font-mono);font-size:11px;color:#c084fc;margin-bottom:4px;' }, 'EMAIL'),
        el('a', { href: 'mailto:codewithrafsun@gmail.com', style: 'font-size:13.5px;' }, 'codewithrafsun@gmail.com')
      ),
      el('div', { class: 'surface-tight' },
        el('div', { style: 'font-family:var(--font-mono);font-size:11px;color:#c084fc;margin-bottom:4px;' }, 'GITHUB'),
        el('a', { href: 'https://github.com/CodeWithRafsun/CodeSungrab/issues', target: '_blank', rel: 'noreferrer', style: 'font-size:13.5px;' }, 'CodeWithRafsun/CodeSungrab')
      ),
      el('div', { class: 'surface-tight' },
        el('div', { style: 'font-family:var(--font-mono);font-size:11px;color:#c084fc;margin-bottom:4px;' }, 'WEBSITE'),
        el('a', { href: 'https://codewithrafsun.com', target: '_blank', rel: 'noreferrer', style: 'font-size:13.5px;' }, 'codewithrafsun.com')
      )
    );
    viewRoot.appendChild(contactStrip);

    viewRoot.appendChild(el('form', {
      class: 'surface',
      onSubmit: async (e) => {
        e.preventDefault();
        msgMount.innerHTML = '';
        const resp = await api('/api/reports', {
          method: 'POST',
          body: JSON.stringify({
            type: typeSel.value,
            title: titleIn.value.trim(),
            url: urlIn.value.trim(),
            email: emailIn.value.trim(),
            description: descIn.value.trim(),
          }),
        });
        if (!resp.ok) {
          msgMount.appendChild(el('div', { class: 'alert error' }, resp.data.error || 'Submission failed.'));
          return;
        }
        titleIn.value = '';
        urlIn.value = '';
        emailIn.value = '';
        descIn.value = '';
        msgMount.appendChild(el('div', { class: 'alert purple' },
          el('div', { style: 'margin-bottom:6px;' }, `Report ${resp.data.report.id} logged in session memory.`),
          el('a', { href: resp.data.githubIssueUrl, target: '_blank', rel: 'noreferrer', class: 'btn btn-outline btn-sm btn-rect' }, 'Open Pre-filled GitHub Issue')
        ));
        loadReports();
      },
    },
      el('div', { class: 'form-grid' },
        el('div', { class: 'field' }, el('label', {}, 'Category'), typeSel),
        el('div', { class: 'field' }, el('label', {}, 'Reply Email (optional)'), emailIn),
        el('div', { class: 'field field-full' }, el('label', {}, 'Subject / Title'), titleIn),
        el('div', { class: 'field field-full' }, el('label', {}, 'Affected URL (optional)'), urlIn),
        el('div', { class: 'field field-full' }, el('label', {}, 'Details'), descIn),
      ),
      msgMount,
      el('div', { style: 'margin-top:18px;' }, el('button', { type: 'submit', class: 'btn btn-purple' }, 'Submit Report'))
    ));
    viewRoot.appendChild(listMount);
    loadReports();
  }

  // ==========================================
  // Boot
  // ==========================================

  async function init() {
    document.getElementById('menuToggle').addEventListener('click', () => {
      sidebar.classList.add('open');
      backdrop.classList.add('open');
    });
    document.getElementById('sidebarClose').addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);
    document.getElementById('topbarCliBtn').addEventListener('click', () => navigate('cli'));
    document.getElementById('brandHomeLink').addEventListener('click', (e) => {
      e.preventDefault();
      navigate('downloader');
    });
    document.getElementById('navSearch').addEventListener('input', (e) => {
      state.navFilter = e.target.value;
      renderSidebar();
    });

    const [health, banners, plats, cfg] = await Promise.all([
      api('/api/health'),
      api('/api/banners'),
      api('/api/platforms'),
      api('/api/config'),
    ]);

    state.meta = health.data;
    state.banners = banners.data;
    state.platforms = plats.data.supportedPlatforms || [];
    state.subtitleLanguages = plats.data.subtitleLanguages || [];
    state.downloadModes = plats.data.downloadModes || [];
    state.config = cfg.data;

    const hashView = window.location.hash.replace('#', '');
    const initial = NAV_ITEMS.some((n) => n.id === hashView) ? hashView : 'downloader';
    navigate(initial);
  }

  init();
})();
