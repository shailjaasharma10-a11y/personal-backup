/* ============================================================
   Bajaj Design Platform — app.js
   ============================================================ */

(function () {
  'use strict';

  // ── State ──
  const state = {
    isGenerating: false,
    screens: [],
    prdSections: [],
    prdMarkdown: '',
    total: 0,
    current: 0,
  };

  // ── DOM ──
  const $ = (id) => document.getElementById(id);
  const dom = {
    prdInput:          $('prd-input'),
    btnGenerate:       $('btn-generate'),
    screenCountBadge:  $('screen-count-badge'),
    screenCountNum:    $('screen-count-num'),
    screensScroll:     $('screens-scroll'),
    centerEmpty:       $('center-empty'),
    generatingInd:     $('generating-indicator'),
    generatingLabel:   $('generating-label'),
    screensCountPill:  $('screens-count-pill'),
    progressFill:      $('progress-fill'),
    progressText:      $('progress-text'),
    progressPct:       $('progress-pct'),
    prdScroll:         $('prd-scroll'),
    prdEmpty:          $('prd-empty'),
    prdContent:        $('prd-content'),
    btnExportTop:      $('btn-export-pdf-top'),
    btnExportBottom:   $('btn-export-bottom'),
    toastContainer:    $('toast-container'),
    apiStatusDot:      $('api-status-dot'),
    apiStatusLabel:    $('api-status-label'),
  };

  // ── Init ──
  function init() {
    dom.btnGenerate.addEventListener('click', handleGenerate);
    dom.btnExportTop.addEventListener('click', exportPDF);
    dom.btnExportBottom.addEventListener('click', exportPDF);
    dom.prdInput.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleGenerate();
    });
    // Configure marked
    if (typeof marked !== 'undefined') {
      marked.setOptions({ breaks: true, gfm: true });
    }
  }

  // ── Generate ──
  function handleGenerate() {
    if (state.isGenerating) return;
    const prd = dom.prdInput.value.trim();
    if (!prd) {
      showToast('Please paste your PRD before generating.', 'warning');
      dom.prdInput.focus();
      return;
    }
    startGeneration(prd);
  }

  function startGeneration(prd) {
    state.isGenerating = true;
    state.screens = [];
    state.prdSections = [];
    state.prdMarkdown = '';
    state.total = 0;
    state.current = 0;

    clearScreens();
    resetPRD();
    setGeneratingUI(true);
    updateProgress(0, 0, 'Analysing PRD…');
    setApiStatus('generating', 'Generating…');

    fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prd }),
    })
      .then((res) => {
        if (!res.ok) return res.json().then((e) => { throw new Error(e.error || `HTTP ${res.status}`); });
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = '';

        function pump({ done, value }) {
          if (done) {
            if (state.isGenerating) finishGeneration();
            return;
          }
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop();

          let evt = null, data = '';
          for (const line of lines) {
            if (line.startsWith('event: '))      evt  = line.slice(7).trim();
            else if (line.startsWith('data: '))  data = line.slice(6).trim();
            else if (line === '' && evt && data) {
              dispatch(evt, data);
              evt = null; data = '';
            }
          }
          reader.read().then(pump).catch(onStreamError);
        }
        reader.read().then(pump).catch(onStreamError);
      })
      .catch(onStreamError);
  }

  function onStreamError(err) {
    console.error('Stream error:', err);
    state.isGenerating = false;
    setGeneratingUI(false);
    setApiStatus('ready', 'Ready');
    showToast(`Generation failed: ${err.message}`, 'error');
    updateProgress(0, 0, 'Generation failed');
  }

  // ── SSE Dispatcher ──
  function dispatch(event, dataStr) {
    let data;
    try { data = JSON.parse(dataStr); } catch { return; }
    switch (event) {
      case 'screen':      onScreen(data);      break;
      case 'prd_section': onPRDSection(data);  break;
      case 'complete':    onComplete(data);    break;
      case 'error':       onError(data);       break;
    }
  }

  // ── Screen event ──
  function onScreen(data) {
    const { index, total, name, format, html } = data;
    state.total = total;
    state.current = index + 1;
    state.screens.push({ index, name, format, html });

    dom.screenCountNum.textContent = total;
    dom.screenCountBadge.classList.add('visible');
    dom.screensCountPill.textContent = `${state.current} / ${total}`;
    dom.screensCountPill.classList.add('visible');

    removeSkeletonAt(index);
    renderScreen({ index, name, format, html });

    if (index + 1 < total) addSkeleton(index + 1);

    updateProgress(state.current, total, `Generated "${name}"`);
    dom.generatingLabel.textContent = `Screen ${state.current} of ${total}`;
  }

  // ── PRD Section event ──
  function onPRDSection(data) {
    state.prdSections.push(data);
    dom.prdEmpty.style.display = 'none';
    dom.prdContent.style.display = 'block';
    renderPRD();
  }

  // ── Complete event ──
  function onComplete(data) {
    state.prdMarkdown = data.prdMarkdown;
    finishGeneration();
  }

  function finishGeneration() {
    state.isGenerating = false;
    setGeneratingUI(false);
    setApiStatus('ready', 'Ready');
    updateProgress(state.total, state.total, `✓ ${state.total} screen${state.total !== 1 ? 's' : ''} generated`);
    dom.progressPct.textContent = '';
    dom.btnExportTop.disabled = false;
    dom.btnExportBottom.disabled = false;
    showToast(`${state.total} screen${state.total !== 1 ? 's' : ''} generated successfully!`, 'success');
  }

  function onError(data) {
    showToast(data.message, 'error');
  }

  // ── Render phone frame ──
  function renderScreen({ index, name, format, html }) {
    dom.centerEmpty.style.display = 'none';

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

    const wrapper = document.createElement('div');
    wrapper.className = 'phone-frame-wrapper';
    wrapper.dataset.screenIndex = index;

    wrapper.innerHTML = `
      <div class="screen-meta">
        <span class="screen-name-label">${esc(name)}</span>
        <span class="format-badge">${esc(format)}</span>
      </div>
      <div class="phone-frame">
        <!-- Side buttons -->
        <div class="phone-side-btn vol-up"></div>
        <div class="phone-side-btn vol-down"></div>
        <div class="phone-side-btn power"></div>

        <!-- Notch -->
        <div class="phone-notch-area">
          <div class="phone-notch">
            <div class="notch-speaker"></div>
            <div class="notch-cam"></div>
          </div>
        </div>

        <!-- Status bar -->
        <div class="phone-status-bar">
          <span class="status-time">${timeStr}</span>
          <div class="status-icons">
            <!-- Signal -->
            <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor" style="color:rgba(255,255,255,0.85)">
              <rect x="0" y="7" width="2.5" height="4" rx="0.5"/>
              <rect x="3.5" y="5" width="2.5" height="6" rx="0.5"/>
              <rect x="7" y="3" width="2.5" height="8" rx="0.5"/>
              <rect x="10.5" y="0" width="2.5" height="11" rx="0.5"/>
            </svg>
            <!-- WiFi -->
            <svg width="14" height="11" viewBox="0 0 14 11" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1.4" stroke-linecap="round">
              <path d="M1 4C3.5 1.5 10.5 1.5 13 4"/>
              <path d="M3 6.5C4.5 5 9.5 5 11 6.5"/>
              <path d="M5 9C5.8 8.2 8.2 8.2 9 9"/>
              <circle cx="7" cy="10.5" r="0.8" fill="rgba(255,255,255,0.85)" stroke="none"/>
            </svg>
            <!-- Battery -->
            <svg width="22" height="11" viewBox="0 0 22 11" fill="none">
              <rect x="0.5" y="0.5" width="18" height="10" rx="2.5" stroke="rgba(255,255,255,0.6)" stroke-width="1"/>
              <rect x="1.5" y="1.5" width="14" height="8" rx="1.5" fill="rgba(255,255,255,0.9)"/>
              <path d="M19.5 3.5v4c1-.5 1.5-1 1.5-2s-.5-1.5-1.5-2z" fill="rgba(255,255,255,0.5)"/>
            </svg>
          </div>
        </div>

        <!-- Screen -->
        <div class="phone-screen">
          <iframe title="${esc(name)}" sandbox="allow-scripts allow-same-origin" loading="lazy"></iframe>
        </div>

        <!-- Home bar -->
        <div class="phone-home-bar">
          <div class="phone-home-bar-inner"></div>
        </div>
      </div>
    `;

    dom.screensScroll.appendChild(wrapper);

    // Inject HTML into iframe
    const iframe = wrapper.querySelector('iframe');
    requestAnimationFrame(() => {
      try {
        const doc = iframe.contentDocument || iframe.contentWindow.document;
        doc.open();
        doc.write(html);
        doc.close();
      } catch (e) {
        iframe.srcdoc = html;
      }
    });

    wrapper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ── Skeletons ──
  const skeletons = {};

  function addSkeleton(index) {
    if (skeletons[index]) return;
    const el = document.createElement('div');
    el.className = 'phone-frame-wrapper skeleton-frame';
    el.dataset.skeletonIndex = index;
    el.innerHTML = `
      <div class="skeleton-meta">
        <div class="skel skel-name"></div>
        <div class="skel skel-badge"></div>
      </div>
      <div class="skeleton-phone">
        <div class="skeleton-screen-inner"></div>
      </div>
    `;
    dom.screensScroll.appendChild(el);
    skeletons[index] = el;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function removeSkeletonAt(index) {
    if (skeletons[index]) { skeletons[index].remove(); delete skeletons[index]; }
    const found = dom.screensScroll.querySelector(`[data-skeleton-index="${index}"]`);
    if (found) found.remove();
  }

  function clearScreens() {
    dom.screensScroll.querySelectorAll('.phone-frame-wrapper').forEach((el) => el.remove());
    Object.keys(skeletons).forEach((k) => delete skeletons[k]);
    dom.centerEmpty.style.display = 'flex';
    dom.screensCountPill.classList.remove('visible');
    dom.screensCountPill.textContent = '';
  }

  // ── PRD rendering ──
  function renderPRD() {
    const sorted = [...state.prdSections].sort((a, b) => a.index - b.index);
    const md = sorted.map((s) => s.markdown).join('\n\n---\n\n');
    if (typeof marked !== 'undefined') {
      dom.prdContent.innerHTML = marked.parse(md);
    } else {
      dom.prdContent.textContent = md;
    }
    dom.prdScroll.scrollTop = dom.prdScroll.scrollHeight;
  }

  function resetPRD() {
    dom.prdEmpty.style.display = 'flex';
    dom.prdContent.style.display = 'none';
    dom.prdContent.innerHTML = '';
    dom.btnExportTop.disabled = true;
    dom.btnExportBottom.disabled = true;
  }

  // ── Progress ──
  function updateProgress(current, total, text) {
    const pct = total > 0 ? Math.round((current / total) * 100) : 0;
    dom.progressFill.style.width = pct + '%';
    if (text) dom.progressText.textContent = text;
    dom.progressPct.textContent = total > 0 ? `${pct}%` : '';
  }

  // ── UI state ──
  function setGeneratingUI(on) {
    dom.btnGenerate.disabled = on;
    dom.btnGenerate.classList.toggle('loading', on);
    dom.btnGenerate.querySelector('.btn-label').textContent = on ? 'Generating…' : 'Generate Screens';
    dom.generatingInd.style.display = on ? 'flex' : 'none';
  }

  function setApiStatus(state, label) {
    dom.apiStatusDot.className = 'status-dot' + (state === 'generating' ? ' active' : '');
    dom.apiStatusLabel.textContent = label;
  }

  // ── Export PDF ──
  async function exportPDF() {
    if (!state.prdMarkdown && state.prdSections.length === 0) {
      showToast('No content to export yet.', 'warning');
      return;
    }
    [dom.btnExportTop, dom.btnExportBottom].forEach((b) => {
      b.disabled = true;
      b.textContent = 'Generating PDF…';
    });
    try {
      const prdMd = state.prdMarkdown || state.prdSections
        .sort((a, b) => a.index - b.index)
        .map((s) => s.markdown)
        .join('\n\n---\n\n');

      const res = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prdMarkdown: prdMd, screens: state.screens }),
      });

      if (!res.ok) {
        const e = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error(e.error);
      }

      const blob = await res.blob();
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(blob),
        download: 'bajaj-technical-prd.pdf',
      });
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('PDF exported successfully!', 'success');
    } catch (err) {
      showToast(`PDF export failed: ${err.message}`, 'error');
    } finally {
      dom.btnExportTop.disabled = false;
      dom.btnExportBottom.disabled = false;
      restoreExportButtons();
    }
  }

  function restoreExportButtons() {
    const iconSVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
    dom.btnExportTop.innerHTML    = `${iconSVG} Export PDF`;
    dom.btnExportBottom.innerHTML = `${iconSVG} Export PDF`;
  }

  // ── Toast ──
  function showToast(message, type = 'info', duration = 4000) {
    const icons = { success: '✓', error: '✕', warning: '!', info: 'i' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || 'i'}</span><span>${esc(message)}</span>`;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // ── Escape HTML ──
  function esc(str) {
    if (!str) return '';
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  init();
})();
