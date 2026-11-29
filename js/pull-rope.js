/* ==========================================================================
   SOMNIFY Hanging Pull-Rope Theme Switcher — Demand-Driven Spring & Pendulum
   - Updates GPU transforms & CSS variables directly via rAF (zero per-frame re-renders)
   - Automatically sleeps when at rest or when document.hidden === true
   ========================================================================== */

const THEME_STORAGE_KEY = 'somnify_theme';
const REST_LENGTH = 104;
const PULL_THRESHOLD = 40;
const MAX_PULL = 72;

export function initPullRope(onThemeChange) {
  const host = document.getElementById('pull-rope-host');
  if (!host) return null;

  const ANCHOR_X = 64;
  const ANCHOR_Y = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentTheme = loadTheme();

  host.innerHTML = `
    <div class="pull-rope-wrap" data-theme-state="${currentTheme}">
      <svg
        class="pull-rope-svg"
        width="128"
        height="215"
        viewBox="0 0 128 215"
        aria-hidden="true"
      >
        <circle class="rope-mount" cx="${ANCHOR_X}" cy="5" r="5" />
        <path id="rope-cord-path" class="rope-cord" d="M ${ANCHOR_X} 0 Q ${ANCHOR_X} 52 ${ANCHOR_X} ${REST_LENGTH}" />
        <g id="rope-knob-group" class="rope-knob-group" transform="translate(${ANCHOR_X}, ${REST_LENGTH})">
          <rect x="-5" y="-12" width="10" height="8" rx="2" class="rope-ferrule" />
          <circle cx="0" cy="4" r="14" class="rope-knob-outer" />
          <circle cx="0" cy="4" r="6" class="rope-knob-core" />
        </g>
      </svg>
      <button
        type="button"
        id="pull-rope-btn"
        class="pull-rope-hit"
        aria-label="Pull rope to toggle Dark and Light theme"
        title="Pull down or click to switch theme"
      >
        <span class="sr-only">Toggle Light and Dark Theme</span>
      </button>
      <span class="rope-mode-label" id="rope-mode-label">${currentTheme === 'black' ? 'DARK' : 'LIGHT'}</span>
    </div>
  `;

  const wrapEl = host.querySelector('.pull-rope-wrap');
  const cordPath = document.getElementById('rope-cord-path');
  const knobGroup = document.getElementById('rope-knob-group');
  const hitBtn = document.getElementById('pull-rope-btn');
  const modeLabel = document.getElementById('rope-mode-label');
  applyTheme(currentTheme, false);

  let length = REST_LENGTH;
  let vLength = 0;
  let angle = 0;
  let vAngle = 0;

  let isDragging = false;
  let pointerId = null;
  let startClientX = 0;
  let startClientY = 0;
  let dragDistance = 0;
  let triggeredInDrag = false;
  let rafId = null;
  let destroyed = false;

  function loadTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'white' || saved === 'black') return saved;
    } catch {
      // Ignore storage failures
    }
    return 'black';
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }

  function applyTheme(theme, notify = true) {
    currentTheme = theme === 'white' ? 'white' : 'black';
    const attr = currentTheme === 'white' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', attr);
    saveTheme(currentTheme);

    if (modeLabel) {
      modeLabel.textContent = currentTheme === 'black' ? 'DARK' : 'LIGHT';
    }
    if (wrapEl) wrapEl.setAttribute('data-theme-state', currentTheme);

    if (notify && onThemeChange) {
      onThemeChange(currentTheme);
    }
  }

  function toggleTheme() {
    applyTheme(currentTheme === 'black' ? 'white' : 'black', true);
    knobGroup?.classList.add('is-snapped');
    setTimeout(() => knobGroup?.classList.remove('is-snapped'), 240);
  }

  function updateVisuals() {
    const knobX = ANCHOR_X + Math.sin(angle) * length;
    const knobY = ANCHOR_Y + Math.cos(angle) * length;

    const ctrlX = ANCHOR_X + Math.sin(angle * 0.65) * (length * 0.52);
    const ctrlY = ANCHOR_Y + Math.cos(angle * 0.65) * (length * 0.52);

    if (cordPath) {
      cordPath.setAttribute(
        'd',
        `M ${ANCHOR_X} ${ANCHOR_Y} Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${knobX.toFixed(2)} ${knobY.toFixed(2)}`
      );
    }

    const deg = (-angle * 180) / Math.PI;
    if (knobGroup) {
      knobGroup.setAttribute(
        'transform',
        `translate(${knobX.toFixed(2)}, ${knobY.toFixed(2)}) rotate(${deg.toFixed(2)})`
      );
    }

    if (wrapEl) {
      wrapEl.style.setProperty('--x', `${knobX.toFixed(2)}px`);
      wrapEl.style.setProperty('--y', `${knobY.toFixed(2)}px`);
      wrapEl.style.setProperty('--angle', `${deg.toFixed(2)}deg`);
    }

    if (hitBtn) {
      hitBtn.style.transform = `translate3d(${(knobX - 24).toFixed(2)}px, ${(knobY - 20).toFixed(2)}px, 0)`;
    }
  }

  function isAtRest() {
    return (
      !isDragging &&
      Math.abs(length - REST_LENGTH) < 0.05 &&
      Math.abs(vLength) < 0.05 &&
      Math.abs(angle) < 0.002 &&
      Math.abs(vAngle) < 0.002
    );
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function wakeLoop() {
    if (destroyed || document.hidden || rafId !== null) return;
    rafId = requestAnimationFrame(stepPhysics);
  }

  function stepPhysics() {
    rafId = null;
    if (destroyed || document.hidden) return;

    if (!isDragging) {
      const stretch = length - REST_LENGTH;
      const springForce = -0.22 * stretch;
      vLength = (vLength + springForce) * 0.78;
      length += vLength;

      const gravityRestoring = -0.052 * Math.sin(angle);
      vAngle = (vAngle + gravityRestoring) * 0.968;
      angle += vAngle;

      if (isAtRest()) {
        length = REST_LENGTH;
        vLength = 0;
        angle = 0;
        vAngle = 0;
        updateVisuals();
        return; // Sleep rAF loop cleanly until next pull/key
      }
    }

    updateVisuals();
    rafId = requestAnimationFrame(stepPhysics);
  }

  function onPointerDown(e) {
    isDragging = true;
    pointerId = e.pointerId;
    startClientX = e.clientX;
    startClientY = e.clientY;
    dragDistance = 0;
    triggeredInDrag = false;
    hitBtn.setPointerCapture?.(pointerId);
    hitBtn.classList.add('is-grabbing');
    wakeLoop();
  }

  function onPointerMove(e) {
    if (!isDragging || e.pointerId !== pointerId) return;

    const wrapRect = wrapEl ? wrapEl.getBoundingClientRect() : host.getBoundingClientRect();
    const scale = wrapRect.width ? wrapRect.width / 128 : 1;
    const relX = (e.clientX - (wrapRect.left + ANCHOR_X * scale)) / scale;
    const relY = Math.max(40, (e.clientY - wrapRect.top) / scale);

    dragDistance = Math.hypot(e.clientX - startClientX, e.clientY - startClientY);

    const targetAngle = Math.max(-0.58, Math.min(0.58, Math.atan2(relX, relY)));
    vAngle = (targetAngle - angle) * 0.45;
    angle += (targetAngle - angle) * 0.5;

    const rawPull = Math.max(0, relY - REST_LENGTH);
    const dampedPull = Math.min(MAX_PULL, rawPull * 0.85);
    const targetLen = REST_LENGTH + dampedPull;
    vLength = targetLen - length;
    length = targetLen;

    if (!triggeredInDrag && length - REST_LENGTH >= PULL_THRESHOLD) {
      triggeredInDrag = true;
      toggleTheme();
      vLength = -10;
    }
    wakeLoop();
  }

  function endDrag(e) {
    if (!isDragging || e.pointerId !== pointerId) return;
    isDragging = false;
    hitBtn?.classList.remove('is-grabbing');
    try {
      hitBtn?.releasePointerCapture(pointerId);
    } catch {
      // Ignore if already released
    }

    if (dragDistance < 8 && !triggeredInDrag) {
      // Quick click / tap: apply tactile spring tug + lively pendulum swing impulse
      vLength = 15;
      vAngle += (angle >= 0 ? -1 : 1) * 0.24;
      toggleTheme();
    } else {
      // Elastic release recoil + residual swing momentum
      vLength = -(length - REST_LENGTH) * 0.36;
      vAngle += -angle * 0.08;
    }
    updateVisuals();
    if (!isAtRest()) wakeLoop();
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      vLength = 15;
      vAngle = 0.22;
      toggleTheme();
      wakeLoop();
    }
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopLoop();
    } else if (!isAtRest()) {
      wakeLoop();
    }
  }

  hitBtn?.addEventListener('pointerdown', onPointerDown);
  hitBtn?.addEventListener('pointermove', onPointerMove);
  hitBtn?.addEventListener('pointerup', endDrag);
  hitBtn?.addEventListener('pointercancel', endDrag);
  hitBtn?.addEventListener('keydown', onKeyDown);
  document.addEventListener('visibilitychange', onVisibilityChange);

  updateVisuals();

  return {
    getTheme: () => currentTheme,
    setTheme: (theme) => applyTheme(theme, true),
    destroy: () => {
      destroyed = true;
      stopLoop();
      hitBtn?.removeEventListener('pointerdown', onPointerDown);
      hitBtn?.removeEventListener('pointermove', onPointerMove);
      hitBtn?.removeEventListener('pointerup', endDrag);
      hitBtn?.removeEventListener('pointercancel', endDrag);
      hitBtn?.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    },
  };
}
