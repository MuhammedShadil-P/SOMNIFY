/* ==========================================================================
   SOMNIFY Scroll-Driven Hero Sequence — 238 Frames
   - Zero layout reads (getBoundingClientRect / offsetTop) inside scroll or pointermove
   - Single smooth rAF loop updating transform + --ivory-x, --ivory-y, --ivory-r
   - Demand-driven sleep when idle, paused offscreen & on hidden tabs
   ========================================================================== */

import { createLiquidReveal } from './liquidReveal.js?v=31';

const TOTAL_FRAMES = 238;
const CREAM_IVORY_HERO_SRC = './assets/colors/cream-ivory-hero.jpg';
const FRAME_PATH = (idx) => {
  const num = String(idx + 1).padStart(3, '0');
  return `./zipextarct/ezgif-frame-${num}.png`;
};

export function initHeroScroll() {
  const runway = document.getElementById('hero-scroll-runway');
  const stage = document.getElementById('hero-sticky-stage');
  const canvas = document.getElementById('hero-canvas');
  const spotCanvas = document.getElementById('hero-spotlight-canvas');
  const liquidStage = document.getElementById('hero-liquid-stage');
  const animBtn = document.getElementById('hero-anim-btn');

  if (!runway || !stage || !canvas) return null;

  const ctx = canvas.getContext('2d');
  const spotCtx = spotCanvas ? spotCanvas.getContext('2d') : null;
  const altCanvas = document.createElement('canvas');
  const altCtx = altCanvas.getContext('2d');

  // Preload actual Cream Ivory studio hero image for WebGL liquid reveal
  const ivoryHeroImg = new Image();
  ivoryHeroImg.decoding = 'async';
  let ivoryReady = false;
  ivoryHeroImg.onload = () => {
    ivoryReady = true;
    drawFrame(Math.round(currentFloat), true);
  };
  ivoryHeroImg.src = CREAM_IVORY_HERO_SRC;

  let useWebglLiquid = Boolean(liquidStage);
  const liquidReveal = liquidStage
    ? createLiquidReveal(liquidStage, {
        eventTarget: stage,
        startActive: true,
        onUnsupported: () => {
          useWebglLiquid = false;
          if (liquidStage) liquidStage.style.display = 'none';
          if (spotCanvas) spotCanvas.classList.add('is-fallback');
        },
      })
    : null;
  if (!liquidReveal) {
    useWebglLiquid = false;
    if (liquidStage) liquidStage.style.display = 'none';
    if (spotCanvas) spotCanvas.classList.add('is-fallback');
  }
  const frames = new Array(TOTAL_FRAMES);
  const loaded = new Array(TOTAL_FRAMES).fill(false);
  const ivoryCache = new Array(TOTAL_FRAMES);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function isSpotlightEnabled() {
    return (
      stageWidth > 767 &&
      !(window.matchMedia('(hover: none)').matches && window.matchMedia('(any-pointer: coarse)').matches && !window.matchMedia('(any-pointer: fine)').matches)
    );
  }

  // Cached layout geometry so scroll/pointermove perform zero reflows
  let stageWidth = stage.clientWidth || window.innerWidth;
  let stageHeight = stage.clientHeight || window.innerHeight;
  let stageLeft = 0;
  let stageTop = 0;
  let maxScrollPx = Math.max(1, runway.offsetHeight - window.innerHeight);

  let currentFloat = 0;
  let lastDrawnIdx = -1;
  let rafId = null;
  let resizeRaf = null;
  let destroyed = false;
  let isActiveView = true;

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

  let spotTargetX = stageWidth * 0.5;
  let spotTargetY = stageHeight * 0.5;
  let spotCurX = spotTargetX;
  let spotCurY = spotTargetY;
  let spotTargetR = 0;
  let spotCurR = 0;
  let isHoveringStage = false;

  function cacheLayoutMetrics() {
    const rect = stage.getBoundingClientRect();
    if (rect.width && rect.height) {
      stageWidth = rect.width;
      stageHeight = rect.height;
      stageLeft = rect.left;
      stageTop = rect.top;
    }
    maxScrollPx = Math.max(1, runway.offsetHeight - window.innerHeight);
  }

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

        const coolMask = Math.max(0, Math.min(1, (blueDelta + 4) / 11));
        const darkHardwareMask = lum < 75 ? Math.max(0, Math.min(1, (78 - lum) / 28)) : 0;
        const wCool = Math.max(coolMask, darkHardwareMask);
        if (wCool <= 0.01) continue;

        const wLed = Math.max(
          Math.max(0, Math.min(1, (b - 154) / 48)) * Math.max(0, Math.min(1, (blueSat - 42) / 34)),
          Math.max(0, Math.min(1, (lum - 180) / 50)) * Math.max(0, Math.min(1, (blueDelta - 14) / 22))
        );

        const norm = Math.max(0, Math.min(1, lum / 145));
        const shade = 0.68 + Math.pow(norm, 0.54) * 0.4;
        const cavityFactor = lum < 22 ? 0.86 + (lum / 22) * 0.14 : 1;
        const ivoryR = Math.min(250, 229 * shade * cavityFactor);
        const ivoryG = Math.min(244, 222 * shade * cavityFactor);
        const ivoryB = Math.min(228, 201 * shade * cavityFactor);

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

  function updatePlayBtnLabel() {
    if (!animBtn) return;
    const icon = animBtn.querySelector('.subtle-play-icon');
    const label = animBtn.querySelector('.subtle-play-label');
    if (icon) icon.textContent = isAutoPlaying ? '❚❚' : '▶';
    if (label) label.textContent = isAutoPlaying ? 'Pause' : 'Animate';
    animBtn.classList.toggle('is-playing', isAutoPlaying);
    animBtn.setAttribute('aria-pressed', String(isAutoPlaying));
  }

  function updateSpotlightHint(active) {
    if (!spotCanvas) return;
    spotCanvas.style.willChange = active ? 'transform, mask-image, -webkit-mask-image' : 'auto';
  }

  function setSpotlightOverStage(clientX, clientY, target) {
    if (!isSpotlightEnabled()) {
      spotTargetR = 0;
      spotCurR = 0;
      if (spotCanvas) spotCanvas.style.display = 'none';
      return;
    }
    if (spotCanvas && spotCanvas.style.display === 'none') {
      spotCanvas.style.display = 'block';
    }
    const overUi =
      target &&
      target.closest &&
      Boolean(target.closest('button, a, .home-actions-row, .pull-rope-host, .hero-subtle-play, .ai-fab, .ai-drawer'));

    const nextX = Math.max(0, Math.min(stageWidth, clientX - stageLeft));
    const nextY = Math.max(0, Math.min(stageHeight, clientY - stageTop));

    if (reducedMotion || (spotCurR < 4 && !overUi)) {
      spotCurX = nextX;
      spotCurY = nextY;
    }

    spotTargetX = nextX;
    spotTargetY = nextY;
    spotTargetR = overUi ? 0 : Math.min(126, Math.max(96, stageWidth * 0.088));
    if (reducedMotion) {
      spotCurR = spotTargetR;
    }
  }

  function onPointerEnter(e) {
    cacheLayoutMetrics();
    isHoveringStage = true;
    updateSpotlightHint(true);
    setSpotlightOverStage(e.clientX, e.clientY, e.target);
    wakeLoop();
  }

  function onPointerDown(e) {
    if (e.target.closest('button, a, .home-actions-row, .pull-rope-host, .hero-subtle-play')) {
      return;
    }
    cacheLayoutMetrics();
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
    if (isSpotlightEnabled() && e.pointerType !== 'touch' && stageWidth && stageHeight) {
      if (!reducedMotion) {
        const nx = ((e.clientX - stageLeft) / stageWidth - 0.5) * 2;
        const ny = ((e.clientY - stageTop) / stageHeight - 0.5) * 2;
        targetPx = -nx * 5.2;
        targetPy = -ny * 4.2;
      }
      isHoveringStage = true;
      updateSpotlightHint(true);
      setSpotlightOverStage(e.clientX, e.clientY, e.target);
      if (spotCanvas) {
        spotCanvas.style.setProperty('--ivory-x', `${spotCurX.toFixed(1)}px`);
        spotCanvas.style.setProperty('--ivory-y', `${spotCurY.toFixed(1)}px`);
      }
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
    isHoveringStage = false;
    spotTargetR = 0;
    targetPx = 0;
    targetPy = 0;
    wakeLoop();
  }

  function onTouchStart() {
    cacheLayoutMetrics();
    // Touch/mobile viewports intentionally keep Cream Ivory spotlight off cleanly
    spotTargetR = 0;
    spotCurR = 0;
    if (spotCanvas) spotCanvas.style.display = 'none';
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
      cacheLayoutMetrics();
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

  stage.addEventListener('pointerenter', onPointerEnter);
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', onPointerLeave);
  stage.addEventListener('touchstart', onTouchStart, { passive: true });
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
    if (!stageWidth || !stageHeight) return;
    targetCanvas.width = Math.round(stageWidth * dpr);
    targetCanvas.height = Math.round(stageHeight * dpr);
    targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resizeCanvas() {
    sizeOneCanvas(canvas, ctx);
    sizeOneCanvas(altCanvas, altCtx);
    sizeOneCanvas(spotCanvas, spotCtx);
    liquidReveal?.setActive(isActiveView && isSpotlightEnabled());
    lastDrawnIdx = -1;
    drawFrame(Math.round(currentFloat), true);
  }

  function paintFrameToContext(targetCtx, imgSource, w, h, natW, natH) {
    const imgRatio = natW / natH;
    const stageRatio = w / h;

    targetCtx.clearRect(0, 0, w, h);

    if (w <= 767) {
      // Scale mobile product (~0.86x) below the upper action pills with seamless top/bottom stone extension
      const mobileScale = 0.86;
      const drawW = Math.max(w, Math.round(h * imgRatio * mobileScale));
      const drawH = Math.round(drawW / imgRatio);
      const dx = Math.round((w - drawW) * 0.5);
      const dy = Math.round((h - drawH) * 0.68);

      if (dy > 0) {
        targetCtx.save();
        targetCtx.translate(dx, dy);
        targetCtx.scale(1, -1);
        targetCtx.drawImage(imgSource, 0, 0, natW, 56, 0, 0, drawW, dy + 2);
        targetCtx.restore();
      }

      const bottomStart = dy + drawH;
      const bottomGap = h - bottomStart;
      if (bottomGap > 0) {
        targetCtx.save();
        targetCtx.translate(dx, bottomStart);
        targetCtx.scale(1, -1);
        targetCtx.drawImage(imgSource, 0, natH - 46, natW, 46, 0, -bottomGap, drawW, bottomGap + 2);
        targetCtx.restore();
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

  function paintRevealStudioPhoto(targetCtx, imgSource, w, h) {
    const natW = imgSource.naturalWidth;
    const natH = imgSource.naturalHeight;
    if (!natW || !natH) return;

    targetCtx.fillStyle = '#07090d';
    targetCtx.fillRect(0, 0, w, h);

    // Keep the Cream Ivory case & earbuds sized equally to the default Midnight Blue case (~57% of stage height)
    const targetSize = Math.round(Math.min(w * 0.62, h * 0.57));
    const drawW = targetSize;
    const drawH = targetSize;
    const dx = Math.round((w - drawW) * 0.5);
    const dy = Math.round(h * 0.575 - drawH * 0.545);

    // Extend dark studio backdrop & stone surface outward cleanly on all four sides without enlarging the earbuds
    const srcSideW = 84;
    const srcCapH = 72;

    // 1. Extended top/bottom bands (full viewport width)
    if (dy > 0) {
      targetCtx.save();
      targetCtx.translate(dx, dy);
      targetCtx.scale(1, -1);
      targetCtx.drawImage(imgSource, 0, 0, natW, srcCapH, 0, 0, drawW, dy + 2);
      targetCtx.restore();
    }
    const bottomStart = dy + drawH;
    const bottomGap = h - bottomStart;
    if (bottomGap > 0) {
      targetCtx.save();
      targetCtx.translate(dx, bottomStart);
      targetCtx.scale(1, -1);
      targetCtx.drawImage(imgSource, 0, natH - srcCapH - 20, natW * 0.85, srcCapH, 0, -bottomGap, drawW, bottomGap + 2);
      targetCtx.restore();
    }

    // 2. Extended left/right slate studio wings covering full stage height seamlessly
    if (dx > 0) {
      targetCtx.save();
      targetCtx.translate(dx, 0);
      targetCtx.scale(-1, 1);
      targetCtx.drawImage(imgSource, 0, 0, srcSideW, natH, 0, dy, dx + 2, drawH);
      targetCtx.restore();

      const rightStart = dx + drawW;
      const rightWidth = w - rightStart;
      if (rightWidth > 0) {
        targetCtx.save();
        targetCtx.translate(rightStart, 0);
        targetCtx.scale(-1, 1);
        targetCtx.drawImage(imgSource, natW - srcSideW, 0, srcSideW, natH * 0.84, -rightWidth, dy, rightWidth + 2, drawH);
        targetCtx.restore();
      }
    }

    // 3. Draw centered Cream Ivory hardware + dark slate pedestal at exact matched product size
    targetCtx.drawImage(imgSource, dx, dy, drawW, drawH);

    // Smooth corner polish over bottom-right corner mark & soft top/bottom studio fade
    const cornerFade = targetCtx.createRadialGradient(
      dx + drawW,
      dy + drawH,
      2,
      dx + drawW,
      dy + drawH,
      Math.max(42, drawW * 0.14)
    );
    cornerFade.addColorStop(0, '#07090d');
    cornerFade.addColorStop(1, 'rgba(7, 9, 13, 0)');
    targetCtx.fillStyle = cornerFade;
    targetCtx.fillRect(dx + drawW * 0.8, dy + drawH * 0.8, drawW * 0.25, drawH * 0.25);

    const topAmbient = targetCtx.createLinearGradient(0, 0, 0, h * 0.24);
    topAmbient.addColorStop(0, '#07090d');
    topAmbient.addColorStop(1, 'rgba(7, 9, 13, 0)');
    targetCtx.fillStyle = topAmbient;
    targetCtx.fillRect(0, 0, w, h * 0.24);

    const bottomAmbient = targetCtx.createLinearGradient(0, h * 0.86, 0, h);
    bottomAmbient.addColorStop(0, 'rgba(7, 9, 13, 0)');
    bottomAmbient.addColorStop(1, '#07090d');
    targetCtx.fillStyle = bottomAmbient;
    targetCtx.fillRect(0, h * 0.86, w, h * 0.14);
  }

  function drawFrame(idx, force = false) {
    const normalized = ((idx % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
    if (!frames[normalized]) loadFrame(normalized);
    const drawIdx = findNearestLoaded(normalized);
    if (!loaded[drawIdx]) return;
    if (!force && drawIdx === lastDrawnIdx) return;

    const img = frames[drawIdx];
    if (!stageWidth || !stageHeight) return;

    const natW = img.naturalWidth;
    const natH = img.naturalHeight;

    paintFrameToContext(ctx, img, stageWidth, stageHeight, natW, natH);

    const desktopRevealActive = isSpotlightEnabled();
    if (useWebglLiquid && liquidReveal && altCtx && desktopRevealActive) {
      if (liquidStage && liquidStage.style.display === 'none') {
        liquidStage.style.display = 'block';
      }
      if (ivoryReady) {
        paintRevealStudioPhoto(altCtx, ivoryHeroImg, stageWidth, stageHeight);
      } else {
        paintFrameToContext(altCtx, img, stageWidth, stageHeight, natW, natH);
      }
      liquidReveal.syncCanvasSources(canvas, altCanvas);
      if (spotCanvas) spotCanvas.style.display = 'none';
    } else {
      if (liquidStage) liquidStage.style.display = 'none';
      if (spotCtx && desktopRevealActive && !useWebglLiquid) {
        if (spotCanvas && spotCanvas.style.display === 'none') {
          spotCanvas.style.display = 'block';
        }
        if (ivoryReady) {
          paintRevealStudioPhoto(spotCtx, ivoryHeroImg, stageWidth, stageHeight);
        }
      } else if (spotCanvas) {
        spotCanvas.style.display = 'none';
      }
    }

    lastDrawnIdx = drawIdx;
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

    const scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScrollPx));
    const scrollFrames = scrollProgress * (TOTAL_FRAMES - 1);
    const combinedTarget = scrollFrames + dragCurrentOffset + autoPlayOffset;
    const smoothRate = reducedMotion ? 0.55 : 0.24;
    currentFloat += (combinedTarget - currentFloat) * smoothRate;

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
      if (liquidStage) liquidStage.style.transform = transformStr;
    }

    // Fallback CSS spotlight variables when WebGL is unavailable
    if (!useWebglLiquid) {
      spotCurX += (spotTargetX - spotCurX) * 0.14;
      spotCurY += (spotTargetY - spotCurY) * 0.14;
      spotCurR += (spotTargetR - spotCurR) * 0.14;

      if (Math.abs(spotTargetX - spotCurX) < 0.08) spotCurX = spotTargetX;
      if (Math.abs(spotTargetY - spotCurY) < 0.08) spotCurY = spotTargetY;
      if (Math.abs(spotTargetR - spotCurR) < 0.08) spotCurR = spotTargetR;

      if (spotCanvas) {
        spotCanvas.style.setProperty('--ivory-x', `${spotCurX.toFixed(1)}px`);
        spotCanvas.style.setProperty('--ivory-y', `${spotCurY.toFixed(1)}px`);
        spotCanvas.style.setProperty('--ivory-r', `${spotCurR.toFixed(1)}px`);
      }
    }

    drawFrame(Math.round(currentFloat));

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
    } else if (!isHoveringStage) {
      updateSpotlightHint(false);
    }
  }

  cacheLayoutMetrics();
  preloadAllFrames();
  resizeCanvas();
  updatePlayBtnLabel();
  wakeLoop();

  return {
    setRevealImages: (primaryUrl, secondaryUrl) => {
      liquidReveal?.setImages(primaryUrl, secondaryUrl);
    },
    setActive: (active) => {
      isActiveView = Boolean(active);
      liquidReveal?.setActive(isActiveView && isSpotlightEnabled());
      if (isActiveView) {
        autoPlayLastTime = performance.now();
        cacheLayoutMetrics();
        resizeCanvas();
        wakeLoop();
      } else {
        isHoveringStage = false;
        updateSpotlightHint(false);
        stopLoop();
      }
    },
    refresh: () => {
      if (!isActiveView) return;
      cacheLayoutMetrics();
      resizeCanvas();
      wakeLoop();
    },
    destroy: () => {
      destroyed = true;
      stopLoop();
      liquidReveal?.destroy();
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      stage.removeEventListener('pointerenter', onPointerEnter);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', endDrag);
      stage.removeEventListener('pointercancel', endDrag);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('touchstart', onTouchStart);
      animBtn?.removeEventListener('click', onAnimClick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    },
  };
}
