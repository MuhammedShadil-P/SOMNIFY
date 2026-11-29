/* ==========================================================================
   SOMNIFY Multi-View Router, Pull-Rope Theme, Hero Scroll & Tactile Polish
   ========================================================================== */

import { ALARM_PHASES, QUIET_MOMENTS, REVIEWS, PRODUCT_COMPARISON } from './data.js?v=37';
import { initPullRope } from './pull-rope.js?v=37';
import { initHeroScroll } from './hero-scroll.js?v=37';
import { initSimulatedSleepDemo, initDreamDashboard } from './charts.js?v=37';
import { initStore } from './store.js?v=37';
import { initAssistantWidget } from './assistantUi.js?v=37';
import { initCreditsModal } from './creditsModal.js?v=37';
import { initSoundLab } from './soundLab.js?v=37';

function createToastController() {
  const toast = document.getElementById('toast');
  let timer = null;
  return (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-visible'), 2500);
  };
}

function initMagneticButtons() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const buttons = document.querySelectorAll('.home-actions-row .btn');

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

function initViewRouter(onViewChange) {
  const views = document.querySelectorAll('[data-view]');
  const navLinks = document.getElementById('nav-links');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const validViews = new Set(['home', 'how-it-works', 'reviews', 'demo', 'shop', 'order-confirmation']);

  function setView(viewName, updateHash = true) {
    const target = validViews.has(viewName) ? viewName : 'home';

    views.forEach((el) => {
      const match = el.dataset.view === target;
      el.classList.toggle('is-active', match);
      el.setAttribute('aria-hidden', String(!match));
    });

    document.body.classList.toggle('is-home', target === 'home');

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.nav === target);
    });

    navLinks?.classList.remove('is-open');

    if (updateHash) {
      const nextHash = target === 'home' ? '#home' : `#${target}`;
      if (window.location.hash !== nextHash) {
        history.replaceState(null, '', nextHash);
      }
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    if (onViewChange) onViewChange(target);
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-nav]');
    if (!trigger) return;
    e.preventDefault();
    setView(trigger.dataset.nav);
  });

  menuBtn?.addEventListener('click', () => {
    navLinks?.classList.toggle('is-open');
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    setView(validViews.has(hash) ? hash : 'home', false);
  });

  const initial = window.location.hash.replace('#', '');
  setView(validViews.has(initial) ? initial : 'home', false);

  return setView;
}

function initSmartAlarmTimeline() {
  const track = document.getElementById('alarm-track');
  const detail = document.getElementById('alarm-detail-bar');
  if (!track || !detail) return;

  let activeIdx = 3;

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
      <div style="flex:1 1 300px;">
        <div class="mono-num" style="font-size:0.72rem;color:var(--accent-glow);font-weight:600;">
          ${phase.time} • ${phase.label}
        </div>
        <strong style="display:block;font-family:var(--font-display);font-size:1rem;margin-top:0.2rem;">
          ${phase.title}
        </strong>
        <p style="margin:0.3rem 0 0;font-size:0.86rem;color:var(--ink-secondary);">${phase.detail}</p>
      </div>
      <div class="mono-num" style="flex:0 1 320px;background:var(--bg-surface);border:1px solid var(--border-hairline);padding:0.75rem 0.95rem;border-radius:var(--radius-xs);font-size:0.76rem;">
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
      <div style="flex:1 1 340px;">
        <div class="mono-num" style="font-size:0.72rem;color:var(--accent-glow);font-weight:600;margin-bottom:0.25rem;">
          MOMENT ${m.num} / 05 — ${m.title}
        </div>
        <h3 class="display-md" style="margin-bottom:0.3rem;">${m.heading}</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.9rem;">${m.body}</p>
      </div>
      <div style="display:flex;gap:0.45rem;">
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

function initReviewsView() {
  const filtersRoot = document.getElementById('review-filters');
  const gridRoot = document.getElementById('reviews-grid');
  if (!filtersRoot || !gridRoot) return;

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'students', label: 'Students' },
    { id: 'professionals', label: 'Professionals' },
    { id: 'languages', label: 'Language Learners' },
  ];

  let activeCat = 'all';

  function render() {
    filtersRoot.innerHTML = categories
      .map(
        (c) => `
      <button type="button" class="filter-btn ${c.id === activeCat ? 'is-active' : ''}" data-cat="${c.id}" aria-pressed="${c.id === activeCat ? 'true' : 'false'}">
        ${c.label}
      </button>
    `
      )
      .join('');

    const items = activeCat === 'all' ? REVIEWS : REVIEWS.filter((r) => r.category === activeCat);
    gridRoot.classList.add('is-filtering');
    requestAnimationFrame(() => {
      gridRoot.innerHTML = items
        .map(
          (r) => `
        <article class="review-card">
          <div class="review-top">
            <span class="review-stars" aria-label="${r.rating} out of 5 stars">★★★★★ <strong class="mono-num">${r.rating}</strong></span>
            <span class="review-color-tag">
              <span class="review-color-dot" style="background-color: ${r.colorHex};" aria-hidden="true"></span>
              ${r.colorName}
            </span>
          </div>

          <div class="review-author">
            <strong>${r.name}</strong>
            <div class="review-badges">
              <span class="review-role-badge">${r.roleBadge}</span>
              <span class="review-detail">${r.detail}</span>
            </div>
          </div>

          <p class="review-quote">“${r.quote}”</p>

          <div class="review-stat-pill">
            <span class="review-verified-dot" aria-hidden="true"></span>
            <span class="mono-num">Dream-Dashboard Verified • ${r.dashboardStat}</span>
          </div>
        </article>
      `
        )
        .join('');
      gridRoot.classList.remove('is-filtering');
    });
  }

  filtersRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    render();
  });

  const compRoot = document.getElementById('comparison-section');
  if (compRoot) {
    compRoot.innerHTML = `
      <div class="comparison-header">
        <div class="section-kicker">HONEST PRODUCT COMPARISON</div>
        <h3 class="display-md">How Somnify Compares — Trade-Offs Included</h3>
        <p style="margin:0.35rem 0 0;color:var(--ink-secondary);max-width:66ch;">
          Transparent side-by-side breakdown across features, overnight comfort, everyday usage, and real-world limitations.
        </p>
      </div>

      <div class="comparison-matrix" role="table" aria-label="Comparison between Somnify Gen 1, Sleep Headphones, and Sleep Audio Apps">
        <div class="comparison-row comparison-head" role="row">
          <div class="comparison-cell comparison-topic" role="columnheader">Category</div>
          <div class="comparison-cell comparison-somnify-col" role="columnheader">SOMNIFY Gen 1</div>
          <div class="comparison-cell" role="columnheader">Sleep Headphones / Headbands</div>
          <div class="comparison-cell" role="columnheader">Traditional Sleep Audio Apps</div>
        </div>
        ${PRODUCT_COMPARISON.map(
          (row) => `
          <div class="comparison-row ${row.criterion === 'Honest Limitations' ? 'is-limitations' : ''}" role="row">
            <div class="comparison-cell comparison-topic" role="rowheader">${row.criterion}</div>
            <div class="comparison-cell comparison-somnify-col" data-col-label="SOMNIFY Gen 1" role="cell">${row.somnify}</div>
            <div class="comparison-cell" data-col-label="Sleep Headphones / Headbands" role="cell">${row.headbands}</div>
            <div class="comparison-cell" data-col-label="Traditional Sleep Audio Apps" role="cell">${row.apps}</div>
          </div>
        `
        ).join('')}
      </div>
    `;
  }

  render();
  return (cat) => {
    if (categories.some((c) => c.id === cat)) {
      activeCat = cat;
      render();
    }
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const showToast = createToastController();
  let soundLabController = null;
  const pullRopeController = initPullRope((theme) => {
    soundLabController?.refreshTheme();
    showToast(theme === 'black' ? 'Dark mode enabled' : 'Light mode enabled');
  });
  const heroController = initHeroScroll();
  let storeController = null;
  let assistantController = null;

  const setView = initViewRouter((view) => {
    heroController?.setActive(view === 'home');
    storeController?.setViewActive(view === 'shop');
    soundLabController?.setViewActive(view === 'demo');
    assistantController?.refreshContext();
  });

  initMagneticButtons();
  initSimulatedSleepDemo();
  initDreamDashboard();
  initSmartAlarmTimeline();
  initQuietMomentsStepper();
  const filterReviewsCategory = initReviewsView();
  storeController = initStore(showToast, setView);
  soundLabController = initSoundLab(showToast);
  const creditsController = initCreditsModal();
  assistantController = initAssistantWidget({
    getActiveView: () => document.querySelector('.app-view.is-active')?.dataset.view || 'home',
    setView,
    getStore: () => storeController,
    toggleTheme: () => {
      const next = pullRopeController?.getTheme() === 'black' ? 'white' : 'black';
      pullRopeController?.setTheme(next);
    },
    filterReviewsCategory,
    showToast,
  });

  // Sync active canvas/WebGL loops immediately for initial URL hash
  const activeView = document.querySelector('.app-view.is-active')?.dataset.view || 'home';
  heroController?.setActive(activeView === 'home');
  storeController?.setViewActive(activeView === 'shop');
  soundLabController?.setViewActive(activeView === 'demo');

  window.addEventListener('pagehide', () => {
    pullRopeController?.destroy();
    heroController?.destroy();
    storeController?.destroy();
    soundLabController?.destroy();
    creditsController?.destroy();
    assistantController?.destroy();
  });
});
