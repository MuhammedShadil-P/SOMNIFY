/* ==========================================================================
   SOMNIFY Scroll-Driven Hero Sequence — 238 Frames from zipextarct/
   ========================================================================== */

import { HERO_CHAPTERS } from './data.js';

const TOTAL_FRAMES = 238;
const FRAME_PATH = (idx) => {
  const num = String(idx + 1).padStart(3, '0');
  return `./zipextarct/ezgif-frame-${num}.png`;
};

export function initHeroScroll() {
  const runway = document.getElementById('hero-scroll-runway');
  const canvas = document.getElementById('hero-canvas');
  const leftBox = document.getElementById('hero-left-copy');
  const rightBox = document.getElementById('hero-right-copy');
  const chaptersRoot = document.getElementById('hero-chapters-nav');
  const scrollHint = document.getElementById('hero-scroll-hint');
  const progressBar = document.getElementById('hero-progress-fill');

  if (!runway || !canvas || !leftBox || !rightBox) return null;

  const ctx = canvas.getContext('2d');
  const frames = new Array(TOTAL_FRAMES);
  const loaded = new Array(TOTAL_FRAMES).fill(false);

  let currentFloat = 0;
  let targetFloat = 0;
  let lastDrawnIdx = -1;
  let activeChapterIdx = -1;
  let rafId = null;

  function loadFrame(idx) {
    if (frames[idx]) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      loaded[idx] = true;
      if (idx === 0 || Math.abs(idx - Math.round(currentFloat)) <= 3) {
        drawFrame(Math.round(currentFloat), true);
      }
    };
    img.src = FRAME_PATH(idx);
    frames[idx] = img;
  }

  // Priority preload: frame 0 immediately, then stream remaining 238 frames after initial load
  function preloadAllFrames() {
    loadFrame(0);

    function startBackgroundStream() {
      for (let i = 0; i < TOTAL_FRAMES; i += 8) loadFrame(i);
      let cursor = 1;
      function loadBatch() {
        let count = 0;
        while (cursor < TOTAL_FRAMES && count < 10) {
          if (!frames[cursor]) {
            loadFrame(cursor);
            count++;
          }
          cursor++;
        }
        if (cursor < TOTAL_FRAMES) {
          if ('requestIdleCallback' in window) {
            requestIdleCallback(loadBatch, { timeout: 120 });
          } else {
            setTimeout(loadBatch, 24);
          }
        }
      }
      setTimeout(loadBatch, 30);
    }

    if (document.readyState === 'complete') {
      startBackgroundStream();
    } else {
      window.addEventListener('load', startBackgroundStream, { once: true });
    }
  }

  function findNearestLoaded(idx) {
    if (loaded[idx]) return idx;
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      if (idx - offset >= 0 && loaded[idx - offset]) return idx - offset;
      if (idx + offset < TOTAL_FRAMES && loaded[idx + offset]) return idx + offset;
    }
    return 0;
  }

  function resizeCanvas() {
    const stage = canvas.parentElement;
    if (!stage) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lastDrawnIdx = -1;
    drawFrame(Math.round(currentFloat), true);
  }

  function drawFrame(idx, force = false) {
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, idx));
    if (!frames[clamped]) loadFrame(clamped);
    const drawIdx = findNearestLoaded(clamped);
    if (!loaded[drawIdx]) return;
    if (!force && drawIdx === lastDrawnIdx) return;

    const img = frames[drawIdx];
    const stage = canvas.parentElement;
    if (!stage) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;

    ctx.clearRect(0, 0, w, h);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const stageRatio = w / h;
    let drawW, drawH, dx, dy;

    if (w <= 760) {
      // Mobile portrait: cover cleanly so earbuds fill viewport edge-to-edge
      if (stageRatio > imgRatio) {
        drawW = w;
        drawH = w / imgRatio;
        dx = 0;
        dy = (h - drawH) * 0.55;
      } else {
        drawH = h;
        drawW = h * imgRatio;
        dx = (w - drawW) * 0.5;
        dy = 0;
      }
    } else {
      // Desktop: fit full height in center so top-left & top-right plaster space stays clear for text
      drawH = h;
      drawW = h * imgRatio;
      dx = (w - drawW) * 0.5;
      dy = 0;
    }

    ctx.drawImage(img, dx, dy, drawW, drawH);
    lastDrawnIdx = drawIdx;
  }

  function getScrollProgress() {
    const rect = runway.getBoundingClientRect();
    const maxScroll = runway.offsetHeight - window.innerHeight;
    if (maxScroll <= 0) return 0;
    return Math.max(0, Math.min(1, -rect.top / maxScroll));
  }

  function updateChapters(progress) {
    if (progressBar) {
      progressBar.style.width = `${(progress * 100).toFixed(1)}%`;
    }
    if (scrollHint) {
      scrollHint.classList.toggle('is-hidden', progress > 0.04);
    }

    let nextIdx = HERO_CHAPTERS.findIndex(
      (c) => progress >= c.range[0] && progress < c.range[1]
    );
    if (nextIdx === -1) nextIdx = HERO_CHAPTERS.length - 1;
    if (nextIdx === activeChapterIdx) return;

    activeChapterIdx = nextIdx;
    const ch = HERO_CHAPTERS[activeChapterIdx];

    leftBox.classList.add('is-updating');
    rightBox.classList.add('is-updating');

    requestAnimationFrame(() => {
      leftBox.innerHTML = `
        <span class="hero-kicker-tag">${ch.left.kicker}</span>
        <h1 class="hero-feature-title">${ch.left.title}</h1>
        <p class="hero-feature-sub">${ch.left.subtitle}</p>
      `;

      rightBox.innerHTML = `
        <span class="hero-kicker-tag">${ch.right.kicker}</span>
        <h2 class="hero-feature-title hero-feature-title--right">${ch.right.title}</h2>
        <p class="hero-feature-sub">${ch.right.subtitle}</p>
      `;

      leftBox.classList.remove('is-updating');
      rightBox.classList.remove('is-updating');
    });

    if (chaptersRoot) {
      chaptersRoot.querySelectorAll('[data-chapter-idx]').forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.dataset.chapterIdx) === activeChapterIdx);
      });
    }
  }

  function tick() {
    const progress = getScrollProgress();
    targetFloat = progress * (TOTAL_FRAMES - 1);
    currentFloat += (targetFloat - currentFloat) * 0.22;

    if (Math.abs(targetFloat - currentFloat) < 0.05) {
      currentFloat = targetFloat;
    }

    drawFrame(Math.round(currentFloat));
    updateChapters(progress);
    rafId = requestAnimationFrame(tick);
  }

  if (chaptersRoot) {
    chaptersRoot.innerHTML = HERO_CHAPTERS.map(
      (c, i) => `
      <button type="button" class="chapter-dot ${i === 0 ? 'is-active' : ''}" data-chapter-idx="${i}">
        <span>${c.id}</span>
      </button>
    `
    ).join('');

    chaptersRoot.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-chapter-idx]');
      if (!btn) return;
      const ch = HERO_CHAPTERS[Number(btn.dataset.chapterIdx)];
      const maxScroll = runway.offsetHeight - window.innerHeight;
      const targetY = runway.offsetTop + ch.targetProgress * maxScroll;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  }

  window.addEventListener('resize', resizeCanvas);
  preloadAllFrames();
  resizeCanvas();
  updateChapters(0);
  rafId = requestAnimationFrame(tick);

  return {
    refresh: () => {
      resizeCanvas();
      updateChapters(getScrollProgress());
    },
    destroy: () => {
      if (rafId) cancelAnimationFrame(rafId);
    },
  };
}
