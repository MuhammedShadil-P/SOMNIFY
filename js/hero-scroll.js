/* ==========================================================================
   SOMNIFY Scroll-Driven Hero Sequence — 238 Frames + Subtle Cursor Parallax
   ========================================================================== */

const TOTAL_FRAMES = 238;
const FRAME_PATH = (idx) => {
  const num = String(idx + 1).padStart(3, '0');
  return `./zipextarct/ezgif-frame-${num}.png`;
};

export function initHeroScroll() {
  const runway = document.getElementById('hero-scroll-runway');
  const canvas = document.getElementById('hero-canvas');

  if (!runway || !canvas) return null;

  const ctx = canvas.getContext('2d');
  const frames = new Array(TOTAL_FRAMES);
  const loaded = new Array(TOTAL_FRAMES).fill(false);

  let currentFloat = 0;
  let targetFloat = 0;
  let lastDrawnIdx = -1;
  let rafId = null;

  // Smooth desktop cursor parallax state
  let targetPx = 0;
  let targetPy = 0;
  let curPx = 0;
  let curPy = 0;
  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (isDesktopPointer) {
    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetPx = -nx * 6;
      targetPy = -ny * 5;
    });
  }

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

    const imgW = img.naturalWidth;
    const imgH = img.naturalHeight;
    const imgRatio = imgW / imgH;
    const stageRatio = w / h;

    if (w <= 767) {
      let drawW, drawH, dx, dy;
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
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } else {
      // Desktop full-screen: keep earbuds normal scale in center, mirror clean outer plaster/marble wings seamlessly
      const drawH = h;
      const drawW = Math.round(h * imgRatio);
      const dx = Math.round((w - drawW) * 0.5);

      if (dx > 0) {
        const edgeSrcW = 68;
        ctx.save();
        ctx.translate(dx, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, edgeSrcW, imgH, 0, 0, dx + 2, drawH);
        ctx.restore();

        const rightStart = dx + drawW;
        const rightWidth = w - rightStart;
        if (rightWidth > 0) {
          ctx.save();
          ctx.translate(rightStart, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(img, imgW - 22, 0, 20, imgH, -rightWidth, 0, rightWidth + 2, drawH);
          ctx.restore();
        }
      }

      ctx.drawImage(img, dx, 0, drawW, drawH);
    }

    lastDrawnIdx = drawIdx;
  }

  function getScrollProgress() {
    const rect = runway.getBoundingClientRect();
    const maxScroll = runway.offsetHeight - window.innerHeight;
    if (maxScroll <= 0) return 0;
    return Math.max(0, Math.min(1, -rect.top / maxScroll));
  }

  function tick() {
    const progress = getScrollProgress();
    targetFloat = progress * (TOTAL_FRAMES - 1);
    currentFloat += (targetFloat - currentFloat) * 0.22;

    if (Math.abs(targetFloat - currentFloat) < 0.05) {
      currentFloat = targetFloat;
    }

    if (isDesktopPointer) {
      curPx += (targetPx - curPx) * 0.08;
      curPy += (targetPy - curPy) * 0.08;
      canvas.style.transform = `translate3d(${curPx.toFixed(2)}px, ${curPy.toFixed(2)}px, 0) scale(1.03)`;
    }

    drawFrame(Math.round(currentFloat));
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resizeCanvas);
  preloadAllFrames();
  resizeCanvas();
  rafId = requestAnimationFrame(tick);

  return {
    refresh: () => {
      resizeCanvas();
      drawFrame(Math.round(currentFloat), true);
    },
    destroy: () => {
      if (rafId) cancelAnimationFrame(rafId);
    },
  };
}
