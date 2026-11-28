/* ==========================================================================
   SOMNIFY Home Micro-Interactions — Parallax, Magnetic Hover & Ivory Spotlight
   ========================================================================== */

export function initHomeFx() {
  const homeView = document.querySelector('[data-view="home"]');
  const parallaxStage = document.getElementById('hero-parallax-stage');
  const ivoryLayer = document.getElementById('hero-ivory-layer');
  const togglePill = document.getElementById('ivory-lens-toggle');

  if (!homeView || !parallaxStage || !ivoryLayer) return null;

  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Parallax state
  let targetPx = 0;
  let targetPy = 0;
  let curPx = 0;
  let curPy = 0;

  // Ivory spotlight state
  let lensMode = isDesktopPointer ? 'auto' : 'locked'; // 'auto' | 'locked' | 'off'
  let targetMx = window.innerWidth * 0.5;
  let targetMy = window.innerHeight * 0.45;
  let curMx = targetMx;
  let curMy = targetMy;
  let targetRadius = lensMode === 'locked' ? 115 : 0;
  let curRadius = targetRadius;
  let idleTimer = null;
  let rafId = null;

  function updateToggleUI() {
    if (!togglePill) return;
    const labels = {
      auto: 'Ivory Lens: Auto',
      locked: 'Ivory Lens: On',
      off: 'Ivory Lens: Off',
    };
    togglePill.textContent = labels[lensMode];
    togglePill.setAttribute('aria-pressed', lensMode !== 'off' ? 'true' : 'false');
    togglePill.dataset.lensMode = lensMode;
  }

  function scheduleIdleShrink() {
    clearTimeout(idleTimer);
    if (lensMode !== 'auto') return;
    idleTimer = setTimeout(() => {
      if (lensMode === 'auto') targetRadius = 0;
    }, 1500);
  }

  function handlePointerMove(e) {
    if (!homeView.classList.contains('is-active')) return;
    if (e.target.closest('#pull-rope-host') || e.target.closest('#ivory-lens-toggle')) return;

    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;

    if (isDesktopPointer) {
      const nx = (e.clientX / w - 0.5) * 2;
      const ny = (e.clientY / h - 0.5) * 2;
      targetPx = -nx * 6.5;
      targetPy = -ny * 5.5;
    }

    if (lensMode === 'auto') {
      targetMx = e.clientX;
      targetMy = e.clientY;
      targetRadius = 115;
      scheduleIdleShrink();
    } else if (lensMode === 'locked') {
      targetMx = e.clientX;
      targetMy = e.clientY;
      targetRadius = 115;
    }
  }

  function handlePointerLeave() {
    targetPx = 0;
    targetPy = 0;
    if (lensMode === 'auto') {
      targetRadius = 0;
    }
  }

  homeView.addEventListener('pointermove', handlePointerMove);
  homeView.addEventListener('pointerleave', handlePointerLeave);

  // Touch tap support on mobile to move spotlight when locked
  homeView.addEventListener('pointerdown', (e) => {
    if (isDesktopPointer) return;
    if (e.target.closest('button') || e.target.closest('#pull-rope-host')) return;
    targetMx = e.clientX;
    targetMy = e.clientY;
    if (lensMode === 'off') {
      lensMode = 'locked';
      updateToggleUI();
    }
    targetRadius = 105;
  });

  togglePill?.addEventListener('click', () => {
    const order = ['auto', 'locked', 'off'];
    lensMode = order[(order.indexOf(lensMode) + 1) % order.length];
    updateToggleUI();

    if (lensMode === 'off') {
      targetRadius = 0;
    } else if (lensMode === 'locked') {
      targetMx = curMx || window.innerWidth * 0.5;
      targetMy = curMy || window.innerHeight * 0.45;
      targetRadius = 115;
    } else {
      targetRadius = 115;
      scheduleIdleShrink();
    }
  });

  // Magnetic hover pull on the 3 vertical home buttons (desktop only)
  if (isDesktopPointer) {
    const buttons = homeView.querySelectorAll('.home-actions-col .btn');
    buttons.forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        btn.style.transform = `translate3d(${(dx * 4.5).toFixed(2)}px, ${(dy * 3.8).toFixed(2)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  function tick() {
    if (homeView.classList.contains('is-active')) {
      if (isDesktopPointer) {
        curPx += (targetPx - curPx) * 0.085;
        curPy += (targetPy - curPy) * 0.085;
        parallaxStage.style.transform = `translate3d(${curPx.toFixed(2)}px, ${curPy.toFixed(2)}px, 0) scale(1.04)`;
      } else {
        parallaxStage.style.transform = 'scale(1.04)';
      }

      curMx += (targetMx - curMx) * 0.16;
      curMy += (targetMy - curMy) * 0.16;
      curRadius += (targetRadius - curRadius) * 0.14;

      if (curRadius < 0.35 && targetRadius === 0) curRadius = 0;

      // Convert viewport coordinates to parallaxStage-local coordinates
      const rect = parallaxStage.getBoundingClientRect();
      const localX = curMx - rect.left;
      const localY = curMy - rect.top;

      ivoryLayer.style.setProperty('--mx', `${localX.toFixed(1)}px`);
      ivoryLayer.style.setProperty('--my', `${localY.toFixed(1)}px`);
      ivoryLayer.style.setProperty('--ivory-radius', `${curRadius.toFixed(1)}px`);
    }

    rafId = requestAnimationFrame(tick);
  }

  updateToggleUI();
  rafId = requestAnimationFrame(tick);

  return {
    destroy: () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(idleTimer);
    },
  };
}
