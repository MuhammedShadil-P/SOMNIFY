/* ==========================================================================
   SOMNIFY Scroll-Driven Hero Sequence — 238 Frames
   + Demand-Driven rAF Loop (Pauses Off-Screen, Hidden Tab, & When Settled)
   + Interactive Cream Ivory (#E5DEC9 + Warm Gold LED) Cursor Spotlight Radius
   + Toggle / Lock Cream Ivory Finish + Drag-to-Rotate + Discreet Animate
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
  const animBtn = document.getElementById('hero-anim-btn');
  const ivoryLensBtn = document.getElementById('hero-ivory-lens-btn');
  const applyIvoryBtn = document.getElementById('hero-apply-ivory-btn');

  if (!runway || !stage || !canvas) return null;

  const ctx = canvas.getContext('2d');
  const spotCtx = spotCanvas ? spotCanvas.getContext('2d') : null;
  const frames = new Array(TOTAL_FRAMES);
  const loaded = new Array(TOTAL_FRAMES).fill(false);
  const ivoryCache = new Array(TOTAL_FRAMES);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let currentFloat = 0;
  let lastDrawnIdx = -1;
  let rafId = null;
  let resizeRaf = null;
  let destroyed = false;
  let isActiveView = true;

  let ivoryLensOn = true;
  let ivoryLocked = false;

  let dragTargetOffset = 0;
  let dragCurrentOffset = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragVelocity = 0;
  let activePointerId = null;

  let isAutoPlaying = false;
  let autoPlayOffset = 0;
  let autoPlayLastTime = 0;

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

  function buildIvoryFrameCanvas(drawIdx, img) {
    if (ivoryCache[drawIdx]) return ivoryCache[drawIdx];

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return img;

    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const oCtx = off.getContext('2d');
    oCtx.drawImage(img, 0, 0);

    try {
      const imgData = oCtx.getImageData(0, 0, w, h);
      const data = imgData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const maxRG = Math.max(r, g);
        const blueDelta = b - r;
        const blueSat = b - maxRG;

        // Capture full hardware shell & anti-aliased cool rim while keeping warm floor shadows natural
        const coolMask = Math.max(0, Math.min(1, (blueDelta + 4) / 11));
        const darkHardwareMask = lum < 75 ? Math.max(0, Math.min(1, (78 - lum) / 28)) : 0;
        const wCool = Math.max(coolMask, darkHardwareMask);
        if (wCool <= 0.01) continue;

        // Smooth weight strictly for true luminous blue LED seam & inner core
        const wLed = Math.max(
          Math.max(0, Math.min(1, (b - 154) / 48)) * Math.max(0, Math.min(1, (blueSat - 42) / 34)),
          Math.max(0, Math.min(1, (lum - 180) / 50)) * Math.max(0, Math.min(1, (blueDelta - 14) / 22))
        );

        // Luminous warm alabaster Cream Ivory (#E5DEC9 -> #F6F0E3 highlights) matching studio render
        const norm = Math.max(0, Math.min(1, lum / 145));
        const shade = 0.68 + Math.pow(norm, 0.54) * 0.4;
        const cavityFactor = lum < 22 ? 0.86 + (lum / 22) * 0.14 : 1;
        const ivoryR = Math.min(250, 229 * shade * cavityFactor);
        const ivoryG = Math.min(244, 222 * shade * cavityFactor);
        const ivoryB = Math.min(228, 201 * shade * cavityFactor);

        // Warm Gold LED (#F7B733 -> luminous #FFF3C4 core flare)
        const flare = Math.max(0, Math.min(1, (lum - 185) / 62));
        const goldR = 247 + flare * 8;
        const goldG = 185 + flare * 56;
        const goldB = 56 + flare * 138;

        const targetR = ivoryR * (1 - wLed) + goldR * wLed;
        const targetG = ivoryG * (1 - wLed) + goldG * wLed;
        const targetB = ivoryB * (1 - wLed) + goldB * wLed;

        data[i] = Math.round(r * (1 - wCool) + targetR * wCool);
        data[i + 1] = Math.round(g * (1 - wCool) + targetG * wCool);
        data[i + 2] = Math.round(b * (1 - wCool) + targetB * wCool);
      }

      oCtx.putImageData(imgData, 0, 0);
      ivoryCache[drawIdx] = off;
      return off;
    } catch {
      return img;
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function wakeLoop() {
    if (destroyed || !isActiveView || document.hidden || rafId !== null) return;
    rafId = requestAnimationFrame(tick);
  }

  function updateIvoryControlsUI() {
    if (ivoryLensBtn) {
      ivoryLensBtn.textContent = `Cream Ivory Lens: ${ivoryLensOn ? 'On' : 'Off'}`;
      ivoryLensBtn.classList.toggle('is-active', ivoryLensOn);
      ivoryLensBtn.setAttribute('aria-pressed', String(ivoryLensOn));
    }
    if (applyIvoryBtn) {
      applyIvoryBtn.textContent = ivoryLocked ? 'Cream Ivory: Applied ✓' : 'Apply Cream Ivory';
      applyIvoryBtn.classList.toggle('is-active', ivoryLocked);
      applyIvoryBtn.setAttribute('aria-pressed', String(ivoryLocked));
    }
    if (!ivoryLensOn || ivoryLocked) {
      spotTargetR = 0;
    }
    if (spotCanvas) {
      spotCanvas.style.display = ivoryLocked || !ivoryLensOn ? 'none' : 'block';
    }
    wakeLoop();
  }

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
    if (!ivoryLensOn || ivoryLocked) {
      spotTargetR = 0;
      return;
    }
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const overUi =
      target &&
      target.closest &&
      Boolean(
        target.closest(
          'button, a, .home-actions-row, .pull-rope-host, .hero-subtle-play, .hero-ivory-controls'
        )
      );

    spotTargetX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    spotTargetY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    spotTargetR = overUi ? 0 : Math.min(78, Math.max(60, rect.width * 0.056));
  }

  function onPointerDown(e) {
    if (
      e.target.closest(
        'button, a, .home-actions-row, .pull-rope-host, .hero-subtle-play, .hero-ivory-controls'
      )
    ) {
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
    wakeLoop();
  }

  function onPointerMove(e) {
    if (!isActiveView || document.hidden) return;
    const rect = stage.getBoundingClientRect();
    if (isDesktopPointer && rect.width && rect.height) {
      if (!reducedMotion) {
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        targetPx = -nx * 5.5;
        targetPy = -ny * 4.5;
      }
      setSpotlightOverStage(e.clientX, e.clientY, e.target);
      wakeLoop();
    }

    if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    const dx = e.clientX - dragStartX;
    dragStartX = e.clientX;
    const frameDelta = dx * 0.42;
    dragTargetOffset += frameDelta;
    dragVelocity = frameDelta;
    wakeLoop();
  }

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    activePointerId = null;
    stage.classList.remove('is-dragging');
    stage.releasePointerCapture?.(e.pointerId);
    wakeLoop();
  }

  function onPointerLeave() {
    spotTargetR = 0;
    targetPx = 0;
    targetPy = 0;
    wakeLoop();
  }

  function onTouchStart(e) {
    if (
      e.target.closest(
        'button, a, .home-actions-row, .pull-rope-host, .hero-subtle-play, .hero-ivory-controls'
      )
    ) {
      return;
    }
    if (e.touches[0] && ivoryLensOn && !ivoryLocked) {
      const rect = stage.getBoundingClientRect();
      spotTargetX = e.touches[0].clientX - rect.left;
      spotTargetY = e.touches[0].clientY - rect.top;
      spotTargetR = 68;
      wakeLoop();
    }
  }

  function onScroll() {
    if (isActiveView && !document.hidden) {
      wakeLoop();
    }
  }

  function onResize() {
    if (!isActiveView || resizeRaf !== null) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = null;
      resizeCanvas();
    });
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopLoop();
    } else if (isActiveView) {
      autoPlayLastTime = performance.now();
      wakeLoop();
    }
  }

  function onIvoryLensClick() {
    ivoryLensOn = !ivoryLensOn;
    if (ivoryLensOn && ivoryLocked) {
      ivoryLocked = false;
    }
    updateIvoryControlsUI();
    drawFrame(Math.round(currentFloat), true);
  }

  function onApplyIvoryClick() {
    ivoryLocked = !ivoryLocked;
    updateIvoryControlsUI();
    drawFrame(Math.round(currentFloat), true);
    if (ivoryLocked) {
      window.dispatchEvent(
        new CustomEvent('somnify:select-color', { detail: { colorId: 'cream-ivory' } })
      );
    }
  }

  function onAnimClick() {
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
    wakeLoop();
  }

  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', onPointerLeave);
  stage.addEventListener('touchstart', onTouchStart, { passive: true });
  ivoryLensBtn?.addEventListener('click', onIvoryLensClick);
  applyIvoryBtn?.addEventListener('click', onApplyIvoryClick);
  animBtn?.addEventListener('click', onAnimClick);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  function loadFrame(idx) {
    if (frames[idx]) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      loaded[idx] = true;
      if (isActiveView && (idx === 0 || Math.abs(idx - Math.round(currentFloat)) <= 3)) {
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
        if (destroyed) return;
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
            requestIdleCallback(loadBatch, { timeout: 140 });
          } else {
            setTimeout(loadBatch, 28);
          }
        }
      }
      setTimeout(loadBatch, 40);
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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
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

  function paintFrameToContext(targetCtx, imgSource, w, h, natW, natH) {
    const imgRatio = natW / natH;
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
      targetCtx.drawImage(imgSource, dx, dy, drawW, drawH);
    } else {
      const drawH = h;
      const drawW = Math.round(h * imgRatio);
      const dx = Math.round((w - drawW) * 0.5);

      if (dx > 0) {
        const edgeSrcW = 68;
        targetCtx.save();
        targetCtx.translate(dx, 0);
        targetCtx.scale(-1, 1);
        targetCtx.drawImage(imgSource, 0, 0, edgeSrcW, natH, 0, 0, dx + 2, drawH);
        targetCtx.restore();

        const rightStart = dx + drawW;
        const rightWidth = w - rightStart;
        if (rightWidth > 0) {
          targetCtx.save();
          targetCtx.translate(rightStart, 0);
          targetCtx.scale(-1, 1);
          targetCtx.drawImage(imgSource, natW - 22, 0, 20, natH, -rightWidth, 0, rightWidth + 2, drawH);
          targetCtx.restore();
        }
      }

      targetCtx.drawImage(imgSource, dx, 0, drawW, drawH);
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

    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    const ivorySource = buildIvoryFrameCanvas(drawIdx, img);

    if (ivoryLocked) {
      paintFrameToContext(ctx, ivorySource, w, h, natW, natH);
    } else {
      paintFrameToContext(ctx, img, w, h, natW, natH);
      if (spotCtx && ivoryLensOn) {
        paintFrameToContext(spotCtx, ivorySource, w, h, natW, natH);
      }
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
    rafId = null;
    if (destroyed || !isActiveView || document.hidden) return;

    if (!isDragging && Math.abs(dragVelocity) > 0.04) {
      dragTargetOffset += dragVelocity;
      dragVelocity *= 0.92;
    } else if (!isDragging) {
      dragVelocity = 0;
    }
    dragCurrentOffset += (dragTargetOffset - dragCurrentOffset) * 0.22;
    if (Math.abs(dragTargetOffset - dragCurrentOffset) < 0.02) {
      dragCurrentOffset = dragTargetOffset;
    }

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

    if (isDesktopPointer && !reducedMotion) {
      curPx += (targetPx - curPx) * 0.08;
      curPy += (targetPy - curPy) * 0.08;
      if (Math.abs(targetPx - curPx) < 0.03) curPx = targetPx;
      if (Math.abs(targetPy - curPy) < 0.03) curPy = targetPy;
      const transformStr = `translate3d(${curPx.toFixed(2)}px, ${curPy.toFixed(2)}px, 0) scale(1.03)`;
      canvas.style.transform = transformStr;
      if (spotCanvas) spotCanvas.style.transform = transformStr;
    }

    spotCurX += (spotTargetX - spotCurX) * 0.2;
    spotCurY += (spotTargetY - spotCurY) * 0.2;
    spotCurR += (spotTargetR - spotCurR) * 0.16;

    if (Math.abs(spotTargetX - spotCurX) < 0.08) spotCurX = spotTargetX;
    if (Math.abs(spotTargetY - spotCurY) < 0.08) spotCurY = spotTargetY;
    if (Math.abs(spotTargetR - spotCurR) < 0.08) spotCurR = spotTargetR;

    if (spotCanvas) {
      spotCanvas.style.setProperty('--mx', `${spotCurX.toFixed(1)}px`);
      spotCanvas.style.setProperty('--my', `${spotCurY.toFixed(1)}px`);
      spotCanvas.style.setProperty('--reveal-radius', `${spotCurR.toFixed(1)}px`);
    }

    drawFrame(Math.round(currentFloat));

    // Continue rAF only while animating, dragging, coasting, or settling spotlight/parallax
    const settled =
      !isDragging &&
      !isAutoPlaying &&
      Math.abs(dragVelocity) === 0 &&
      Math.abs(combinedTarget - currentFloat) < 0.04 &&
      Math.abs(targetPx - curPx) < 0.03 &&
      Math.abs(targetPy - curPy) < 0.03 &&
      Math.abs(spotTargetX - spotCurX) < 0.08 &&
      Math.abs(spotTargetY - spotCurY) < 0.08 &&
      Math.abs(spotTargetR - spotCurR) < 0.08;

    if (!settled) {
      rafId = requestAnimationFrame(tick);
    }
  }

  preloadAllFrames();
  resizeCanvas();
  updateIvoryControlsUI();
  updatePlayBtnLabel();
  wakeLoop();

  return {
    setActive: (active) => {
      isActiveView = Boolean(active);
      if (isActiveView) {
        autoPlayLastTime = performance.now();
        resizeCanvas();
        wakeLoop();
      } else {
        stopLoop();
      }
    },
    refresh: () => {
      if (!isActiveView) return;
      resizeCanvas();
      wakeLoop();
    },
    destroy: () => {
      destroyed = true;
      stopLoop();
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', endDrag);
      stage.removeEventListener('pointercancel', endDrag);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('touchstart', onTouchStart);
      ivoryLensBtn?.removeEventListener('click', onIvoryLensClick);
      applyIvoryBtn?.removeEventListener('click', onApplyIvoryClick);
      animBtn?.removeEventListener('click', onAnimClick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    },
  };
}
