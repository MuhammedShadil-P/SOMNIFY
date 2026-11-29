/* ==========================================================================
   SOMNIFY AI Assistant Service
   - Built-in instant bilingual concierge (English & Malayalam)
   - Interactive widgets: Color Matcher, Sleep Estimator, Promo/Bundle Helper
   - Pluggable optional remote endpoint (window.SOMNIFY_AI_ENDPOINT) with fallback
   ========================================================================== */

import { COLORS, BUNDLES, PROMO_CODES, SHIPPING_REGIONS } from './data.js?v=29';

export const VIBE_MATCHES = {
  calm: {
    colorId: 'cream-ivory',
    vibeEn: 'Minimal & Calm',
    vibeMl: 'ശാന്തവും ലളിതവും (Minimal & Calm)',
    reasonEn: 'Cream Ivory (#E5DEC9) pairs soft alabaster matte texture with a gentle warm-gold LED.',
    reasonMl: 'ക്രിം ഐവറി (#E5DEC9) ശാന്തമായ മാറ്റ് ഫിനിഷും മൃദുവായ ഗോൾഡ് LED ലൈറ്റും നൽകുന്നു.',
  },
  bold: {
    colorId: 'crimson-burgundy',
    vibeEn: 'Bold & Warm',
    vibeMl: 'ബോൾഡും ആകർഷകവും (Bold & Warm)',
    reasonEn: 'Crimson Burgundy (#67202C) blends satin wine metallic tones with a crisp coral-red seam.',
    reasonMl: 'ക്രിംസൺ ബർഗണ്ടി (#67202C) മികച്ച വൈൻ-റെഡ് ഫിനിഷും കോറൽ LED സ്ട്രിപ്പും നൽകുന്നു.',
  },
  studious: {
    colorId: 'midnight-blue',
    vibeEn: 'Studious & Classic',
    vibeMl: 'ക്ലാസിക്കും പഠനസൗഹൃദവും (Studious)',
    reasonEn: 'Midnight Blue (#1D324E) is the signature Somnify Gen 1 finish with deep cobalt LED cues.',
    reasonMl: 'മിഡ്നൈറ്റ് ബ്ലൂ (#1D324E) സോംനിഫൈയുടെ പ്രധാന കളറും കോബാൾട്ട് ബ്ലൂ LED-യും നൽകുന്നു.',
  },
  earthy: {
    colorId: 'forest-emerald',
    vibeEn: 'Natural & Grounded',
    vibeMl: 'പ്രകൃതിദത്ത ഫിനിഷ് (Grounded)',
    reasonEn: 'Forest Emerald (#174B3A) offers rich velvet satin green with cool mint-cyan accents.',
    reasonMl: 'ഫോറസ്റ്റ് എമറാൾഡ് (#174B3A) ശാന്തമായ പച്ച നിറവും മിന്റ്-സിയാൻ LED ഗ്ലോയും നൽകുന്നു.',
  },
};

export function getContextChips(view = 'home', lang = 'en') {
  if (lang === 'ml') {
    const mlMap = {
      home: [
        { label: '🎨 എനിക്ക് യോജിച്ച നിറം തിരഞ്ഞെടുക്കൂ', query: 'match color vibe' },
        { label: '🌙 ഉറക്കവും പഠനവും കണക്കാക്കൂ', query: 'estimate sleep schedule' },
        { label: '⚖️ മറ്റ് ഹെഡ്ഫോണുകളുമായി താരതമ്യം', query: 'honest comparison' },
        { label: '🏷️ ഡിസ്കൗണ്ട് കോഡുകൾ', query: 'promo codes' },
      ],
      shop: [
        { label: '📦 ഏത് ബണ്ടിൽ വാങ്ങണം?', query: 'compare bundles' },
        { label: '🎓 STUDENT20 (20% കിഴിവ്)', query: 'promo STUDENT20' },
        { label: '🚚 ഷിപ്പിംഗ് സമയം അറിയൂ', query: 'shipping estimate' },
        { label: '🎨 8 നിറങ്ങൾ കാണൂ', query: 'match color vibe' },
      ],
      'how-it-works': [
        { label: '🧠 Deep & REM പ്ലേബാക്ക് എങ്ങനെ?', query: 'how does EEG sleep playback work' },
        { label: '🌙 രാത്രി പഠന സമയം കണക്കാക്കൂ', query: 'estimate sleep schedule' },
        { label: '🩺 ഇത് മെഡിക്കൽ ഉപകരണമാണോ?', query: 'not medical device honest limits' },
      ],
      reviews: [
        { label: '👩‍🎓 വിദ്യാർത്ഥികളുടെ റിവ്യൂ', query: 'filter student reviews' },
        { label: '⚖️ സത്യസന്ധമായ പരിമിതികൾ', query: 'honest comparison' },
        { label: '🎨 മികച്ച നിറം നിർദ്ദേശിക്കൂ', query: 'match color vibe' },
      ],
    };
    return mlMap[view] || mlMap.home;
  }

  const enMap = {
    home: [
      { label: 'Match my colorway', query: 'match color vibe' },
      { label: 'Plan tonight’s sleep', query: 'estimate sleep schedule' },
      { label: 'Compare vs sleep apps', query: 'honest comparison' },
      { label: 'Promo codes & price', query: 'promo codes' },
    ],
    shop: [
      { label: 'Core vs Pro bundle?', query: 'compare bundles' },
      { label: 'Use STUDENT20 (20% off)', query: 'promo STUDENT20' },
      { label: 'Shipping & delivery', query: 'shipping estimate' },
      { label: 'Help pick a finish', query: 'match color vibe' },
    ],
    'how-it-works': [
      { label: 'How Deep & REM sync works', query: 'how does EEG sleep playback work' },
      { label: 'Estimate my sleep schedule', query: 'estimate sleep schedule' },
      { label: 'Honest limitations?', query: 'not medical device honest limits' },
    ],
    reviews: [
      { label: 'Show student reviews', query: 'filter student reviews' },
      { label: 'Compare vs headbands', query: 'honest comparison' },
      { label: 'Pick a colorway', query: 'match color vibe' },
    ],
  };

  return enMap[view] || enMap.home;
}

export function computeScheduleEstimate({ bedtime = '23:00', wakeTime = '07:00', topic = 'Exam Prep' }, lang = 'en') {
  const safeBed = /^\d{2}:\d{2}$/.test(String(bedtime || '')) ? bedtime : '23:00';
  const safeWake = /^\d{2}:\d{2}$/.test(String(wakeTime || '')) ? wakeTime : '07:00';
  const [bh, bm] = safeBed.split(':').map(Number);
  const [wh, wm] = safeWake.split(':').map(Number);
  let mins = (wh * 60 + wm) - (bh * 60 + bm);
  if (mins <= 0) mins += 24 * 60;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  const sleepCycles = Math.max(1, Math.round(mins / 90));
  const receptiveWindowMin = Math.round(Math.min(58, Math.max(22, mins * 0.1)));

  if (lang === 'ml') {
    return {
      totalLabel: `${hrs}h ${String(remMins).padStart(2, '0')}m ഉറക്കം (${sleepCycles} സൈക്കിളുകൾ)`,
      receptiveLabel: `~${receptiveWindowMin} മിനിറ്റ് ശാന്തമായ Deep/REM പ്ലേബാക്ക് (22–24 dB)`,
      recapLabel: `${safeWake}-ന് സ്മാർട്ട് അലാം + "${topic}" 5-മിനിറ്റ് മോർണിംഗ് റീക്യാപ്പ്.`,
      note: 'മാതൃകാ പ്ലാനിംഗ് കണക്ക് മാത്രം — യഥാർത്ഥ മെഡിക്കൽ/EEG അളവല്ല.',
    };
  }

  return {
    totalLabel: `${hrs}h ${String(remMins).padStart(2, '0')}m Sleep Window (${sleepCycles} cycles)`,
    receptiveLabel: `~${receptiveWindowMin} min receptive Deep/REM playback (22–24 dB)`,
    recapLabel: `Boundary chime at ${safeWake} + 5-min active "${topic}" morning recap.`,
    note: 'Illustrative planning estimate — not actual measured EEG or medical advice.',
  };
}

export async function generateAssistantReply({ query, lang = 'en', view = 'home', endpoint = '' }) {
  const clean = String(query || '').trim();
  const lower = clean.toLowerCase();

  // Optional pluggable AI endpoint hook (gracefully falls back below on error/offline)
  const remoteUrl = endpoint || (typeof window !== 'undefined' ? window.SOMNIFY_AI_ENDPOINT : '');
  if (remoteUrl) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(remoteUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean, lang, view }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (json?.text) return json;
      }
    } catch {
      // Fallback to zero-latency local Somnify assistant engine
    }
  }

  const isMl = lang === 'ml';

  // 1) Color & 360° Matcher
  if (/color|colour|vibe|finish|cream|midnight|bronze|silver|emerald|moss|terracotta|crimson|നിറ|കളർ/.test(lower)) {
    return {
      text: isMl
        ? 'നിങ്ങളുടെ സ്റ്റൈലിന് അനുയോജ്യമായ ഫിനിഷ് താഴെ തിരഞ്ഞെടുക്കൂ — ഒറ്റ ക്ലിക്കിൽ **360° വ്യൂവറിൽ** കാണാം:'
        : 'Pick your vibe below and I will match one of our **8 hardware finishes** and open it straight in the **360° 3D viewer**:',
      widget: 'color-matcher',
      actions: [
        { label: isMl ? 'Shop Now തുറക്കൂ' : 'Open Shop Now', type: 'nav', value: 'shop' },
      ],
      followUps: isMl
        ? [
            { label: '📦 ഏത് ബണ്ടിൽ നല്ലതാണ്?', query: 'compare bundles' },
            { label: '🏷️ STUDENT20 കിഴിവ്', query: 'promo STUDENT20' },
          ]
        : [
            { label: 'Compare Core vs Pro bundle', query: 'compare bundles' },
            { label: 'Apply SLEEP15 promo', query: 'promo SLEEP15' },
          ],
    };
  }

  // 2) Mini Sleep-Schedule & Recall Estimator
  if (/sleep|schedule|bed|wake|rem|deep|eeg|how|work|ഉറക്ക|പഠന|സമയം/.test(lower)) {
    return {
      text: isMl
        ? 'രാത്രി ഉറങ്ങുന്ന സമയവും ഉണരുന്ന സമയവും നൽകി **മാതൃകാ സ്ലീപ്പ്-സ്റ്റഡി പ്ലാൻ** പരിശോധിക്കൂ (മെഡിക്കൽ ഉപദേശമല്ല):'
        : 'Adjust your bedtime, wake time, and tonight’s study deck below for an **illustrative sleep-consolidation plan** (Audio fades in at 22–24 dB strictly inside stable Deep/REM stability):',
      widget: 'schedule-estimator',
      actions: [
        { label: isMl ? 'How It Works കാണൂ' : 'Open How It Works', type: 'nav', value: 'how-it-works' },
      ],
      followUps: isMl
        ? [
            { label: '⚖️ സത്യസന്ധമായ പരിമിതികൾ', query: 'honest comparison' },
            { label: '🎨 നിറം തിരഞ്ഞെടുക്കൂ', query: 'match color vibe' },
          ]
        : [
            { label: 'What are the honest limitations?', query: 'honest comparison' },
            { label: 'Side-sleeper comfort?', query: 'comfort ergonomic' },
          ],
    };
  }

  // 3) Promo Codes, Bundles & Shipping Helper
  if (/promo|code|discount|student20|sleep15|price|buy|cart|bundle|pro|core|duo|ship|delivery|കിഴിവ്|വില|ബണ്ടിൽ/.test(lower)) {
    const autoCode = /student/.test(lower) ? 'STUDENT20' : /sleep15/.test(lower) ? 'SLEEP15' : '';
    return {
      text: isMl
        ? 'ബണ്ടിൽ വിലകളും (`$249` Core, `$299` Pro, `$449` Duo) **SLEEP15 / STUDENT20** പ്രൊമോ കോഡുകളും താഴെ നേരിട്ട് ഉപയോഗിക്കാം:'
        : 'You can test bundles (**Core $249**, **Pro $299**, **Scholar Duo $449**), estimate shipping, and apply **SLEEP15 (15% off)** or **STUDENT20 (20% off)** directly here:',
      widget: 'promo-helper',
      widgetData: { prefillCode: autoCode },
      actions: [
        { label: isMl ? 'Cart Drawer തുറക്കൂ' : 'Open Cart Drawer', type: 'open-cart' },
        { label: isMl ? 'Shop Now തുറക്കൂ' : 'Open Shop Now', type: 'nav', value: 'shop' },
      ],
      followUps: isMl
        ? [
            { label: '🎨 നിറം തിരഞ്ഞെടുക്കൂ', query: 'match color vibe' },
            { label: '🌙 ഉറക്ക പ്ലാൻ', query: 'estimate sleep schedule' },
          ]
        : [
            { label: 'Match my colorway in 360°', query: 'match color vibe' },
            { label: 'Check Honest Comparison', query: 'honest comparison' },
          ],
    };
  }

  // 4) Honest Comparison & Limitations
  if (/compare|comparison|headband|app|limit|con|honest|medical|side|comfort|ear|താരതമ്യ|പരിമിത/.test(lower)) {
    return {
      text: isMl
        ? '**സത്യസന്ധമായ വിലയിരുത്തൽ:** സോംനിഫൈ നിങ്ങൾ ഇതിനകം പഠിച്ച വിഷയങ്ങൾ രാത്രിയിൽ ഉറപ്പിക്കാൻ സഹായിക്കുന്നു — പൂജ്യത്തിൽ നിന്ന് പുതിയ വിഷയങ്ങൾ പഠിപ്പിക്കില്ല. കൂടാതെ ദിവസേന ചാർജിംഗ് കെയ്സിൽ വയ്ക്കണം, സാധാരണ ആപ്പുകളേക്കാൾ വില കൂടുതലാണ് (`$249+`).'
        : '**Honest Trade-Offs:** Somnify reinforces notes and vocabulary you **already studied** — it cannot teach unfamiliar complex subjects from scratch while asleep. It also requires nightly case charging and costs more upfront (`$249+`) than software-only apps.',
      widget: 'comparison-card',
      actions: [
        { label: isMl ? 'വിദ്യാർത്ഥി റിവ്യൂകൾ' : 'Filter Student Reviews', type: 'filter-reviews', value: 'students' },
        { label: isMl ? 'തീം മാറ്റൂ (Dark/Light)' : 'Switch Dark/Light Theme', type: 'toggle-theme' },
      ],
      followUps: isMl
        ? [
            { label: '🏷️ STUDENT20 കിഴിവ്', query: 'promo STUDENT20' },
            { label: '🌙 ഉറക്ക പ്ലാൻ കാണൂ', query: 'estimate sleep schedule' },
          ]
        : [
            { label: 'Apply STUDENT20 (20% off)', query: 'promo STUDENT20' },
            { label: 'Estimate tonight’s sleep window', query: 'estimate sleep schedule' },
          ],
    };
  }

  // 5) Student reviews / theme shortcuts
  if (/review|student|രിവ്യൂ|വിദ്യാർത്ഥി/.test(lower)) {
    return {
      text: isMl
        ? '1,240+ ഉപയോക്താക്കളിൽ ശരാശരി **4.9 / 5.0 ★** റേറ്റിംഗും **91% മോർണിംഗ് റീകാളും** ലഭിച്ചിട്ടുണ്ട്. താഴെ വിദ്യാർത്ഥികളുടെ റിവ്യൂകൾ കാണാം.'
        : 'Verified sleepers average **4.9 / 5.0 ★** across 1,240+ users (**91% morning recall**, **7h 48m sleep**). Jump straight to Student reviews below.',
      actions: [
        { label: isMl ? 'വിദ്യാർത്ഥി റിവ്യൂ കാണൂ' : 'Filter Student Reviews', type: 'filter-reviews', value: 'students' },
        { label: isMl ? 'എല്ലാ റിവ്യൂകളും കാണൂ' : 'View All Reviews', type: 'nav', value: 'reviews' },
      ],
      followUps: isMl
        ? [
            { label: '⚖️ സത്യസന്ധമായ താരതമ്യം', query: 'honest comparison' },
            { label: '🎨 നിറം തിരഞ്ഞെടുക്കൂ', query: 'match color vibe' },
          ]
        : [
            { label: 'Compare vs headbands & apps', query: 'honest comparison' },
            { label: 'Pick a colorway', query: 'match color vibe' },
          ],
    };
  }

  // Default welcome / general concierge guidance
  return {
    text: isMl
      ? 'ഹലോ! ഞാൻ **SOMNIFY AI**. 360° നിറങ്ങൾ തിരഞ്ഞെടുക്കാനും, രാത്രി സ്ലീപ്പ്-സ്റ്റഡി സമയം പ്ലാൻ ചെയ്യാനും, **SLEEP15 / STUDENT20** കിഴിവുകൾ പരിശോധിക്കാനും ഞാൻ സഹായിക്കാം.'
      : 'Hi! I’m **SOMNIFY AI**. I can match you to one of our 8 finishes in the 360° viewer, estimate tonight’s sleep-study window, apply **SLEEP15 / STUDENT20** discounts, or give an honest comparison vs sleep apps.',
    actions: [
      { label: isMl ? 'Shop Now തുറക്കൂ' : 'Open Shop Now', type: 'nav', value: 'shop' },
      { label: isMl ? 'തീം മാറ്റൂ' : 'Switch Dark/Light Theme', type: 'toggle-theme' },
    ],
    followUps: getContextChips(view, lang).slice(0, 3),
  };
}

export { COLORS, BUNDLES, PROMO_CODES, SHIPPING_REGIONS };
