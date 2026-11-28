/* ==========================================================================
   SOMNIFY Interactive Charts — EEG Sleep-Stage Lab & Dream-Dashboard SVG
   ========================================================================== */

import { EEG_STAGES, DASHBOARD_NIGHTS } from './data.js?v=4';

export function initEegLab() {
  const pillsRoot = document.getElementById('eeg-stage-pills');
  const lanesRoot = document.getElementById('eeg-lanes');
  const readoutRoot = document.getElementById('eeg-readout');
  const simBtn = document.getElementById('eeg-sim-btn');

  if (!pillsRoot || !lanesRoot || !readoutRoot) return;

  let activeId = 'deep';
  let simTimer = null;

  function makeSlashSegments(stage) {
    const count = 12;
    const width = 560;
    const step = width / count;
    const amp = stage.pattern === 'shallow' ? 6 : stage.pattern === 'medium' ? 10 : 14;
    let paths = '';

    for (let i = 0; i < count; i++) {
      const x1 = 10 + i * step;
      const x2 = x1 + step * 0.62;
      const y1 = i % 2 === 0 ? 18 - amp : 18 + amp;
      const y2 = i % 2 === 0 ? 18 + amp : 18 - amp;
      paths += `<line x1="${x1.toFixed(1)}" y1="${y1}" x2="${x2.toFixed(1)}" y2="${y2}" stroke="${stage.color}" stroke-width="2.4" stroke-linecap="round" />`;
    }

    const windowBlock = stage.receptive
      ? `<rect x="${stage.id === 'deep' ? 132 : 342}" y="4" width="170" height="28" rx="6" fill="#1D4ED8" fill-opacity="0.14" stroke="#1D4ED8" stroke-opacity="0.28" stroke-width="1" />`
      : '';

    return `
      <svg class="eeg-lane-svg" viewBox="0 0 580 36" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="18" x2="580" y2="18" stroke="rgba(14,14,16,0.14)" stroke-width="1" />
        ${windowBlock}
        ${paths}
      </svg>
    `;
  }

  function render() {
    const current = EEG_STAGES.find((s) => s.id === activeId) || EEG_STAGES[2];

    pillsRoot.innerHTML = EEG_STAGES.map(
      (s) => `
      <button type="button" class="stage-pill ${s.id === activeId ? 'is-active' : ''}" data-stage="${s.id}">
        ${s.label}${s.receptive ? ' •' : ''}
      </button>
    `
    ).join('');

    lanesRoot.innerHTML = EEG_STAGES.map(
      (s) => `
      <div class="eeg-lane ${s.id === activeId ? 'is-highlighted' : ''} ${s.receptive ? 'is-receptive' : ''}" data-lane="${s.id}">
        <span class="eeg-lane-label" style="color:${s.color}">${s.label}</span>
        <div class="eeg-lane-track">${makeSlashSegments(s)}</div>
        <span class="receptive-window-badge">${s.badge}</span>
      </div>
    `
    ).join('');

    readoutRoot.innerHTML = `
      <div class="readout-cell">
        <span>Active Stage</span>
        <strong style="color:${current.color}">${current.label}</strong>
      </div>
      <div class="readout-cell">
        <span>EEG Signature</span>
        <strong>${current.freq}</strong>
      </div>
      <div class="readout-cell">
        <span>Acoustic Output</span>
        <strong>${current.db}</strong>
      </div>
      <div class="readout-cell">
        <span>Playback Mode</span>
        <strong>${current.playbackState}</strong>
      </div>
    `;

    const descEl = document.getElementById('eeg-stage-desc');
    if (descEl) descEl.textContent = current.description;
  }

  pillsRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-stage]');
    if (!btn) return;
    stopSim();
    activeId = btn.dataset.stage;
    render();
  });

  lanesRoot.addEventListener('click', (e) => {
    const lane = e.target.closest('[data-lane]');
    if (!lane) return;
    stopSim();
    activeId = lane.dataset.lane;
    render();
  });

  function stopSim() {
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
      if (simBtn) simBtn.textContent = 'Simulate Sleep Cycle';
    }
  }

  if (simBtn) {
    simBtn.addEventListener('click', () => {
      if (simTimer) {
        stopSim();
        return;
      }
      simBtn.textContent = 'Pause Cycle Sim';
      const order = ['awake', 'light', 'deep', 'rem'];
      let idx = Math.max(0, order.indexOf(activeId));
      simTimer = setInterval(() => {
        idx = (idx + 1) % order.length;
        activeId = order[idx];
        render();
      }, 2100);
    });
  }

  render();
}

export function initDreamDashboard() {
  const switcher = document.getElementById('deck-switcher');
  const clockEl = document.getElementById('dashboard-clock');
  const svgEl = document.getElementById('dashboard-chart-svg');
  const inspectorEl = document.getElementById('hour-inspector-text');
  const syncBtn = document.getElementById('sync-orb-btn');

  if (!switcher || !svgEl || !inspectorEl) return;

  let currentNightKey = 'chem';
  let activeHourIndex = 2;

  function renderChart() {
    const night = DASHBOARD_NIGHTS[currentNightKey];
    const pts = night.points;

    if (clockEl) clockEl.textContent = night.clock;

    switcher.innerHTML = Object.values(DASHBOARD_NIGHTS)
      .map(
        (n) => `
      <button type="button" class="deck-btn ${n.id === currentNightKey ? 'is-active' : ''}" data-night="${n.id}">
        ${n.label}
      </button>
    `
      )
      .join('');

    const W = 500;
    const H = 220;
    const padL = 42;
    const padR = 20;
    const padT = 16;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xAt = (i) => padL + (i / (pts.length - 1)) * plotW;
    const yAt = (pct) => padT + plotH - (pct / 100) * plotH;

    const depthLine = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(p.depth)}`).join(' ');
    const depthArea = `${depthLine} L ${xAt(pts.length - 1)} ${yAt(0)} L ${xAt(0)} ${yAt(0)} Z`;

    const absLine = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(p.absorption)}`).join(' ');
    const absArea = `${absLine} L ${xAt(pts.length - 1)} ${yAt(0)} L ${xAt(0)} ${yAt(0)} Z`;

    const gridLines = [0, 20, 40, 60, 80, 100]
      .map((val) => {
        const y = yAt(val);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(14,14,16,0.09)" stroke-width="1" />
          <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10" fill="#71717A">${val}%</text>
        `;
      })
      .join('');

    const hourNodes = pts
      .map((p, i) => {
        const x = xAt(i);
        const isSel = i === activeHourIndex;
        return `
          <g class="chart-hour-node" data-hour-idx="${i}" style="cursor:pointer;">
            <line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + plotH}" stroke="${isSel ? '#1D4ED8' : 'transparent'}" stroke-width="1.5" stroke-dasharray="3 3" />
            <circle cx="${x}" cy="${yAt(p.depth)}" r="${isSel ? 6 : 4}" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="2" />
            <circle cx="${x}" cy="${yAt(p.absorption)}" r="${isSel ? 6 : 4}" fill="#0E0E10" stroke="#FFFFFF" stroke-width="2" />
            <rect x="${x - 24}" y="${padT}" width="48" height="${plotH + 28}" fill="transparent" />
            <text x="${x}" y="${H - 10}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="${isSel ? '700' : '500'}" fill="${isSel ? '#1D4ED8' : '#0E0E10'}">${p.hour}</text>
          </g>
        `;
      })
      .join('');

    svgEl.innerHTML = `
      ${gridLines}
      <path d="${depthArea}" fill="#1D4ED8" fill-opacity="0.18" />
      <path d="${absArea}" fill="#0E0E10" fill-opacity="0.12" />
      <path d="${depthLine}" fill="none" stroke="#1D4ED8" stroke-width="2.5" stroke-linejoin="round" />
      <path d="${absLine}" fill="none" stroke="#0E0E10" stroke-width="2.2" stroke-linejoin="round" />
      ${hourNodes}
    `;

    const p = pts[activeHourIndex];
    inspectorEl.innerHTML = `
      <div class="mono-num" style="font-size:0.72rem;color:var(--accent);font-weight:600;">
        ${p.hour}:00 • ${p.stage.toUpperCase()} • DEPTH ${p.depth}% / ABSORPTION ${p.absorption}%
      </div>
      <strong style="display:block;font-family:var(--font-display);font-size:0.98rem;margin-top:0.18rem;">
        ${p.topic}
      </strong>
      <p style="margin:0.2rem 0 0;font-size:0.82rem;color:var(--ink-secondary);">${p.note}</p>
    `;
  }

  switcher.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-night]');
    if (!btn) return;
    currentNightKey = btn.dataset.night;
    activeHourIndex = 2;
    renderChart();
  });

  svgEl.addEventListener('click', (e) => {
    const node = e.target.closest('[data-hour-idx]');
    if (!node) return;
    activeHourIndex = Number(node.dataset.hourIdx);
    renderChart();
  });

  if (syncBtn) {
    syncBtn.addEventListener('click', () => {
      const keys = Object.keys(DASHBOARD_NIGHTS);
      const nextIdx = (keys.indexOf(currentNightKey) + 1) % keys.length;
      currentNightKey = keys[nextIdx];
      activeHourIndex = 2;
      renderChart();
    });
  }

  renderChart();
}
