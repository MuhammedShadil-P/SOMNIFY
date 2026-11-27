/* ==========================================================================
   SOMNIFY Main Entry — Stepper, FAQs, Insights Modal & Store Initialization
   ========================================================================== */

import { QUIET_MOMENTS } from './data.js';
import { initDreamDashboard } from './charts.js';
import { initStore } from './store.js';

function createToastController() {
  const toast = document.getElementById('toast');
  let timer = null;
  return (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  };
}

function initQuietMomentsStepper() {
  const track = document.getElementById('stepper-track');
  const panel = document.getElementById('moment-panel');
  if (!track || !panel) return;

  let stepIdx = 0;

  function render() {
    const m = QUIET_MOMENTS[stepIdx];
    track.innerHTML = QUIET_MOMENTS.map(
      (item, idx) => `
      <button type="button" class="moment-btn ${idx === stepIdx ? 'is-active' : ''}" data-step="${idx}">
        <div class="moment-circle">${item.num}</div>
        <div>
          <h3>${item.title}</h3>
          <p>${item.short}</p>
        </div>
      </button>
    `
    ).join('');

    panel.innerHTML = `
      <div style="flex:1 1 360px;">
        <div class="mono-num" style="font-size:0.74rem;color:var(--accent);font-weight:600;margin-bottom:0.3rem;">
          MOMENT ${m.num} / 05 — ${m.title}
        </div>
        <h3 class="display-md" style="margin-bottom:0.35rem;">${m.heading}</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;">${m.body}</p>
      </div>
      <div style="display:flex;gap:0.5rem;">
        <button type="button" class="btn btn--outline btn--sm" id="moment-prev">← Prev</button>
        <button type="button" class="btn btn--dark btn--sm" id="moment-next">Next →</button>
      </div>
    `;
  }

  track.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-step]');
    if (!btn) return;
    stepIdx = Number(btn.dataset.step);
    render();
  });

  panel.addEventListener('click', (e) => {
    if (e.target.id === 'moment-prev') {
      stepIdx = (stepIdx - 1 + QUIET_MOMENTS.length) % QUIET_MOMENTS.length;
      render();
    } else if (e.target.id === 'moment-next') {
      stepIdx = (stepIdx + 1) % QUIET_MOMENTS.length;
      render();
    }
  });

  render();
}

function initInsightsModal() {
  const modal = document.getElementById('insights-modal');
  const openBtn = document.getElementById('open-insights-btn');
  const closeBtn = document.getElementById('close-insights-btn');
  if (!modal || !openBtn) return;

  function openModal() {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  openBtn.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

function initFaqs() {
  const list = document.getElementById('faq-list');
  if (!list) return;

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-q');
    if (!btn) return;
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('is-open');
    list.querySelectorAll('.faq-item').forEach((el) => el.classList.remove('is-open'));
    if (!isOpen) item.classList.add('is-open');
  });
}

function initNavigation() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');

  menuBtn?.addEventListener('click', () => {
    navLinks?.classList.toggle('is-open');
  });

  navLinks?.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      navLinks.classList.remove('is-open');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const showToast = createToastController();
  initDreamDashboard();
  initQuietMomentsStepper();
  initInsightsModal();
  initFaqs();
  initStore(showToast);
  initNavigation();
});
