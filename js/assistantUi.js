/* ==========================================================================
   SOMNIFY AI Assistant UI — Floating Trigger, Bilingual Drawer & Mini Widgets
   - Closed by default; zero background rAF loops; transforms + opacity only
   - Supports EN / മലയാളം, SpeechRecognition input, SpeechSynthesis Read-Aloud
   ========================================================================== */

import {
  COLORS,
  BUNDLES,
  PROMO_CODES,
  SHIPPING_REGIONS,
  VIBE_MATCHES,
  getContextChips,
  computeScheduleEstimate,
  generateAssistantReply,
} from './assistantService.js?v=19';

const AI_STORAGE_KEY = 'somnify_ai_state_v1';

export function initAssistantWidget({
  getActiveView,
  setView,
  getStore,
  toggleTheme,
  filterReviewsCategory,
  showToast,
}) {
  const host = document.getElementById('ai-assistant-host');
  if (!host) return null;

  const saved = loadSavedState();

  let state = {
    isOpen: false,
    lang: saved.lang || 'en',
    ttsEnabled: Boolean(saved.ttsEnabled),
    activeVibe: 'calm',
    schedule: {
      bedtime: '23:00',
      wakeTime: '07:00',
      topic: 'Exam Prep',
    },
    messages: Array.isArray(saved.messages) && saved.messages.length ? saved.messages : [createWelcomeMessage(saved.lang || 'en')],
  };

  let recognition = null;
  let isListening = false;

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const hasTts = 'speechSynthesis' in window;

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(AI_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function persistState() {
    try {
      const trimmed = state.messages.slice(-24);
      localStorage.setItem(
        AI_STORAGE_KEY,
        JSON.stringify({
          lang: state.lang,
          ttsEnabled: state.ttsEnabled,
          messages: trimmed,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  function createWelcomeMessage(lang) {
    return {
      role: 'assistant',
      text:
        lang === 'ml'
          ? 'നമസ്കാരം! ഞാൻ **SOMNIFY AI**. 8 നിറങ്ങൾ, രാത്രി പഠന-ഉറക്ക സമയം, പ്രൊമോ കോഡുകൾ, സൈറ്റ് നാവിഗേഷൻ എന്നിവയിൽ സഹായിക്കാം.'
          : 'Welcome! I’m **SOMNIFY AI**. Ask me to match your colorway in 360°, estimate a sleep-study schedule, check `SLEEP15` / `STUDENT20` deals, or compare Somnify honestly.',
      actions: [
        { label: lang === 'ml' ? 'Shop Now കാണൂ' : 'Open Shop Now', type: 'nav', value: 'shop' },
        { label: lang === 'ml' ? 'How It Works' : 'Open How It Works', type: 'nav', value: 'how-it-works' },
      ],
      followUps: getContextChips(getActiveView?.() || 'home', lang).slice(0, 3),
    };
  }

  function formatInlineMarkdown(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code>$1</code>');
  }

  function speakText(text) {
    if (!hasTts || !state.ttsEnabled) return;
    try {
      window.speechSynthesis.cancel();
      const plain = String(text).replace(/\*\*|`/g, '');
      const utter = new SpeechSynthesisUtterance(plain);
      utter.lang = state.lang === 'ml' ? 'ml-IN' : 'en-US';
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore TTS failures
    }
  }

  host.innerHTML = `
    <button
      type="button"
      class="ai-fab"
      id="somnify-ai-fab"
      aria-label="Open SOMNIFY AI Assistant"
      aria-expanded="false"
    >
      <span class="ai-fab-dot" aria-hidden="true"></span>
      <span class="ai-fab-text">SOMNIFY AI</span>
    </button>

    <aside
      class="ai-drawer"
      id="somnify-ai-drawer"
      aria-label="SOMNIFY AI Assistant Drawer"
      aria-hidden="true"
    >
      <div class="ai-drawer-header">
        <div>
          <div class="ai-title-row">
            <span class="ai-online-dot" aria-hidden="true"></span>
            <strong id="ai-header-title">SOMNIFY AI</strong>
          </div>
          <span class="ai-status-sub mono-num" id="ai-header-status">Online • Nocturnal Study Concierge</span>
        </div>

        <div class="ai-header-actions">
          <button type="button" class="ai-icon-btn mono-num" id="ai-lang-btn" title="Switch EN / Malayalam">
            EN / മലയാളം
          </button>
          <button
            type="button"
            class="ai-icon-btn mono-num"
            id="ai-tts-btn"
            aria-pressed="false"
            title="Toggle Read Aloud"
            ${hasTts ? '' : 'disabled'}
          >
            🔊 Off
          </button>
          <button type="button" class="ai-icon-btn mono-num" id="ai-clear-btn" title="Clear Chat">
            Clear
          </button>
          <button type="button" class="ai-icon-btn" id="ai-close-btn" aria-label="Close assistant">
            ✕
          </button>
        </div>
      </div>

      <div class="ai-disclaimer mono-num" id="ai-disclaimer-banner">
        Simulated/Product Guidance — Not Medical Advice
      </div>

      <div class="ai-quick-chips" id="ai-context-chips" role="group" aria-label="Quick prompts"></div>

      <div class="ai-messages" id="ai-messages" role="log" aria-live="polite"></div>

      <form class="ai-input-bar" id="ai-input-form">
        <button
          type="button"
          class="ai-mic-btn"
          id="ai-mic-btn"
          title="${SpeechRec ? 'Voice input' : 'Voice input unsupported in this browser'}"
          ${SpeechRec ? '' : 'disabled'}
        >
          🎙
        </button>
        <input
          type="text"
          id="ai-text-input"
          placeholder="Ask about colors, sleep schedule, promos..."
          autocomplete="off"
        />
        <button type="submit" class="btn btn--yellow btn--sm" id="ai-send-btn">Send</button>
      </form>
    </aside>
  `;

  const fab = document.getElementById('somnify-ai-fab');
  const drawer = document.getElementById('somnify-ai-drawer');
  const statusEl = document.getElementById('ai-header-status');
  const disclaimerEl = document.getElementById('ai-disclaimer-banner');
  const langBtn = document.getElementById('ai-lang-btn');
  const ttsBtn = document.getElementById('ai-tts-btn');
  const clearBtn = document.getElementById('ai-clear-btn');
  const closeBtn = document.getElementById('ai-close-btn');
  const chipsRoot = document.getElementById('ai-context-chips');
  const messagesRoot = document.getElementById('ai-messages');
  const inputForm = document.getElementById('ai-input-form');
  const textInput = document.getElementById('ai-text-input');
  const micBtn = document.getElementById('ai-mic-btn');

  function renderWidgetHtml(msg) {
    if (msg.widget === 'color-matcher') {
      const rec = VIBE_MATCHES[state.activeVibe] || VIBE_MATCHES.calm;
      const color = COLORS.find((c) => c.id === rec.colorId) || COLORS[0];
      return `
        <div class="ai-widget-card">
          <div class="ai-widget-kicker mono-num">${state.lang === 'ml' ? 'വൈബ് തിരഞ്ഞെടുക്കൂ' : 'CHOOSE YOUR VIBE'}</div>
          <div class="ai-vibe-row">
            ${Object.entries(VIBE_MATCHES)
              .map(
                ([k, v]) => `
              <button type="button" class="ai-mini-chip ${k === state.activeVibe ? 'is-selected' : ''}" data-ai-vibe="${k}">
                ${state.lang === 'ml' ? v.vibeMl : v.vibeEn}
              </button>
            `
              )
              .join('')}
          </div>
          <div class="ai-match-result">
            <span class="review-color-dot" style="width:16px;height:16px;background:${color.hex};"></span>
            <div>
              <strong>${color.label} (${color.led})</strong>
              <p>${state.lang === 'ml' ? rec.reasonMl : rec.reasonEn}</p>
            </div>
          </div>
          <button type="button" class="btn btn--yellow btn--sm" style="width:100%;" data-ai-select3d="${color.id}">
            ${state.lang === 'ml' ? '360°-ൽ തുറക്കൂ' : `Select & Open ${color.label} in 360°`}
          </button>
        </div>
      `;
    }

    if (msg.widget === 'schedule-estimator') {
      const est = computeScheduleEstimate(state.schedule, state.lang);
      return `
        <div class="ai-widget-card">
          <div class="ai-widget-kicker mono-num">${state.lang === 'ml' ? 'സ്ലീപ്പ് & സ്റ്റഡി എസ്റ്റിമേറ്റർ' : 'MINI SLEEP & STUDY ESTIMATOR'}</div>
          <div class="ai-sched-grid">
            <label>
              <span>${state.lang === 'ml' ? 'ഉറങ്ങുന്ന സമയം' : 'Bedtime'}</span>
              <input type="time" value="${state.schedule.bedtime}" data-ai-sched="bedtime" />
            </label>
            <label>
              <span>${state.lang === 'ml' ? 'ഉണരുന്ന സമയം' : 'Wake'}</span>
              <input type="time" value="${state.schedule.wakeTime}" data-ai-sched="wakeTime" />
            </label>
            <label style="grid-column:1 / -1;">
              <span>${state.lang === 'ml' ? 'പഠന വിഷയം' : 'Topic'}</span>
              <select data-ai-sched="topic">
                ${['Exam Prep', 'Pharmacology', 'Spanish Vocab', 'Cloud Cert']
                  .map((t) => `<option value="${t}" ${state.schedule.topic === t ? 'selected' : ''}>${t}</option>`)
                  .join('')}
              </select>
            </label>
          </div>
          <div class="ai-sched-output mono-num">
            <div>${est.totalLabel}</div>
            <div>${est.receptiveLabel}</div>
            <div>${est.recapLabel}</div>
            <small>${est.note}</small>
          </div>
        </div>
      `;
    }

    if (msg.widget === 'promo-helper') {
      return `
        <div class="ai-widget-card">
          <div class="ai-widget-kicker mono-num">${state.lang === 'ml' ? 'പ്രൊമോ & ബണ്ടിൽ ഹെൽപ്പർ' : 'PROMO, BUNDLES & SHIPPING'}</div>
          <div class="ai-bundle-mini-list">
            ${BUNDLES.map(
              (b) => `<div class="ai-bundle-mini-row"><span>${b.name}</span><strong class="mono-num">$${b.price}</strong></div>`
            ).join('')}
          </div>
          <div class="ai-vibe-row" style="margin-top:0.45rem;">
            ${Object.values(PROMO_CODES)
              .map(
                (p) => `
              <button type="button" class="ai-mini-chip" data-ai-apply-promo="${p.code}">
                Apply ${p.code} (${Math.round(p.rate * 100)}% Off)
              </button>
            `
              )
              .join('')}
          </div>
          <div class="ai-ship-mini mono-num">
            ${SHIPPING_REGIONS.slice(0, 3)
              .map((r) => `<div>${r.label} → <strong>${r.window}</strong></div>`)
              .join('')}
          </div>
        </div>
      `;
    }

    if (msg.widget === 'comparison-card') {
      return `
        <div class="ai-widget-card ai-comp-mini">
          <div class="ai-comp-line"><strong>SOMNIFY Gen 1 ($249+):</strong> Deep/REM EEG-timed cues + 4.2 mm side-sleeper silicone. Requires nightly charging; reinforces studied notes (doesn’t teach zero-knowledge subjects).</div>
          <div class="ai-comp-line"><strong>Sleep Headbands (~$35–$120):</strong> Continuous audio without EEG stage sensing; soft wrap can feel warm.</div>
          <div class="ai-comp-line"><strong>Sleep Apps ($0–$15/mo):</strong> Cheapest software loops, no hardware comfort or Deep/REM gating.</div>
        </div>
      `;
    }

    return '';
  }

  function renderUI() {
    const isMl = state.lang === 'ml';

    if (statusEl) {
      statusEl.textContent = isMl
        ? 'ഓൺലൈൻ • നൈറ്റ് സ്റ്റഡി ഗൈഡ്'
        : 'Online • Nocturnal Study Concierge';
    }
    if (disclaimerEl) {
      disclaimerEl.textContent = isMl
        ? 'മാതൃകാ വിവരണം മാത്രം — മെഡിക്കൽ ഉപദേശമല്ല (Not Medical Advice)'
        : 'Simulated/Product Guidance — Not Medical Advice';
    }
    if (langBtn) {
      langBtn.textContent = isMl ? 'Switch: EN' : 'മലയാളം';
    }
    if (ttsBtn) {
      ttsBtn.textContent = state.ttsEnabled ? '🔊 On' : '🔊 Off';
      ttsBtn.setAttribute('aria-pressed', String(state.ttsEnabled));
      ttsBtn.classList.toggle('is-active', state.ttsEnabled);
    }
    if (textInput) {
      textInput.placeholder = isMl
        ? 'നിറങ്ങൾ, ഉറക്ക സമയം, പ്രൊമോ എന്നിവ ചോദിക്കൂ...'
        : 'Ask about colors, sleep schedule, promos...';
    }

    const activeView = getActiveView?.() || 'home';
    const chips = getContextChips(activeView, state.lang);
    if (chipsRoot) {
      chipsRoot.innerHTML = chips
        .map(
          (c) => `
        <button type="button" class="ai-quick-chip" data-ai-prompt="${c.query}">
          ${c.label}
        </button>
      `
        )
        .join('');
    }

    if (messagesRoot) {
      messagesRoot.innerHTML = state.messages
        .slice(-24)
        .map(
          (msg) => `
        <div class="ai-msg ${msg.role === 'user' ? 'is-user' : 'is-bot'}">
          <div class="ai-bubble">${formatInlineMarkdown(msg.text)}</div>
          ${msg.widget ? renderWidgetHtml(msg) : ''}
          ${
            Array.isArray(msg.actions) && msg.actions.length
              ? `<div class="ai-action-row">${msg.actions
                  .map(
                    (a) =>
                      `<button type="button" class="ai-action-chip" data-ai-action="${a.type}" data-ai-val="${a.value || ''}">${a.label}</button>`
                  )
                  .join('')}</div>`
              : ''
          }
          ${
            Array.isArray(msg.followUps) && msg.followUps.length
              ? `<div class="ai-followup-row">${msg.followUps
                  .map(
                    (f) => `<button type="button" class="ai-followup-chip" data-ai-prompt="${f.query}">${f.label}</button>`
                  )
                  .join('')}</div>`
              : ''
          }
        </div>
      `
        )
        .join('');

      messagesRoot.scrollTop = messagesRoot.scrollHeight;
    }
  }

  function setOpen(nextOpen) {
    state.isOpen = Boolean(nextOpen);
    drawer?.classList.toggle('is-open', state.isOpen);
    drawer?.setAttribute('aria-hidden', String(!state.isOpen));
    fab?.setAttribute('aria-expanded', String(state.isOpen));
    fab?.classList.toggle('is-hidden', state.isOpen);
    if (state.isOpen) {
      renderUI();
    }
  }

  async function handleUserQuery(query) {
    const clean = String(query || '').trim();
    if (!clean) return;

    state.messages.push({ role: 'user', text: clean });
    renderUI();

    const reply = await generateAssistantReply({
      query: clean,
      lang: state.lang,
      view: getActiveView?.() || 'home',
    });

    state.messages.push({
      role: 'assistant',
      text: reply.text,
      widget: reply.widget,
      actions: reply.actions,
      followUps: reply.followUps,
    });
    persistState();
    renderUI();
    speakText(reply.text);
  }

  fab?.addEventListener('click', () => setOpen(true));
  closeBtn?.addEventListener('click', () => setOpen(false));

  langBtn?.addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'ml' : 'en';
    persistState();
    renderUI();
  });

  ttsBtn?.addEventListener('click', () => {
    state.ttsEnabled = !state.ttsEnabled;
    if (!state.ttsEnabled && hasTts) window.speechSynthesis.cancel();
    persistState();
    renderUI();
  });

  clearBtn?.addEventListener('click', () => {
    state.messages = [createWelcomeMessage(state.lang)];
    if (hasTts) window.speechSynthesis.cancel();
    persistState();
    renderUI();
  });

  micBtn?.addEventListener('click', () => {
    if (!SpeechRec) return;
    if (isListening && recognition) {
      recognition.stop();
      return;
    }
    recognition = new SpeechRec();
    recognition.lang = state.lang === 'ml' ? 'ml-IN' : 'en-US';
    recognition.interimResults = false;
    isListening = true;
    micBtn.classList.add('is-listening');
    recognition.onresult = (evt) => {
      const transcript = evt.results?.[0]?.[0]?.transcript || '';
      if (textInput && transcript) {
        textInput.value = transcript;
        handleUserQuery(transcript);
        textInput.value = '';
      }
    };
    recognition.onend = () => {
      isListening = false;
      micBtn.classList.remove('is-listening');
    };
    recognition.onerror = () => {
      isListening = false;
      micBtn.classList.remove('is-listening');
    };
    recognition.start();
  });

  inputForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = textInput?.value || '';
    if (!val.trim()) return;
    textInput.value = '';
    handleUserQuery(val);
  });

  chipsRoot?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-ai-prompt]');
    if (!chip) return;
    handleUserQuery(chip.dataset.aiPrompt);
  });

  messagesRoot?.addEventListener('click', (e) => {
    const promptBtn = e.target.closest('[data-ai-prompt]');
    if (promptBtn) {
      handleUserQuery(promptBtn.dataset.aiPrompt);
      return;
    }

    const vibeBtn = e.target.closest('[data-ai-vibe]');
    if (vibeBtn) {
      state.activeVibe = vibeBtn.dataset.aiVibe;
      renderUI();
      return;
    }

    const select3dBtn = e.target.closest('[data-ai-select3d]');
    if (select3dBtn) {
      const colorId = select3dBtn.dataset.aiSelect3d;
      getStore?.()?.selectColor(colorId, { ensure3d: true });
      setView?.('shop');
      setOpen(false);
      showToast?.(`Selected ${colorId.replace('-', ' ')} in 360° viewer`);
      return;
    }

    const promoBtn = e.target.closest('[data-ai-apply-promo]');
    if (promoBtn) {
      const code = promoBtn.dataset.aiApplyPromo;
      getStore?.()?.applyPromoAndOpenCart(code);
      setView?.('shop');
      setOpen(false);
      return;
    }

    const actionBtn = e.target.closest('[data-ai-action]');
    if (actionBtn) {
      const type = actionBtn.dataset.aiAction;
      const val = actionBtn.dataset.aiVal;
      if (type === 'nav' && val) {
        setView?.(val);
        setOpen(false);
      } else if (type === 'open-cart') {
        setView?.('shop');
        getStore?.()?.openBag();
        setOpen(false);
      } else if (type === 'filter-reviews') {
        filterReviewsCategory?.(val || 'students');
        setView?.('reviews');
        setOpen(false);
      } else if (type === 'toggle-theme') {
        toggleTheme?.();
      }
    }
  });

  messagesRoot?.addEventListener('change', (e) => {
    const field = e.target.dataset?.aiSched;
    if (!field) return;
    state.schedule[field] = e.target.value;
    renderUI();
  });

  renderUI();

  return {
    refreshContext: () => {
      if (state.isOpen) renderUI();
    },
    open: () => setOpen(true),
    close: () => setOpen(false),
    destroy: () => {
      if (hasTts) window.speechSynthesis.cancel();
      recognition?.stop?.();
    },
  };
}
