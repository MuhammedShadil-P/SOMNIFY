/* ==========================================================================
   SOMNIFY Interactive Charts — Simulated Sleep Dashboard Demo & Dream-Dashboard
   ========================================================================== */

import { SLEEP_SCENARIOS, DASHBOARD_NIGHTS } from './data.js?v=18';

export function initSimulatedSleepDemo() {
  const root = document.getElementById('sleep-demo-root');
  if (!root) return;

  let scenarioKey = 'exam';
  let scrubIndex = 2;
  let simTimer = null;

  function stopAutoPlay() {
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
    }
  }

  function render() {
    const scenario = SLEEP_SCENARIOS[scenarioKey] || SLEEP_SCENARIOS.exam;
    const points = scenario.hypnogram;
    const activePt = points[scrubIndex] || points[0];

    const W = 620;
    const H = 228;
    const padL = 62;
    const padR = 22;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xAt = (i) => padL + (i / (points.length - 1)) * plotW;
    // Level 3 = AWAKE (top), 2 = REM, 1 = LIGHT, 0 = DEEP (bottom)
    const yStage = (lvl) => padT + ((3 - lvl) / 3) * plotH;
    const yAbs = (pct) => padT + plotH - (pct / 100) * plotH;

    const stagesRows = [
      { label: 'AWAKE', lvl: 3, color: '#76726A' },
      { label: 'REM', lvl: 2, color: '#3B82F6' },
      { label: 'LIGHT', lvl: 1, color: '#94A3B8' },
      { label: 'DEEP', lvl: 0, color: '#1D4ED8' },
    ];

    const gridSvg = stagesRows
      .map((row) => {
        const y = yStage(row.lvl);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="0.12" stroke-width="1" />
          <text x="${padL - 10}" y="${y + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" fill="${row.color}">${row.label}</text>
        `;
      })
      .join('');

    const receptiveBands = points
      .map((pt, i) => {
        if (!pt.playback) return '';
        const x = xAt(i);
        const bw = plotW / (points.length - 1);
        return `<rect x="${x - bw * 0.42}" y="${padT - 6}" width="${bw * 0.84}" height="${plotH + 12}" rx="8" fill="#3B82F6" fill-opacity="0.12" stroke="#3B82F6" stroke-opacity="0.24" stroke-width="1" />`;
      })
      .join('');

    const stagePath = points
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yStage(pt.level)}`)
      .join(' ');

    const absPath = points
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAbs(pt.absorption)}`)
      .join(' ');

    const activeX = xAt(scrubIndex);

    const nodesSvg = points
      .map((pt, i) => {
        const x = xAt(i);
        const y = yStage(pt.level);
        const isSel = i === scrubIndex;
        return `
          <g class="sleep-node" data-scrub-idx="${i}" style="cursor:pointer;">
            <circle cx="${x}" cy="${y}" r="${isSel ? 7 : 4.5}" fill="${pt.playback ? '#3B82F6' : '#E8B84B'}" stroke="#FFFFFF" stroke-width="2" />
            <rect x="${x - 22}" y="${padT - 8}" width="44" height="${plotH + 34}" fill="transparent" />
            <text x="${x}" y="${H - 10}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="${isSel ? '700' : '500'}" fill="${isSel ? '#3B82F6' : 'currentColor'}" fill-opacity="${isSel ? '1' : '0.68'}">${pt.time}</text>
          </g>
        `;
      })
      .join('');

    root.innerHTML = `
      <div class="sleep-demo-disclaimer" role="note">
        <span class="disclaimer-pill">SIMULATED DEMO</span>
        <span>Simulated Interactive Demo — Sample data for preview purposes only; not actual measured EEG or medical data.</span>
      </div>

      <div class="sleep-demo-header">
        <div>
          <div class="section-kicker">INTERACTIVE SLEEP TELEMETRY PREVIEW</div>
          <h3 class="display-md" style="margin-bottom:0.3rem;">Simulated Sleep Dashboard Demo</h3>
          <p class="sleep-demo-sub">${scenario.subtitle}</p>
        </div>
        <div class="sleep-scenario-tabs" role="group" aria-label="Choose simulated sleep night scenario">
          ${Object.values(SLEEP_SCENARIOS)
            .map(
              (sc) => `
            <button type="button" class="stage-pill ${sc.id === scenarioKey ? 'is-active' : ''}" data-scenario="${sc.id}">
              ${sc.label}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="sleep-env-strip">
        <div class="sleep-env-pill">
          <span>Session Duration</span>
          <strong class="mono-num">${scenario.totalSleep} • ${scenario.receptiveMinutes}</strong>
        </div>
        <div class="sleep-env-pill">
          <span>Sound &amp; Environment</span>
          <strong class="mono-num">${scenario.ambientDb} • ${scenario.playbackDb}</strong>
        </div>
        <div class="sleep-env-pill">
          <span>Active Study Deck</span>
          <strong>${scenario.activeTrack}</strong>
        </div>
      </div>

      <div class="sleep-hypno-box">
        <div class="sleep-hypno-legend">
          <span class="legend-chip"><i style="background:#1D4ED8"></i>Sleep Stage Cycle</span>
          <span class="legend-chip"><i style="background:#10B981"></i>Recall Absorption Curve</span>
          <span class="legend-chip"><i style="background:rgba(59,130,246,0.35)"></i>Receptive Playback Window</span>
        </div>
        <svg class="sleep-hypno-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Simulated sleep stage hypnogram from 23:00 to 07:00">
          ${gridSvg}
          ${receptiveBands}
          <line x1="${activeX}" y1="${padT - 8}" x2="${activeX}" y2="${padT + plotH + 6}" stroke="#E8B84B" stroke-width="2" stroke-dasharray="4 3" />
          <path d="${absPath}" fill="none" stroke="#10B981" stroke-width="2.2" stroke-dasharray="5 4" />
          <path d="${stagePath}" fill="none" stroke="#3B82F6" stroke-width="2.8" stroke-linejoin="round" />
          ${nodesSvg}
        </svg>

        <div class="sleep-scrubber-bar">
          <label for="sleep-night-scrubber" class="mono-num">
            Night Scrubber: <strong>${activePt.time}</strong>
          </label>
          <input
            type="range"
            id="sleep-night-scrubber"
            min="0"
            max="${points.length - 1}"
            value="${scrubIndex}"
            aria-label="Scrub simulated night timeline"
          />
          <button type="button" class="btn btn--dark btn--sm" id="sleep-demo-play-btn">
            ${simTimer ? 'Pause Night' : 'Play Night'}
          </button>
        </div>
      </div>

      <div class="eeg-readout">
        <div class="readout-cell">
          <span>Selected Time</span>
          <strong class="mono-num">${activePt.time}</strong>
        </div>
        <div class="readout-cell">
          <span>Simulated Stage</span>
          <strong>${activePt.stage}</strong>
        </div>
        <div class="readout-cell">
          <span>Playback State</span>
          <strong style="color:${activePt.playback ? '#3B82F6' : 'var(--ink-muted)'}">${activePt.audio}</strong>
        </div>
        <div class="readout-cell">
          <span>Overnight Absorption</span>
          <strong class="mono-num" style="color:#10B981">${activePt.absorption}%</strong>
        </div>
      </div>

      <p class="sleep-step-note">${activePt.note}</p>

      <div class="morning-summary-card">
        <div>
          <span class="section-kicker" style="margin-bottom:0.2rem;">MORNING SUMMARY CARD</span>
          <strong style="font-family:var(--font-display);font-size:1.05rem;">${scenario.absorptionGain}</strong>
          <p style="margin:0.35rem 0 0;font-size:0.86rem;color:var(--ink-secondary);line-height:1.5;">
            ${scenario.morningSummary}
          </p>
        </div>
        <div class="morning-badge mono-num">07:00 READY</div>
      </div>
    `;
  }

  root.addEventListener('click', (e) => {
    const scenarioBtn = e.target.closest('[data-scenario]');
    if (scenarioBtn) {
      stopAutoPlay();
      scenarioKey = scenarioBtn.dataset.scenario;
      scrubIndex = 2;
      render();
      return;
    }

    const node = e.target.closest('[data-scrub-idx]');
    if (node) {
      stopAutoPlay();
      scrubIndex = Number(node.dataset.scrubIdx);
      render();
      return;
    }

    if (e.target.id === 'sleep-demo-play-btn') {
      if (simTimer) {
        stopAutoPlay();
        render();
        return;
      }
      const totalPts = (SLEEP_SCENARIOS[scenarioKey] || SLEEP_SCENARIOS.exam).hypnogram.length;
      simTimer = setInterval(() => {
        scrubIndex = (scrubIndex + 1) % totalPts;
        render();
      }, 1500);
      render();
    }
  });

  root.addEventListener('input', (e) => {
    if (e.target.id === 'sleep-night-scrubber') {
      stopAutoPlay();
      scrubIndex = Number(e.target.value);
      render();
    }
  });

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
