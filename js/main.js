/* ==========================================================================
   SOMNIFY Main Entry — Interactive Modules, Stepper, Smart Alarm & Navigation
   ========================================================================== */

import { ALARM_PHASES, QUIET_MOMENTS } from './data.js';
import { initEegLab, initDreamDashboard } from './charts.js';
import { initStore } from './store.js';

function createToastController() {
  const toast = document.getElementById('toast');
  let timer = null;
  return (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
  };
}

function initProblemsToggle() {
  const card = document.getElementById('venn-card');
  const buttons = document.querySelectorAll('[data-venn-mode]');
  if (!card || !buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.vennMode;
      buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
      card.classList.toggle('is-synced', mode === 'sync');
    });
  });
}

function initSmartAlarmTimeline() {
  const track = document.getElementById('alarm-track');
  const detail = document.getElementById('alarm-detail-bar');
  if (!track || !detail) return;

  let activeIdx = 3; // Optimal Wake highlighted by default

  function render() {
    const phase = ALARM_PHASES[activeIdx];
    track.innerHTML = ALARM_PHASES.map(
      (p, idx) => `
      <button type="button" class="alarm-node ${idx === activeIdx ? 'is-active' : ''}" data-phase="${p.id}" data-idx="${idx}">
        <div class="alarm-dot"></div>
        <span>${p.label}</span>
      </button>
    `
    ).join('');

    detail.innerHTML = `
      <div style="flex:1 1 320px;">
        <div class="mono-num" style="font-size:0.74rem;color:var(--accent);font-weight:600;">
          ${phase.time} • ${phase.label}
        </div>
        <strong style="display:block;font-family:var(--font-display);font-size:1.05rem;margin-top:0.2rem;">
          ${phase.title}
        </strong>
        <p style="margin:0.35rem 0 0;font-size:0.88rem;color:var(--ink-secondary);">${phase.detail}</p>
      </div>
      <div class="mono-num" style="flex:0 1 340px;background:var(--bg-card);border:1px solid var(--border-hairline);padding:0.85rem 1rem;border-radius:var(--radius-xs);font-size:0.78rem;color:var(--ink);">
        ${phase.recapLine}
      </div>
    `;
  }

  track.addEventListener('click', (e) => {
    const node = e.target.closest('[data-idx]');
    if (!node) return;
    activeIdx = Number(node.dataset.idx);
    render();
  });

  render();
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
      <div style="flex:1 1 400px;">
        <div class="eyebrow" style="margin-bottom:0.45rem;">Moment ${m.num} / 05 — ${m.title}</div>
        <h3 class="display-md" style="margin-bottom:0.45rem;">${m.heading}</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.94rem;">${m.body}</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.75rem;align-items:flex-end;">
        <div class="mono-num" style="font-size:0.74rem;padding:0.55rem 0.9rem;border-radius:var(--radius-xs);background:var(--bg-paper);border:1px solid var(--border-hairline);">
          ${m.telemetry}
        </div>
        <div style="display:flex;gap:0.5rem;">
          <button type="button" class="btn btn--ghost btn--sm" id="moment-prev">← Prev</button>
          <button type="button" class="btn btn--primary btn--sm" id="moment-next">Next Moment →</button>
        </div>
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

function initNavigationAndWaitlist(showToast) {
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

  // Scroll-spy for active section link
  const anchors = Array.from(document.querySelectorAll('#nav-links a[href^="#"]'));
  const sections = anchors
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = '#' + entry.target.id;
          anchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach((sec) => obs.observe(sec));
  }

  // Waitlist form
  const waitlistForm = document.getElementById('waitlist-form');
  waitlistForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = waitlistForm.querySelector('input[type="email"]');
    const email = input?.value.trim();
    if (!email) return;
    if (input) input.value = '';
    showToast(`Early-access updates queued for ${email}`);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const showToast = createToastController();
  initProblemsToggle();
  initEegLab();
  initDreamDashboard();
  initSmartAlarmTimeline();
  initQuietMomentsStepper();
  initStore(showToast);
  initNavigationAndWaitlist(showToast);
});
