/* ==========================================================================
   SOMNIFY Scroll-Driven Hero Sequence — 238 Frames
   + Drag-to-Rotate Case & Earbuds
   + Interactive Color-Shift Cursor Spotlight Lens
   + Discreet Auto-Play Animation Trigger (#hero-anim-btn)
   ========================================================================== */

const TOTAL_FRAMES = 238;
const FRAME_PATH = (idx) => {
  const num = String(idx + 1).padStart(3, '0');
  return `./zipextarct/ezgif-frame-${num}.png`;
};

export function initHeroScroll() {
  const runway = document.getElementById('hero-scroll-runway');
  const stage = document.getElementById('hero-sticky-stage');
  const canvas = document.getElementById('hero-canvas');
  const spotCanvas = document.getElementById('hero-spotlight-canvas');
  const spotRing = document.getElementById('hero-spotlight-ring');
  const animBtn = document.getElementById('hero-anim-btn');

  if (!runway || !stage || !canvas) return null;

  const ctx = canvas.getContext('2d');
  const spotCtx = spotCanvas ? spotCanvas.getContext('2d') : null;
  const frames = new Array(TOTAL_FRAMES);
  const loaded = new Array(TOTAL_FRAMES).fill(false);

  let currentFloat = 0;
  let lastDrawnIdx = -1;
  let rafId = null;

  // Interactive drag-to-rotate offset (scrubs through the 238 rotation frames)
  let dragTargetOffset = 0;
  let dragCurrentOffset = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragVelocity = 0;
  let activePointerId = null;

  // Auto-play animation offset triggered by the subtle play button
  let isAutoPlaying = false;
  let autoPlayOffset = 0;
  let autoPlayLastTime = 0;

  // Smooth desktop cursor parallax + color-reveal spotlight
  let targetPx = 0;
  let targetPy = 0;
  let curPx = 0;
  let curPy = 0;

  let spotTargetX = window.innerWidth * 0.5;
  let spotTargetY = window.innerHeight * 0.5;
  let spotCurX = spotTargetX;
  let spotCurY = spotTargetY;
  let spotTargetR = 0;
  let spotCurR = 0;

  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function updatePlayBtnLabel() {
    if (!animBtn) return;
    const icon = animBtn.querySelector('.subtle-play-icon');
    const label = animBtn.querySelector('.subtle-play-label');
    if (icon) icon.textContent = isAutoPlaying ? '❚❚' : '▶';
    if (label) label.textContent = isAutoPlaying ? 'Pause' : 'Animate';
    animBtn.classList.toggle('is-playing', isAutoPlaying);
    animBtn.setAttribute('aria-pressed', String(isAutoPlaying));
  }

  function setSpotlightOverStage(clientX, clientY, target) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const overUi =
      target &&
      target.closest &&
      Boolean(target.closest('button, a, .home-actions-row, .pull-rope-host, .hero-subtle-play'));

    spotTargetX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    spotTargetY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    spotTargetR = overUi ? 0 : Math.min(106, Math.max(82, rect.width * 0.08));
  }

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, .home-actions-row, .pull-rope-host, .hero-subtle-play')) {
      return;
    }
    isDragging = true;
    activePointerId = e.pointerId;
    dragStartX = e.clientX;
    dragVelocity = 0;
    if (isAutoPlaying) {
      isAutoPlaying = false;
      updatePlayBtnLabel();
    }
    stage.classList.add('is-dragging');
    stage.setPointerCapture?.(e.pointerId);
    setSpotlightOverStage(e.clientX, e.clientY, e.target);
  });

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    if (isDesktopPointer && rect.width && rect.height) {
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetPx = -nx * 5.5;
      targetPy = -ny * 4.5;
      setSpotlightOverStage(e.clientX, e.clientY, e.target);
    }

    if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    const dx = e.clientX - dragStartX;
    dragStartX = e.clientX;
    const frameDelta = dx * 0.42;
    dragTargetOffset += frameDelta;
    dragVelocity = frameDelta;
  });

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    activePointerId = null;
    stage.classList.remove('is-dragging');
    stage.releasePointerCapture?.(e.pointerId);
  }

  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  stage.addEventListener('pointerleave', () => {
    spotTargetR = 0;
  });

  stage.addEventListener(
    'touchstart',
    (e) => {
      if (e.target.closest('button, a, .home-actions-row, .pull-rope-host, .hero-subtle-play')) {
        return;
      }
      if (e.touches[0]) {
        spotTargetX = e.touches[0].clientX - stage.getBoundingClientRect().left;
        spotTargetY = e.touches[0].clientY - stage.getBoundingClientRect().top;
        spotTargetR = 86;
      }
    },
    { passive: true }
  );

  if (animBtn) {
    animBtn.addEventListener('click', () => {
      if (isAutoPlaying) {
        isAutoPlaying = false;
        updatePlayBtnLabel();
        return;
      }
      if (autoPlayOffset >= TOTAL_FRAMES - 1) {
        autoPlayOffset = 0;
      }
      isAutoPlaying = true;
      autoPlayLastTime = performance.now();
      updatePlayBtnLabel();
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

  function sizeOneCanvas(targetCanvas, targetCtx) {
    if (!targetCanvas || !targetCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetCanvas.width = Math.round(rect.width * dpr);
    targetCanvas.height = Math.round(rect.height * dpr);
    targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resizeCanvas() {
    sizeOneCanvas(canvas, ctx);
    sizeOneCanvas(spotCanvas, spotCtx);
    lastDrawnIdx = -1;
    drawFrame(Math.round(currentFloat), true);
  }

  function paintFrameToContext(targetCtx, img, w, h) {
    const imgW = img.naturalWidth;
    const imgH = img.naturalHeight;
    const imgRatio = imgW / imgH;
    const stageRatio = w / h;

    targetCtx.clearRect(0, 0, w, h);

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
      targetCtx.drawImage(img, dx, dy, drawW, drawH);
    } else {
      const drawH = h;
      const drawW = Math.round(h * imgRatio);
      const dx = Math.round((w - drawW) * 0.5);

      if (dx > 0) {
        const edgeSrcW = 68;
        targetCtx.save();
        targetCtx.translate(dx, 0);
        targetCtx.scale(-1, 1);
        targetCtx.drawImage(img, 0, 0, edgeSrcW, imgH, 0, 0, dx + 2, drawH);
        targetCtx.restore();

        const rightStart = dx + drawW;
        const rightWidth = w - rightStart;
        if (rightWidth > 0) {
          targetCtx.save();
          targetCtx.translate(rightStart, 0);
          targetCtx.scale(-1, 1);
          targetCtx.drawImage(img, imgW - 22, 0, 20, imgH, -rightWidth, 0, rightWidth + 2, drawH);
          targetCtx.restore();
        }
      }

      targetCtx.drawImage(img, dx, 0, drawW, drawH);
    }
  }

  function drawFrame(idx, force = false) {
    const normalized = ((idx % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
    if (!frames[normalized]) loadFrame(normalized);
    const drawIdx = findNearestLoaded(normalized);
    if (!loaded[drawIdx]) return;
    if (!force && drawIdx === lastDrawnIdx) return;

    const img = frames[drawIdx];
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;

    paintFrameToContext(ctx, img, w, h);
    if (spotCtx) {
      paintFrameToContext(spotCtx, img, w, h);
    }

    lastDrawnIdx = drawIdx;
  }

  function getScrollProgress() {
    const rect = runway.getBoundingClientRect();
    const maxScroll = runway.offsetHeight - window.innerHeight;
    if (maxScroll <= 0) return 0;
    return Math.max(0, Math.min(1, -rect.top / maxScroll));
  }

  function tick(now) {
    // Momentum coasting after drag release
    if (!isDragging && Math.abs(dragVelocity) > 0.04) {
      dragTargetOffset += dragVelocity;
      dragVelocity *= 0.92;
    }
    dragCurrentOffset += (dragTargetOffset - dragCurrentOffset) * 0.22;

    // Gentle auto-play sweep across all 238 frames when subtle Animate button is clicked
    if (isAutoPlaying) {
      const dt = Math.min(48, Math.max(8, now - autoPlayLastTime));
      autoPlayLastTime = now;
      autoPlayOffset += (dt / 5200) * (TOTAL_FRAMES - 1);
      if (autoPlayOffset >= TOTAL_FRAMES - 1) {
        autoPlayOffset = TOTAL_FRAMES - 1;
        isAutoPlaying = false;
        updatePlayBtnLabel();
      }
    }

    const scrollFrames = getScrollProgress() * (TOTAL_FRAMES - 1);
    const combinedTarget = scrollFrames + dragCurrentOffset + autoPlayOffset;
    currentFloat += (combinedTarget - currentFloat) * 0.24;

    if (Math.abs(combinedTarget - currentFloat) < 0.04) {
      currentFloat = combinedTarget;
    }

    if (isDesktopPointer) {
      curPx += (targetPx - curPx) * 0.08;
      curPy += (targetPy - curPy) * 0.08;
      const transformStr = `translate3d(${curPx.toFixed(2)}px, ${curPy.toFixed(2)}px, 0) scale(1.03)`;
      canvas.style.transform = transformStr;
      if (spotCanvas) spotCanvas.style.transform = transformStr;
    }

    // Smooth cursor spotlight interpolation
    spotCurX += (spotTargetX - spotCurX) * 0.2;
    spotCurY += (spotTargetY - spotCurY) * 0.2;
    spotCurR += (spotTargetR - spotCurR) * 0.18;

    if (spotCanvas) {
      spotCanvas.style.setProperty('--mx', `${spotCurX.toFixed(1)}px`);
      spotCanvas.style.setProperty('--my', `${spotCurY.toFixed(1)}px`);
      spotCanvas.style.setProperty('--spotlight-r', `${spotCurR.toFixed(1)}px`);
    }

    if (spotRing) {
      const showRing = spotCurR > 3;
      spotRing.style.opacity = showRing ? '1' : '0';
      spotRing.style.transform = `translate3d(${spotCurX.toFixed(1)}px, ${spotCurY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${Math.max(0.08, spotCurR / 98).toFixed(3)})`;
    }

    drawFrame(Math.round(currentFloat));
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resizeCanvas);
  preloadAllFrames();
  resizeCanvas();
  updatePlayBtnLabel();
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
