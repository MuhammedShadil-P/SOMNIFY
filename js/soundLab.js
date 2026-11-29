/* ==========================================================================
   SOMNIFY Live Sound Lab (#demo) — Procedural Web Audio Engine & Visualizer
   - 8 layerable real-time procedural soundscapes (zero external MP3 lag)
   - Sleep-Sync Nocturnal low-pass filter + subtle 3 Hz delta pulse
   - 60fps AnalyserNode waveform/spectrum canvas with spatial cursor panning
   - Automatically suspends AudioContext & stops rAF when paused/hidden/left
   ========================================================================== */

const SOUND_NODES = [
  {
    id: 'rain',
    name: 'Rain',
    desc: 'Soft rainfall & fine droplet shimmer',
    color: '#3B82F6',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 19v2"/><path d="M12 17v4"/><path d="M16 19v2"/></svg>`,
  },
  {
    id: 'ocean',
    name: 'Ocean',
    desc: 'Slow rhythmic rolling surf swells',
    color: '#06B6D4',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>`,
  },
  {
    id: 'forest',
    name: 'Forest',
    desc: 'Canopy leaves, night insects & calls',
    color: '#10B981',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-5 7h3l-4 7h12l-4-7h3Z"/><path d="M12 17v4"/></svg>`,
  },
  {
    id: 'wind',
    name: 'Wind',
    desc: 'Sweeping atmospheric midnight breeze',
    color: '#60A5FA',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>`,
  },
  {
    id: 'fire',
    name: 'Fire',
    desc: 'Warm hearth crackle & deep ember glow',
    color: '#F59E0B',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  },
  {
    id: 'white',
    name: 'White Noise',
    desc: 'Clean acoustic room-masking bed',
    color: '#94A3B8',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h2"/><path d="M6 8v8"/><path d="M10 4v16"/><path d="M14 7v10"/><path d="M18 5v14"/><path d="M22 12h-2"/></svg>`,
  },
  {
    id: 'thunder',
    name: 'Thunder',
    desc: 'Distant rolling storm & soft swells',
    color: '#8B5CF6',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg>`,
  },
  {
    id: 'night',
    name: 'Night Ambience',
    desc: 'Crickets, calm air & nocturnal drone',
    color: '#6366F1',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4"/><path d="M21 5h-4"/></svg>`,
  },
];

const SOUND_PRESETS = [
  {
    id: 'midnight-rain-fire',
    label: 'Midnight Rain & Fire',
    levels: { rain: 65, fire: 45, thunder: 20 },
  },
  {
    id: 'deep-forest-night',
    label: 'Deep Forest Night',
    levels: { forest: 70, wind: 35, night: 50 },
  },
  {
    id: 'coastal-breeze',
    label: 'Coastal Breeze',
    levels: { ocean: 75, wind: 40 },
  },
  {
    id: 'pure-focus-mask',
    label: 'Pure Focus Mask',
    levels: { white: 55, rain: 30 },
  },
];

function buildNoiseBuffers(ctx, seconds = 3) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);

  const white = ctx.createBuffer(1, len, sr);
  const pink = ctx.createBuffer(1, len, sr);
  const brown = ctx.createBuffer(1, len, sr);
  const crackle = ctx.createBuffer(1, len, sr);

  const wData = white.getChannelData(0);
  const pData = pink.getChannelData(0);
  const bData = brown.getChannelData(0);
  const cData = crackle.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  let lastBrown = 0;

  for (let i = 0; i < len; i += 1) {
    const u = Math.random() * 2 - 1;
    wData[i] = u * 0.45;

    // Paul Kellet pink noise filter
    b0 = 0.99886 * b0 + u * 0.0555179;
    b1 = 0.99332 * b1 + u * 0.0750759;
    b2 = 0.96900 * b2 + u * 0.1538520;
    b3 = 0.86650 * b3 + u * 0.3104856;
    b4 = 0.55000 * b4 + u * 0.5329522;
    b5 = -0.7616 * b5 - u * 0.0168980;
    pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + u * 0.5362) * 0.055;
    b6 = u * 0.115926;

    // Softly leaking brown noise
    lastBrown = (lastBrown + 0.02 * u) / 1.02;
    bData[i] = lastBrown * 2.2;

    // Sparse stochastic fire crackle impulses
    const p = Math.random();
    if (p > 0.9986) {
      cData[i] = (Math.random() * 0.85 + 0.15) * (Math.random() > 0.5 ? 1 : -1);
    } else if (i > 0) {
      cData[i] = cData[i - 1] * 0.82;
    }
  }

  // Smooth loop seam at boundaries
  const fade = Math.min(2048, Math.floor(len * 0.04));
  for (let i = 0; i < fade; i += 1) {
    const k = i / fade;
    for (const arr of [wData, pData, bData, cData]) {
      const tailIdx = len - fade + i;
      arr[i] = arr[i] * k + arr[tailIdx] * (1 - k);
    }
  }

  return { white, pink, brown, crackle };
}

export function initSoundLab(showToast) {
  const root = document.getElementById('sound-lab-root');
  if (!root) return null;

  const volumes = Object.fromEntries(SOUND_NODES.map((n) => [n.id, 0]));
  let activePresetId = '';
  let masterVolume = 75;
  let sleepSyncMode = 'daytime'; // 'daytime' | 'sleep-sync'
  let isPlaying = false;
  let isViewActive = false;
  let destroyed = false;

  // Spatial XY control on visualizer (-1..+1)
  let spatialX = 0; // Left/Right pan
  let spatialY = 0; // Air brightness modulation
  let pointerDraggingCanvas = false;

  // Lazy Web Audio graph state
  let audioCtx = null;
  let engine = null;
  let suspendTimer = null;
  let eventTimer = null;
  let rafId = null;
  let phaseClock = 0;

  root.innerHTML = `
    <div class="sound-lab-shell" id="sound-lab-shell" data-playing="false">
      <!-- Top Control & Presets Bar -->
      <div class="sound-lab-controls panel-card">
        <div class="sound-lab-top-row">
          <div class="sound-lab-transport">
            <button type="button" class="btn btn--yellow sound-play-btn" id="sound-play-btn" aria-pressed="false">
              <span class="sound-play-icon" id="sound-play-icon" aria-hidden="true">▶</span>
              <span id="sound-play-label">Play Mix</span>
            </button>
            <button type="button" class="btn btn--outline btn--sm" id="sound-reset-btn">Reset Mix</button>
            <span class="sound-status-pill" id="sound-status-pill">
              <span class="sound-status-dot" aria-hidden="true"></span>
              <span id="sound-status-text">Ready • 0 Active Layers</span>
            </span>
          </div>

          <div class="sound-master-vol">
            <label for="sound-master-slider" class="sound-ctrl-label">
              Master <span class="mono-num" id="sound-master-val">${masterVolume}%</span>
            </label>
            <input
              type="range"
              id="sound-master-slider"
              class="sound-range sound-range--master"
              min="0"
              max="100"
              value="${masterVolume}"
              aria-label="Master Volume"
            />
          </div>
        </div>

        <div class="sound-sub-bar">
          <div class="sound-presets-group">
            <span class="sound-group-kicker">CURATED PRESETS</span>
            <div class="sound-presets-row" id="sound-presets-row" role="group" aria-label="Curated Soundscape Presets">
              ${SOUND_PRESETS.map(
                (p) => `
                <button type="button" class="sound-preset-btn" data-preset="${p.id}">
                  ${p.label}
                </button>
              `
              ).join('')}
            </div>
          </div>

          <div class="sound-sync-group">
            <span class="sound-group-kicker">ACOUSTIC RESPONSE MODE</span>
            <div class="sound-sync-tabs" role="tablist" aria-label="Acoustic Response Mode">
              <button type="button" class="sound-sync-btn is-active" data-sync-mode="daytime" role="tab" aria-selected="true">
                Daytime Clarity
              </button>
              <button type="button" class="sound-sync-btn" data-sync-mode="sleep-sync" role="tab" aria-selected="false">
                Sleep-Sync Nocturnal
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Interactive 60fps Canvas Visualizer & Spatial Pan Stage -->
      <div class="sound-viz-card panel-card">
        <div class="sound-viz-head">
          <div>
            <span class="sound-group-kicker">REAL-TIME ANALYSER &amp; SPATIAL FIELD</span>
            <strong class="sound-viz-sub" id="sound-sync-readout">
              Full-Spectrum Clarity • 20 Hz – 18 kHz
            </strong>
          </div>
          <div class="sound-spatial-badge mono-num" id="sound-spatial-badge">
            Spatial Pan: Center
          </div>
        </div>
        <div class="sound-canvas-wrap" id="sound-canvas-wrap">
          <canvas id="sound-lab-canvas" class="sound-lab-canvas" aria-label="Live soundscape waveform visualizer"></canvas>
          <div class="sound-spatial-reticle" id="sound-spatial-reticle" aria-hidden="true"></div>
          <span class="sound-canvas-hint" id="sound-canvas-hint">
            Move or drag across waveform to pan stereo field &amp; air warmth
          </span>
        </div>
      </div>

      <!-- 8 Layerable Procedural Soundscape Nodes -->
      <div class="sound-nodes-grid" id="sound-nodes-grid" role="group" aria-label="8 Layerable Soundscape Nodes">
        ${SOUND_NODES.map(
          (node) => `
          <article class="sound-node-card" data-node="${node.id}" data-active="false" style="--node-accent: ${node.color};">
            <div class="sound-node-top">
              <button
                type="button"
                class="sound-node-toggle"
                data-toggle-node="${node.id}"
                aria-pressed="false"
                aria-label="Toggle ${node.name} sound layer"
              >
                <span class="sound-node-halo" aria-hidden="true"></span>
                <span class="sound-node-icon" aria-hidden="true">${node.icon}</span>
              </button>
              <div class="sound-node-info">
                <strong>${node.name}</strong>
                <span>${node.desc}</span>
              </div>
              <span class="sound-node-pct mono-num" id="sound-pct-${node.id}">0%</span>
            </div>
            <div class="sound-node-slider-row">
              <input
                type="range"
                class="sound-range sound-node-slider"
                data-slider-node="${node.id}"
                min="0"
                max="100"
                value="0"
                aria-label="${node.name} volume percentage"
              />
            </div>
          </article>
        `
        ).join('')}
      </div>
    </div>
  `;

  const shellEl = document.getElementById('sound-lab-shell');
  const playBtn = document.getElementById('sound-play-btn');
  const playIcon = document.getElementById('sound-play-icon');
  const playLabel = document.getElementById('sound-play-label');
  const resetBtn = document.getElementById('sound-reset-btn');
  const statusText = document.getElementById('sound-status-text');
  const masterSlider = document.getElementById('sound-master-slider');
  const masterVal = document.getElementById('sound-master-val');
  const presetsRow = document.getElementById('sound-presets-row');
  const syncTabs = root.querySelectorAll('[data-sync-mode]');
  const syncReadout = document.getElementById('sound-sync-readout');
  const spatialBadge = document.getElementById('sound-spatial-badge');
  const canvasWrap = document.getElementById('sound-canvas-wrap');
  const canvas = document.getElementById('sound-lab-canvas');
  const reticle = document.getElementById('sound-spatial-reticle');
  const ctx2d = canvas?.getContext('2d', { alpha: true });

  function getActiveNodes() {
    return SOUND_NODES.filter((n) => volumes[n.id] > 0);
  }

  function getDominantColor() {
    let best = SOUND_NODES[0];
    let bestVol = -1;
    for (const node of SOUND_NODES) {
      if (volumes[node.id] > bestVol && volumes[node.id] > 0) {
        bestVol = volumes[node.id];
        best = node;
      }
    }
    if (bestVol <= 0) {
      return document.documentElement.getAttribute('data-theme') === 'light' ? '#1D4ED8' : '#3B82F6';
    }
    return best.color;
  }

  function createLoop(buffer, rate = 1) {
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.playbackRate.value = rate;
    src.start();
    return src;
  }

  function ensureAudioEngine() {
    if (engine) return engine;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    audioCtx = new AudioCtx();
    const buffers = buildNoiseBuffers(audioCtx, 3);

    const mixBus = audioCtx.createGain();
    mixBus.gain.value = 1;

    const panner = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
    const sleepFilter = audioCtx.createBiquadFilter();
    sleepFilter.type = 'lowpass';
    sleepFilter.frequency.value = sleepSyncMode === 'sleep-sync' ? 920 : 18000;
    sleepFilter.Q.value = 0.7;

    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.0001;

    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.84;

    if (panner) {
      mixBus.connect(panner);
      panner.connect(sleepFilter);
    } else {
      mixBus.connect(sleepFilter);
    }
    sleepFilter.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);

    // Subtle 3 Hz delta-wave pulse bus for Sleep-Sync mode
    const deltaCarrier = audioCtx.createOscillator();
    deltaCarrier.type = 'sine';
    deltaCarrier.frequency.value = 136.1;
    const deltaModGain = audioCtx.createGain();
    deltaModGain.gain.value = 0.5;
    const deltaLfo = audioCtx.createOscillator();
    deltaLfo.type = 'sine';
    deltaLfo.frequency.value = 3;
    const deltaLfoDepth = audioCtx.createGain();
    deltaLfoDepth.gain.value = 0.45;
    const deltaMaster = audioCtx.createGain();
    deltaMaster.gain.value = 0;

    deltaLfo.connect(deltaLfoDepth);
    deltaLfoDepth.connect(deltaModGain.gain);
    deltaCarrier.connect(deltaModGain);
    deltaModGain.connect(deltaMaster);
    deltaMaster.connect(masterGain);
    deltaCarrier.start();
    deltaLfo.start();

    const nodeGains = {};

    // 1. RAIN: pink noise + 1400 Hz bandpass + 4500 Hz droplet high-shelf
    {
      const g = audioCtx.createGain();
      g.gain.value = 0;
      const src = createLoop(buffers.pink, 1);
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1350;
      bp.Q.value = 0.55;
      const shelf = audioCtx.createBiquadFilter();
      shelf.type = 'highshelf';
      shelf.frequency.value = 3800;
      shelf.gain.value = 4;
      src.connect(bp);
      bp.connect(shelf);
      shelf.connect(g);
      g.connect(mixBus);
      nodeGains.rain = g;
    }

    // 2. OCEAN: brown/pink surf swept by 0.11 Hz wave LFO
    {
      const g = audioCtx.createGain();
      g.gain.value = 0;
      const src = createLoop(buffers.brown, 0.92);
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 360;
      lp.Q.value = 1.1;
      const swellGain = audioCtx.createGain();
      swellGain.gain.value = 0.65;
      const waveLfo = audioCtx.createOscillator();
      waveLfo.type = 'sine';
      waveLfo.frequency.value = 0.11;
      const waveFreqAmt = audioCtx.createGain();
      waveFreqAmt.gain.value = 260;
      const waveAmpAmt = audioCtx.createGain();
      waveAmpAmt.gain.value = 0.35;

      waveLfo.connect(waveFreqAmt);
      waveFreqAmt.connect(lp.frequency);
      waveLfo.connect(waveAmpAmt);
      waveAmpAmt.connect(swellGain.gain);

      src.connect(lp);
      lp.connect(swellGain);
      swellGain.connect(g);
      g.connect(mixBus);
      waveLfo.start();
      nodeGains.ocean = g;
    }

    // 3. FOREST: leafy high-band shimmer modulated slowly + gentle canopy bed
    {
      const g = audioCtx.createGain();
      g.gain.value = 0;
      const src = createLoop(buffers.pink, 1.05);
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2100;
      bp.Q.value = 1.4;
      const rustleLfo = audioCtx.createOscillator();
      rustleLfo.type = 'sine';
      rustleLfo.frequency.value = 0.22;
      const rustleDepth = audioCtx.createGain();
      rustleDepth.gain.value = 650;
      rustleLfo.connect(rustleDepth);
      rustleDepth.connect(bp.frequency);

      const bed = createLoop(buffers.brown, 0.8);
      const bedLp = audioCtx.createBiquadFilter();
      bedLp.type = 'lowpass';
      bedLp.frequency.value = 240;
      const bedGain = audioCtx.createGain();
      bedGain.gain.value = 0.35;

      src.connect(bp);
      bp.connect(g);
      bed.connect(bedLp);
      bedLp.connect(bedGain);
      bedGain.connect(g);
      g.connect(mixBus);
      rustleLfo.start();
      nodeGains.forest = g;
    }

    // 4. WIND: resonant sweeping bandpass over pink noise
    {
      const g = audioCtx.createGain();
      g.gain.value = 0;
      const src = createLoop(buffers.pink, 0.96);
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 520;
      bp.Q.value = 2.8;
      const windLfo = audioCtx.createOscillator();
      windLfo.type = 'sine';
      windLfo.frequency.value = 0.14;
      const windDepth = audioCtx.createGain();
      windDepth.gain.value = 260;
      windLfo.connect(windDepth);
      windDepth.connect(bp.frequency);
      src.connect(bp);
      bp.connect(g);
      g.connect(mixBus);
      windLfo.start();
      nodeGains.wind = g;
    }

    // 5. FIRE: warm ember brown rumble + high crackle impulses
    {
      const g = audioCtx.createGain();
      g.gain.value = 0;
      const ember = createLoop(buffers.brown, 1);
      const emberLp = audioCtx.createBiquadFilter();
      emberLp.type = 'lowpass';
      emberLp.frequency.value = 280;
      const emberGain = audioCtx.createGain();
      emberGain.gain.value = 0.85;

      const sparks = createLoop(buffers.crackle, 1.04);
      const sparkBp = audioCtx.createBiquadFilter();
      sparkBp.type = 'bandpass';
      sparkBp.frequency.value = 2900;
      sparkBp.Q.value = 1.6;
      const sparkGain = audioCtx.createGain();
      sparkGain.gain.value = 0.72;

      ember.connect(emberLp);
      emberLp.connect(emberGain);
      emberGain.connect(g);
      sparks.connect(sparkBp);
      sparkBp.connect(sparkGain);
      sparkGain.connect(g);
      g.connect(mixBus);
      nodeGains.fire = g;
    }

    // 6. WHITE NOISE: crisp yet soft ear-safe 9.2 kHz lowpass
    {
      const g = audioCtx.createGain();
      g.gain.value = 0;
      const src = createLoop(buffers.white, 1);
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 9200;
      src.connect(lp);
      lp.connect(g);
      g.connect(mixBus);
      nodeGains.white = g;
    }

    // 7. THUNDER: deep continuous storm rumble (plus scheduled storm swells)
    {
      const g = audioCtx.createGain();
      g.gain.value = 0;
      const rumble = createLoop(buffers.brown, 0.65);
      const rumbleLp = audioCtx.createBiquadFilter();
      rumbleLp.type = 'lowpass';
      rumbleLp.frequency.value = 130;
      rumble.connect(rumbleLp);
      rumbleLp.connect(g);
      g.connect(mixBus);
      nodeGains.thunder = g;
    }

    // 8. NIGHT AMBIENCE: calm 108 Hz drone + soft evening air bed
    {
      const g = audioCtx.createGain();
      g.gain.value = 0;
      const drone = audioCtx.createOscillator();
      drone.type = 'sine';
      drone.frequency.value = 108;
      const droneGain = audioCtx.createGain();
      droneGain.gain.value = 0.085;
      const air = createLoop(buffers.pink, 0.84);
      const airBp = audioCtx.createBiquadFilter();
      airBp.type = 'bandpass';
      airBp.frequency.value = 420;
      airBp.Q.value = 1.2;
      const airGain = audioCtx.createGain();
      airGain.gain.value = 0.55;

      drone.connect(droneGain);
      droneGain.connect(g);
      air.connect(airBp);
      airBp.connect(airGain);
      airGain.connect(g);
      g.connect(mixBus);
      drone.start();
      nodeGains.night = g;
    }

    engine = {
      mixBus,
      panner,
      sleepFilter,
      masterGain,
      analyser,
      deltaMaster,
      nodeGains,
      buffers,
      freqData: new Uint8Array(analyser.frequencyBinCount),
      timeData: new Uint8Array(analyser.fftSize),
    };

    return engine;
  }

  // Trigger subtle organic forest crickets / distant thunder swells while active
  function triggerAmbientDetails() {
    if (!audioCtx || !engine || !isPlaying || document.hidden) return;
    const now = audioCtx.currentTime;

    if (volumes.forest > 0 && Math.random() < 0.72) {
      const chirp = audioCtx.createOscillator();
      chirp.type = 'sine';
      chirp.frequency.setValueAtTime(3950 + Math.random() * 550, now);
      const cg = audioCtx.createGain();
      const peak = 0.014 * (volumes.forest / 100);
      cg.gain.setValueAtTime(0.0001, now);
      cg.gain.exponentialRampToValueAtTime(Math.max(0.0005, peak), now + 0.04);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      chirp.connect(cg);
      cg.connect(engine.mixBus);
      chirp.start(now);
      chirp.stop(now + 0.26);
    }

    if (volumes.night > 0 && Math.random() < 0.8) {
      const pulse = audioCtx.createOscillator();
      pulse.type = 'triangle';
      pulse.frequency.setValueAtTime(4320 + Math.random() * 220, now + 0.15);
      const ng = audioCtx.createGain();
      const peak = 0.009 * (volumes.night / 100);
      ng.gain.setValueAtTime(0.0001, now + 0.15);
      ng.gain.exponentialRampToValueAtTime(Math.max(0.0005, peak), now + 0.21);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      pulse.connect(ng);
      ng.connect(engine.mixBus);
      pulse.start(now + 0.15);
      pulse.stop(now + 0.58);
    }

    if (volumes.thunder > 0 && Math.random() < 0.45) {
      const burst = audioCtx.createBufferSource();
      burst.buffer = engine.buffers.brown;
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(160, now);
      lp.frequency.exponentialRampToValueAtTime(58, now + 2.4);
      const tg = audioCtx.createGain();
      const peak = 0.48 * (volumes.thunder / 100);
      tg.gain.setValueAtTime(0.0001, now);
      tg.gain.linearRampToValueAtTime(peak, now + 0.35);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
      burst.connect(lp);
      lp.connect(tg);
      tg.connect(engine.mixBus);
      burst.start(now);
      burst.stop(now + 2.7);
    }
  }

  function startAmbientDetailLoop() {
    if (eventTimer !== null) return;
    eventTimer = window.setInterval(triggerAmbientDetails, 2400);
  }

  function stopAmbientDetailLoop() {
    if (eventTimer !== null) {
      clearInterval(eventTimer);
      eventTimer = null;
    }
  }

  function syncAudioParams() {
    if (!audioCtx || !engine) return;
    const now = audioCtx.currentTime;

    for (const node of SOUND_NODES) {
      const g = engine.nodeGains[node.id];
      if (!g) continue;
      const norm = volumes[node.id] / 100;
      const curved = norm > 0 ? Math.pow(norm, 1.35) * 0.68 : 0;
      g.gain.setTargetAtTime(curved, now, 0.08);
    }

    const activeCount = getActiveNodes().length;
    const effectiveMaster = isPlaying && activeCount > 0 ? (masterVolume / 100) * 0.9 : 0;
    engine.masterGain.gain.setTargetAtTime(effectiveMaster, now, 0.08);

    const baseCutoff = sleepSyncMode === 'sleep-sync' ? 920 : 18000;
    const modFactor = 1 + spatialY * 0.28;
    const targetFreq = Math.max(420, Math.min(20000, baseCutoff * modFactor));
    engine.sleepFilter.frequency.setTargetAtTime(targetFreq, now, 0.12);

    const deltaLevel = sleepSyncMode === 'sleep-sync' && isPlaying && activeCount > 0 ? 0.022 : 0;
    engine.deltaMaster.gain.setTargetAtTime(deltaLevel, now, 0.18);

    if (engine.panner) {
      engine.panner.pan.setTargetAtTime(spatialX * 0.75, now, 0.08);
    }
  }

  async function setPlayingState(nextPlaying, showFeedback = false) {
    clearTimeout(suspendTimer);

    if (nextPlaying && getActiveNodes().length === 0) {
      applyPreset('midnight-rain-fire', true);
      return;
    }

    isPlaying = nextPlaying;

    if (isPlaying) {
      const eng = ensureAudioEngine();
      if (eng && audioCtx.state === 'suspended') {
        try {
          await audioCtx.resume();
        } catch {
          // Ignore resume block if not user-initiated
        }
      }
      syncAudioParams();
      startAmbientDetailLoop();
      wakeVizLoop();
      if (showFeedback) showToast?.('Live Sound Lab playing');
    } else {
      stopAmbientDetailLoop();
      if (audioCtx && engine) {
        syncAudioParams();
        suspendTimer = window.setTimeout(() => {
          if (!isPlaying && audioCtx?.state === 'running') {
            audioCtx.suspend().catch(() => {});
          }
        }, 160);
      }
      renderVizFrame();
      if (showFeedback) showToast?.('Sound Lab paused');
    }

    updateUI();
  }

  function applyPreset(presetId, autoPlay = true) {
    const preset = SOUND_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    activePresetId = preset.id;

    for (const node of SOUND_NODES) {
      volumes[node.id] = preset.levels[node.id] || 0;
    }

    updateUI();
    if (autoPlay) {
      setPlayingState(true);
    } else {
      syncAudioParams();
    }
  }

  function resetMix() {
    activePresetId = '';
    for (const node of SOUND_NODES) {
      volumes[node.id] = 0;
    }
    setPlayingState(false);
    updateUI();
  }

  function updateSpatialFromPointer(clientX, clientY) {
    if (!canvasWrap) return;
    const rect = canvasWrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = 1 - ((clientY - rect.top) / rect.height) * 2;
    spatialX = Math.max(-1, Math.min(1, nx));
    spatialY = Math.max(-1, Math.min(1, ny));

    const pctX = ((spatialX + 1) / 2) * 100;
    const pctY = ((1 - spatialY) / 2) * 100;
    if (reticle) {
      reticle.style.opacity = '1';
      reticle.style.left = `${pctX.toFixed(1)}%`;
      reticle.style.top = `${pctY.toFixed(1)}%`;
    }

    if (spatialBadge) {
      const panPct = Math.round(Math.abs(spatialX) * 75);
      if (panPct < 6) {
        spatialBadge.textContent = 'Spatial Pan: Center';
      } else {
        spatialBadge.textContent = `Spatial Pan: ${spatialX < 0 ? 'L' : 'R'} ${panPct}%`;
      }
    }

    syncAudioParams();
  }

  function updateUI() {
    const activeNodes = getActiveNodes();
    const activeCount = activeNodes.length;

    if (shellEl) {
      shellEl.setAttribute('data-playing', String(isPlaying && activeCount > 0));
    }

    if (playBtn) {
      playBtn.setAttribute('aria-pressed', String(isPlaying));
      playBtn.classList.toggle('is-playing', isPlaying);
    }
    if (playIcon) {
      playIcon.textContent = isPlaying ? '❚❚' : '▶';
    }
    if (playLabel) {
      playLabel.textContent = isPlaying ? 'Pause Mix' : 'Play Mix';
    }
    if (statusText) {
      statusText.textContent = isPlaying
        ? `Live Synthesis • ${activeCount} Active ${activeCount === 1 ? 'Layer' : 'Layers'}`
        : `Paused • ${activeCount} Active ${activeCount === 1 ? 'Layer' : 'Layers'}`;
    }

    if (masterVal) {
      masterVal.textContent = `${masterVolume}%`;
    }

    for (const node of SOUND_NODES) {
      const val = volumes[node.id];
      const active = val > 0;
      const card = root.querySelector(`[data-node="${node.id}"]`);
      const toggleBtn = root.querySelector(`[data-toggle-node="${node.id}"]`);
      const slider = root.querySelector(`[data-slider-node="${node.id}"]`);
      const pct = document.getElementById(`sound-pct-${node.id}`);

      card?.setAttribute('data-active', String(active));
      card?.classList.toggle('is-active', active);
      toggleBtn?.setAttribute('aria-pressed', String(active));
      if (slider && Number(slider.value) !== val) {
        slider.value = String(val);
      }
      if (pct) pct.textContent = `${val}%`;
    }

    presetsRow?.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === activePresetId);
    });

    syncTabs.forEach((tab) => {
      const match = tab.dataset.syncMode === sleepSyncMode;
      tab.classList.toggle('is-active', match);
      tab.setAttribute('aria-selected', String(match));
    });

    if (syncReadout) {
      syncReadout.textContent =
        sleepSyncMode === 'sleep-sync'
          ? 'Sleep-Sync Receptive Filter • 920 Hz Warm Cut + 3 Hz Delta Pulse'
          : 'Full-Spectrum Clarity • 20 Hz – 18 kHz';
    }
  }

  function resizeCanvas() {
    if (!canvas || !canvasWrap) return;
    const rect = canvasWrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
  }

  function renderVizFrame() {
    if (!canvas || !ctx2d) return;
    resizeCanvas();
    const w = canvas.width;
    const h = canvas.height;
    if (!w || !h) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const accent = getDominantColor();

    ctx2d.clearRect(0, 0, w, h);

    // Subtle ambient radial glow backdrop
    const glowX = w * (0.5 + spatialX * 0.25);
    const glowY = h * 0.55;
    const grad = ctx2d.createRadialGradient(glowX, glowY, 10, glowX, glowY, w * 0.55);
    grad.addColorStop(0, `${accent}${isPlaying ? '38' : '1a'}`);
    grad.addColorStop(1, 'transparent');
    ctx2d.fillStyle = grad;
    ctx2d.fillRect(0, 0, w, h);

    const active = isPlaying && engine && getActiveNodes().length > 0;
    const barCount = 48;
    const barGap = 4 * dpr;
    const barW = Math.max(2 * dpr, (w - barGap * (barCount - 1)) / barCount);

    if (active) {
      engine.analyser.getByteFrequencyData(engine.freqData);
      engine.analyser.getByteTimeDomainData(engine.timeData);
    }

    // Frequency spectrum columns
    ctx2d.fillStyle = isLight ? `${accent}55` : `${accent}66`;
    for (let i = 0; i < barCount; i += 1) {
      const binIdx = Math.min(
        (engine?.freqData.length || 64) - 1,
        Math.floor((i / barCount) * 44)
      );
      const rawMag = active ? engine.freqData[binIdx] / 255 : 0.04;
      const barH = Math.max(3 * dpr, rawMag * h * 0.62);
      const x = i * (barW + barGap);
      const y = h - barH - 8 * dpr;
      ctx2d.fillRect(x, y, barW, barH);
    }

    // Smooth central time-domain / breathing ribbon wave
    phaseClock += 0.045;
    ctx2d.beginPath();
    const samples = active ? engine.timeData.length : 64;
    const midY = h * 0.48;
    const ampScale = active ? h * 0.28 : h * 0.045;

    for (let i = 0; i < samples; i += 1) {
      const t = i / (samples - 1);
      const x = t * w;
      const env = Math.sin(Math.PI * t);
      const sampleOffset = active
        ? ((engine.timeData[i] - 128) / 128) * ampScale
        : Math.sin(t * Math.PI * 3 + phaseClock) * ampScale * env;
      const y = midY + sampleOffset;
      if (i === 0) ctx2d.moveTo(x, y);
      else ctx2d.lineTo(x, y);
    }

    ctx2d.strokeStyle = accent;
    ctx2d.lineWidth = 2.4 * dpr;
    ctx2d.lineCap = 'round';
    ctx2d.lineJoin = 'round';
    ctx2d.stroke();
  }

  function stopVizLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function wakeVizLoop() {
    if (destroyed || !isViewActive || !isPlaying || document.hidden || rafId !== null) return;
    rafId = requestAnimationFrame(stepViz);
  }

  function stepViz() {
    rafId = null;
    if (destroyed || !isViewActive || !isPlaying || document.hidden) return;
    renderVizFrame();
    rafId = requestAnimationFrame(stepViz);
  }

  // Event Handlers
  function onPlayClick() {
    setPlayingState(!isPlaying, true);
  }

  function onResetClick() {
    resetMix();
    showToast?.('Sound mix reset');
  }

  function onMasterInput() {
    masterVolume = Number(masterSlider.value);
    if (masterVal) masterVal.textContent = `${masterVolume}%`;
    syncAudioParams();
  }

  function onRootClick(e) {
    const toggleBtn = e.target.closest('[data-toggle-node]');
    if (toggleBtn) {
      const id = toggleBtn.dataset.toggleNode;
      activePresetId = '';
      volumes[id] = volumes[id] > 0 ? 0 : 60;
      if (volumes[id] > 0 && !isPlaying) {
        updateUI();
        setPlayingState(true);
      } else {
        if (getActiveNodes().length === 0 && isPlaying) {
          setPlayingState(false);
        } else {
          updateUI();
          syncAudioParams();
        }
      }
      return;
    }

    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn) {
      applyPreset(presetBtn.dataset.preset, true);
      return;
    }

    const syncBtn = e.target.closest('[data-sync-mode]');
    if (syncBtn) {
      sleepSyncMode = syncBtn.dataset.syncMode === 'sleep-sync' ? 'sleep-sync' : 'daytime';
      updateUI();
      syncAudioParams();
    }
  }

  function onRootInput(e) {
    const slider = e.target.closest('[data-slider-node]');
    if (!slider) return;
    const id = slider.dataset.sliderNode;
    activePresetId = '';
    volumes[id] = Number(slider.value);

    if (volumes[id] > 0 && !isPlaying) {
      updateUI();
      setPlayingState(true);
    } else if (getActiveNodes().length === 0 && isPlaying) {
      setPlayingState(false);
    } else {
      updateUI();
      syncAudioParams();
    }
  }

  function onCanvasPointerDown(e) {
    pointerDraggingCanvas = true;
    canvasWrap?.setPointerCapture?.(e.pointerId);
    updateSpatialFromPointer(e.clientX, e.clientY);
  }

  function onCanvasPointerMove(e) {
    if (!pointerDraggingCanvas && e.pointerType === 'touch') return;
    updateSpatialFromPointer(e.clientX, e.clientY);
  }

  function onCanvasPointerUp(e) {
    pointerDraggingCanvas = false;
    try {
      canvasWrap?.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore already released pointer
    }
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopVizLoop();
      stopAmbientDetailLoop();
      if (isPlaying && audioCtx?.state === 'running') {
        audioCtx.suspend().catch(() => {});
      }
    } else if (isViewActive && isPlaying) {
      if (audioCtx?.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      startAmbientDetailLoop();
      wakeVizLoop();
    }
  }

  playBtn?.addEventListener('click', onPlayClick);
  resetBtn?.addEventListener('click', onResetClick);
  masterSlider?.addEventListener('input', onMasterInput);
  root.addEventListener('click', onRootClick);
  root.addEventListener('input', onRootInput);
  canvasWrap?.addEventListener('pointerdown', onCanvasPointerDown);
  canvasWrap?.addEventListener('pointermove', onCanvasPointerMove);
  canvasWrap?.addEventListener('pointerup', onCanvasPointerUp);
  canvasWrap?.addEventListener('pointercancel', onCanvasPointerUp);
  window.addEventListener('resize', renderVizFrame, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  updateUI();
  renderVizFrame();

  return {
    refreshTheme: () => {
      if (isViewActive) renderVizFrame();
    },
    setViewActive: (active) => {
      isViewActive = Boolean(active);
      if (isViewActive) {
        renderVizFrame();
        if (isPlaying) {
          if (audioCtx?.state === 'suspended') {
            audioCtx.resume().catch(() => {});
          }
          startAmbientDetailLoop();
          wakeVizLoop();
        }
      } else {
        stopVizLoop();
        if (isPlaying) {
          setPlayingState(false, false);
        }
      }
    },
    destroy: () => {
      destroyed = true;
      stopVizLoop();
      stopAmbientDetailLoop();
      clearTimeout(suspendTimer);
      playBtn?.removeEventListener('click', onPlayClick);
      resetBtn?.removeEventListener('click', onResetClick);
      masterSlider?.removeEventListener('input', onMasterInput);
      root.removeEventListener('click', onRootClick);
      root.removeEventListener('input', onRootInput);
      canvasWrap?.removeEventListener('pointerdown', onCanvasPointerDown);
      canvasWrap?.removeEventListener('pointermove', onCanvasPointerMove);
      canvasWrap?.removeEventListener('pointerup', onCanvasPointerUp);
      canvasWrap?.removeEventListener('pointercancel', onCanvasPointerUp);
      window.removeEventListener('resize', renderVizFrame);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
    },
  };
}
