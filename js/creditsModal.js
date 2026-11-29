/* ==========================================================================
   SOMNIFY Creator Credits Trigger, Glassmorphic Modal & Hanging Rope Physics
   - Demand-driven rAF pendulum/spring loop (sleeps cleanly when at rest/closed)
   - GPU-accelerated 3D portrait tilt/zoom + specular highlight
   ========================================================================== */

const MINI_REST_LEN = 42;
const MINI_MAX_PULL = 22;
const MINI_SWING_TRIGGER = 14;

export function initCreditsModal() {
  const host = document.getElementById('credits-host');
  if (!host) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsHover = window.matchMedia('(any-hover: hover)').matches;

  host.innerHTML = `
    <div class="credits-fab-wrap">
      <button
        type="button"
        id="credits-fab"
        class="credits-fab"
        aria-label="Open Creator Credits"
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-controls="credits-modal"
      >
        <span class="credits-fab-glow" aria-hidden="true"></span>
        <span class="credits-fab-sweep" aria-hidden="true"></span>
        <span class="credits-fab-dot" aria-hidden="true"></span>
        <span class="credits-fab-label">Credits</span>
      </button>
    </div>

    <div class="credits-backdrop" id="credits-backdrop" aria-hidden="true"></div>
    <section
      class="credits-modal"
      id="credits-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credits-modal-title"
      aria-hidden="true"
      tabindex="-1"
    >
      <div class="credits-fx-layer" aria-hidden="true">
        <div class="credits-card-spotlight" id="credits-card-spotlight"></div>
      </div>

      <div class="credits-rope-wrap" id="credits-rope-wrap">
        <svg
          class="credits-rope-svg"
          width="120"
          height="84"
          viewBox="0 0 120 84"
          aria-hidden="true"
        >
          <circle class="credits-rope-mount" cx="60" cy="4" r="4" />
          <path id="credits-rope-path" class="credits-rope-cord" d="M 60 0 Q 60 21 60 ${MINI_REST_LEN}" />
          <g id="credits-rope-knob" class="credits-rope-knob" transform="translate(60, ${MINI_REST_LEN})">
            <rect x="-3.5" y="-8" width="7" height="6" rx="1.5" class="credits-rope-ferrule" />
            <circle cx="0" cy="4" r="9.5" class="credits-rope-outer" />
            <circle cx="0" cy="4" r="4" class="credits-rope-core" />
          </g>
        </svg>
        <button
          type="button"
          id="credits-rope-hit"
          class="credits-rope-hit"
          aria-label="Pull or click decorative hanging cord to swing and illuminate creator card"
          title="Pull or click cord to swing"
        ></button>
      </div>

      <button
        type="button"
        id="credits-close-btn"
        class="credits-close-btn"
        aria-label="Close Creator Credits"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div class="credits-modal-body">
        <span class="credits-eyebrow">CREATOR &amp; DESIGNER</span>

        <div class="credits-photo-stage" id="credits-photo-stage">
          <div class="credits-photo-ring" aria-hidden="true"></div>
          <div class="credits-photo-frame" id="credits-photo-frame">
            <img
              src="./assets/muhammed-shadil.jpg"
              alt="Muhammed Shadil — Creator and Designer of SOMNIFY"
              loading="lazy"
              decoding="async"
            />
            <div class="credits-photo-specular" id="credits-photo-specular" aria-hidden="true"></div>
          </div>
        </div>

        <h2 class="credits-name" id="credits-modal-title">Muhammed Shadil</h2>
        <p class="credits-byline">Created &amp; Designed by <strong>Muhammed Shadil</strong></p>
        <p class="credits-craft-note">Product Concept · Interactive 3D &amp; Nocturnal Web Experience</p>

        <div class="credits-social-row">
          <a
            href="https://www.instagram.com/_.shaaaad/"
            target="_blank"
            rel="noopener noreferrer"
            class="credits-social-btn credits-social-btn--ig"
            aria-label="Instagram profile @_.shaaaad (opens in new tab)"
          >
            <span class="credits-social-glow" aria-hidden="true"></span>
            <span class="credits-social-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </span>
            <span class="credits-social-meta">
              <span class="credits-social-platform">Instagram</span>
              <span class="credits-social-handle">@_.shaaaad</span>
            </span>
            <span class="credits-social-arrow" aria-hidden="true">↗</span>
          </a>

          <a
            href="https://www.linkedin.com/in/muhammed-shadil-752181430/"
            target="_blank"
            rel="noopener noreferrer"
            class="credits-social-btn credits-social-btn--li"
            aria-label="LinkedIn profile Muhammed Shadil (opens in new tab)"
          >
            <span class="credits-social-glow" aria-hidden="true"></span>
            <span class="credits-social-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </span>
            <span class="credits-social-meta">
              <span class="credits-social-platform">LinkedIn</span>
              <span class="credits-social-handle">Muhammed Shadil</span>
            </span>
            <span class="credits-social-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  `;

  const fab = document.getElementById('credits-fab');
  const backdrop = document.getElementById('credits-backdrop');
  const modal = document.getElementById('credits-modal');
  const closeBtn = document.getElementById('credits-close-btn');
  const spotlight = document.getElementById('credits-card-spotlight');

  const ropeWrap = document.getElementById('credits-rope-wrap');
  const ropePath = document.getElementById('credits-rope-path');
  const ropeKnob = document.getElementById('credits-rope-knob');
  const ropeHit = document.getElementById('credits-rope-hit');

  const photoStage = document.getElementById('credits-photo-stage');
  const photoFrame = document.getElementById('credits-photo-frame');
  const photoSpecular = document.getElementById('credits-photo-specular');

  const ANCHOR_X = 60;
  const ANCHOR_Y = 0;

  let isOpen = false;
  let destroyed = false;
  let spotlightTimer = null;

  // Mini hanging rope spring & pendulum physics
  let length = MINI_REST_LEN;
  let vLength = 0;
  let angle = 0;
  let vAngle = 0;
  let ropeDragging = false;
  let ropePointerId = null;
  let ropeStartX = 0;
  let ropeStartY = 0;
  let ropeDragDist = 0;
  let ropeTriggered = false;
  let ropeRafId = null;

  // Photo 3D tilt state
  let tiltTapActive = false;

  function triggerSpotlightPulse() {
    if (!spotlight || !photoStage) return;
    spotlight.classList.remove('is-pulsing');
    photoStage.classList.remove('is-spotlight');
    // Restart animation cleanly
    void spotlight.offsetWidth;
    spotlight.classList.add('is-pulsing');
    photoStage.classList.add('is-spotlight');
    clearTimeout(spotlightTimer);
    spotlightTimer = setTimeout(() => {
      spotlight.classList.remove('is-pulsing');
      photoStage.classList.remove('is-spotlight');
    }, 900);
  }

  function updateRopeVisuals() {
    const knobX = ANCHOR_X + Math.sin(angle) * length;
    const knobY = ANCHOR_Y + Math.cos(angle) * length;
    const ctrlX = ANCHOR_X + Math.sin(angle * 0.65) * (length * 0.52);
    const ctrlY = ANCHOR_Y + Math.cos(angle * 0.65) * (length * 0.52);
    const deg = (-angle * 180) / Math.PI;

    ropePath?.setAttribute(
      'd',
      `M ${ANCHOR_X} ${ANCHOR_Y} Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${knobX.toFixed(2)} ${knobY.toFixed(2)}`
    );
    ropeKnob?.setAttribute(
      'transform',
      `translate(${knobX.toFixed(2)}, ${knobY.toFixed(2)}) rotate(${deg.toFixed(2)})`
    );
    if (ropeHit) {
      ropeHit.style.transform = `translate3d(${(knobX - 20).toFixed(2)}px, ${(knobY - 16).toFixed(2)}px, 0)`;
    }
  }

  function isRopeAtRest() {
    return (
      !ropeDragging &&
      Math.abs(length - MINI_REST_LEN) < 0.05 &&
      Math.abs(vLength) < 0.05 &&
      Math.abs(angle) < 0.002 &&
      Math.abs(vAngle) < 0.002
    );
  }

  function stopRopeLoop() {
    if (ropeRafId !== null) {
      cancelAnimationFrame(ropeRafId);
      ropeRafId = null;
    }
  }

  function wakeRopeLoop() {
    if (destroyed || document.hidden || !isOpen || ropeRafId !== null) return;
    ropeRafId = requestAnimationFrame(stepRopePhysics);
  }

  function stepRopePhysics() {
    ropeRafId = null;
    if (destroyed || document.hidden || !isOpen) return;

    if (!ropeDragging) {
      const stretch = length - MINI_REST_LEN;
      vLength = (vLength - 0.24 * stretch) * 0.78;
      length += vLength;

      const restoring = -0.068 * Math.sin(angle);
      vAngle = (vAngle + restoring) * 0.966;
      angle += vAngle;

      if (isRopeAtRest()) {
        length = MINI_REST_LEN;
        vLength = 0;
        angle = 0;
        vAngle = 0;
        updateRopeVisuals();
        return;
      }
    }

    updateRopeVisuals();
    ropeRafId = requestAnimationFrame(stepRopePhysics);
  }

  function impulseMiniRope(dir = 1) {
    vLength = 10;
    vAngle += dir * (reducedMotion ? 0.14 : 0.24);
    triggerSpotlightPulse();
    wakeRopeLoop();
  }

  function onRopeDown(e) {
    ropeDragging = true;
    ropePointerId = e.pointerId;
    ropeStartX = e.clientX;
    ropeStartY = e.clientY;
    ropeDragDist = 0;
    ropeTriggered = false;
    ropeHit?.setPointerCapture?.(ropePointerId);
    ropeHit?.classList.add('is-grabbing');
    wakeRopeLoop();
  }

  function onRopeMove(e) {
    if (!ropeDragging || e.pointerId !== ropePointerId) return;
    const rect = ropeWrap?.getBoundingClientRect();
    if (!rect) return;

    const relX = e.clientX - (rect.left + ANCHOR_X);
    const relY = Math.max(22, e.clientY - rect.top);
    ropeDragDist = Math.hypot(e.clientX - ropeStartX, e.clientY - ropeStartY);

    const targetAngle = Math.max(-0.68, Math.min(0.68, Math.atan2(relX, relY)));
    vAngle = (targetAngle - angle) * 0.45;
    angle += (targetAngle - angle) * 0.5;

    const rawPull = Math.max(0, relY - MINI_REST_LEN);
    const targetLen = MINI_REST_LEN + Math.min(MINI_MAX_PULL, rawPull * 0.85);
    vLength = targetLen - length;
    length = targetLen;

    if (!ropeTriggered && length - MINI_REST_LEN >= MINI_SWING_TRIGGER) {
      ropeTriggered = true;
      triggerSpotlightPulse();
      vLength = -8;
    }
    updateRopeVisuals();
  }

  function endRopeDrag(e) {
    if (!ropeDragging || e.pointerId !== ropePointerId) return;
    ropeDragging = false;
    ropeHit?.classList.remove('is-grabbing');
    try {
      ropeHit?.releasePointerCapture(ropePointerId);
    } catch {
      // Ignore already released capture
    }

    if (ropeDragDist < 8 && !ropeTriggered) {
      impulseMiniRope(angle >= 0 ? -1 : 1);
    } else {
      vLength = -(length - MINI_REST_LEN) * 0.36;
      vAngle += -angle * 0.1;
      triggerSpotlightPulse();
    }
    updateRopeVisuals();
    if (!isRopeAtRest()) wakeRopeLoop();
  }

  function onRopeKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      impulseMiniRope(angle >= 0 ? -1 : 1);
    }
  }

  // Magnetic zoom + subtle follow on Credits FAB (mouse/pen pointers)
  function onFabPointerMove(e) {
    if ((e.pointerType && e.pointerType === 'touch') || !fab) return;
    const rect = fab.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    fab.style.transform = `translate3d(${(dx * -3.5).toFixed(2)}px, ${(dy * 3.5).toFixed(2)}px, 0) scale(1.06)`;
  }

  function onFabPointerLeave() {
    if (!fab) return;
    fab.style.transform = '';
  }

  // Creator photo 3D tilt + specular highlight
  function resetPhotoTilt() {
    if (photoFrame) {
      photoFrame.style.transform = '';
    }
    if (photoSpecular) {
      photoSpecular.style.opacity = '';
      photoSpecular.style.transform = '';
    }
  }

  function onPhotoMove(e) {
    if ((e.pointerType && e.pointerType === 'touch') || !photoStage || !photoFrame) return;
    const rect = photoStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const clampX = Math.max(-1, Math.min(1, nx));
    const clampY = Math.max(-1, Math.min(1, ny));

    const maxTilt = reducedMotion ? 6 : 12;
    const rotY = clampX * maxTilt;
    const rotX = -clampY * maxTilt;

    photoFrame.style.transform = `perspective(680px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.08, 1.08, 1.08)`;

    if (photoSpecular) {
      photoSpecular.style.opacity = '0.92';
      photoSpecular.style.transform = `translate3d(${(clampX * 36).toFixed(1)}px, ${(clampY * 36).toFixed(1)}px, 0)`;
    }
  }

  function onPhotoClick() {
    if (supportsHover) {
      triggerSpotlightPulse();
      return;
    }
    tiltTapActive = !tiltTapActive;
    photoStage?.classList.toggle('is-tapped', tiltTapActive);
    triggerSpotlightPulse();
  }

  function openModal() {
    if (isOpen) return;
    isOpen = true;
    backdrop?.classList.add('is-open');
    modal?.classList.add('is-open');
    backdrop?.setAttribute('aria-hidden', 'false');
    modal?.setAttribute('aria-hidden', 'false');
    fab?.setAttribute('aria-expanded', 'true');
    fab?.classList.add('is-active');
    document.body.classList.add('credits-open');

    // Subtle entrance pendulum swing & spotlight bloom
    if (!reducedMotion) {
      angle = -0.18;
      vAngle = 0.03;
      vLength = 8;
      updateRopeVisuals();
      wakeRopeLoop();
    }
    triggerSpotlightPulse();
    requestAnimationFrame(() => closeBtn?.focus({ preventScroll: true }));
  }

  function closeModal(restoreFocus = true) {
    if (!isOpen) return;
    isOpen = false;
    stopRopeLoop();
    backdrop?.classList.remove('is-open');
    modal?.classList.remove('is-open');
    backdrop?.setAttribute('aria-hidden', 'true');
    modal?.setAttribute('aria-hidden', 'true');
    fab?.setAttribute('aria-expanded', 'false');
    fab?.classList.remove('is-active');
    document.body.classList.remove('credits-open');
    tiltTapActive = false;
    photoStage?.classList.remove('is-tapped');
    resetPhotoTilt();

    if (restoreFocus) {
      fab?.focus({ preventScroll: true });
    }
  }

  function onDocumentKeyDown(e) {
    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeModal(true);
    }
  }

  function onBackdropClick() {
    closeModal(true);
  }

  function onCloseClick() {
    closeModal(true);
  }

  function onFabClick() {
    if (isOpen) closeModal(true);
    else openModal();
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopRopeLoop();
    } else if (isOpen && !isRopeAtRest()) {
      wakeRopeLoop();
    }
  }

  fab?.addEventListener('click', onFabClick);
  fab?.addEventListener('pointermove', onFabPointerMove);
  fab?.addEventListener('mousemove', onFabPointerMove);
  fab?.addEventListener('pointerleave', onFabPointerLeave);
  backdrop?.addEventListener('click', onBackdropClick);
  closeBtn?.addEventListener('click', onCloseClick);
  document.addEventListener('keydown', onDocumentKeyDown);
  document.addEventListener('visibilitychange', onVisibilityChange);

  ropeHit?.addEventListener('pointerdown', onRopeDown);
  ropeHit?.addEventListener('pointermove', onRopeMove);
  ropeHit?.addEventListener('pointerup', endRopeDrag);
  ropeHit?.addEventListener('pointercancel', endRopeDrag);
  ropeHit?.addEventListener('keydown', onRopeKeyDown);

  photoStage?.addEventListener('pointermove', onPhotoMove);
  photoStage?.addEventListener('mousemove', onPhotoMove);
  photoStage?.addEventListener('pointerleave', resetPhotoTilt);
  photoStage?.addEventListener('mouseleave', resetPhotoTilt);
  photoStage?.addEventListener('click', onPhotoClick);

  updateRopeVisuals();

  return {
    open: openModal,
    close: () => closeModal(false),
    destroy: () => {
      destroyed = true;
      stopRopeLoop();
      clearTimeout(spotlightTimer);
      fab?.removeEventListener('click', onFabClick);
      fab?.removeEventListener('pointermove', onFabPointerMove);
      fab?.removeEventListener('mousemove', onFabPointerMove);
      fab?.removeEventListener('pointerleave', onFabPointerLeave);
      backdrop?.removeEventListener('click', onBackdropClick);
      closeBtn?.removeEventListener('click', onCloseClick);
      document.removeEventListener('keydown', onDocumentKeyDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      ropeHit?.removeEventListener('pointerdown', onRopeDown);
      ropeHit?.removeEventListener('pointermove', onRopeMove);
      ropeHit?.removeEventListener('pointerup', endRopeDrag);
      ropeHit?.removeEventListener('pointercancel', endRopeDrag);
      ropeHit?.removeEventListener('keydown', onRopeKeyDown);
      photoStage?.removeEventListener('pointermove', onPhotoMove);
      photoStage?.removeEventListener('mousemove', onPhotoMove);
      photoStage?.removeEventListener('pointerleave', resetPhotoTilt);
      photoStage?.removeEventListener('mouseleave', resetPhotoTilt);
      photoStage?.removeEventListener('click', onPhotoClick);
    },
  };
}
