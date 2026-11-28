/* ==========================================================================
   SOMNIFY Hanging Pull-Rope Theme Switcher — Spring & Pendulum Physics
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

  const cordPath = document.getElementById('rope-cord-path');
  const knobGroup = document.getElementById('rope-knob-group');
  const hitBtn = document.getElementById('pull-rope-btn');
  const modeLabel = document.getElementById('rope-mode-label');
  applyTheme(currentTheme, false);

  // Spring & Pendulum Physics State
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
    const wrap = host.querySelector('.pull-rope-wrap');
    if (wrap) wrap.setAttribute('data-theme-state', currentTheme);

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

    // Subtle natural bend control point lagged behind knob swing
    const ctrlX = ANCHOR_X + Math.sin(angle * 0.65) * (length * 0.52);
    const ctrlY = ANCHOR_Y + Math.cos(angle * 0.65) * (length * 0.52);

    if (cordPath) {
      cordPath.setAttribute(
        'd',
        `M ${ANCHOR_X} ${ANCHOR_Y} Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${knobX.toFixed(2)} ${knobY.toFixed(2)}`
      );
    }

    if (knobGroup) {
      const deg = (-angle * 180) / Math.PI;
      knobGroup.setAttribute(
        'transform',
        `translate(${knobX.toFixed(2)}, ${knobY.toFixed(2)}) rotate(${deg.toFixed(2)})`
      );
    }

    if (hitBtn) {
      hitBtn.style.left = `${knobX - 24}px`;
      hitBtn.style.top = `${knobY - 20}px`;
    }
  }

  function stepPhysics() {
    if (!isDragging) {
      // Vertical elastic spring restoring to REST_LENGTH
      const stretch = length - REST_LENGTH;
      const springForce = -0.22 * stretch;
      vLength = (vLength + springForce) * 0.78;
      length += vLength;

      // Damped harmonic pendulum swing
      const gravityRestoring = -0.052 * Math.sin(angle);
      vAngle = (vAngle + gravityRestoring) * 0.968;
      angle += vAngle;

      if (
        Math.abs(stretch) < 0.05 &&
        Math.abs(vLength) < 0.05 &&
        Math.abs(angle) < 0.002 &&
        Math.abs(vAngle) < 0.002
      ) {
        length = REST_LENGTH;
        vLength = 0;
        angle = 0;
        vAngle = 0;
      }
    }

    updateVisuals();
    rafId = requestAnimationFrame(stepPhysics);
  }

  hitBtn?.addEventListener('pointerdown', (e) => {
    isDragging = true;
    pointerId = e.pointerId;
    startClientX = e.clientX;
    startClientY = e.clientY;
    dragDistance = 0;
    triggeredInDrag = false;
    hitBtn.setPointerCapture(pointerId);
    hitBtn.classList.add('is-grabbing');
  });

  hitBtn?.addEventListener('pointermove', (e) => {
    if (!isDragging || e.pointerId !== pointerId) return;

    const hostRect = host.getBoundingClientRect();
    const relX = e.clientX - (hostRect.left + ANCHOR_X);
    const relY = Math.max(40, e.clientY - hostRect.top);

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
  });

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
      // Quick click / tap: tug downward + impart lively left-right pendulum swing + toggle theme
      vLength = 14;
      vAngle += (angle >= 0 ? -1 : 1) * 0.18;
      toggleTheme();
    } else {
      // Elastic release recoil + residual swing momentum
      vLength = -(length - REST_LENGTH) * 0.34;
      vAngle += -angle * 0.06;
    }
  }

  hitBtn?.addEventListener('pointerup', endDrag);
  hitBtn?.addEventListener('pointercancel', endDrag);

  // Keyboard support (Enter / Space)
  hitBtn?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      vLength = 14;
      vAngle = 0.16;
      toggleTheme();
    }
  });

  updateVisuals();
  rafId = requestAnimationFrame(stepPhysics);

  return {
    getTheme: () => currentTheme,
    setTheme: (theme) => applyTheme(theme, true),
    destroy: () => {
      if (rafId) cancelAnimationFrame(rafId);
    },
  };
}
