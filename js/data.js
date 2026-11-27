/* ==========================================================================
   SOMNIFY Storefront Data — Hardware SKUs, Telemetry & Interactive Decks
   ========================================================================== */

export const BUNDLES = [
  {
    id: 'core',
    name: 'Somnify Core Gen 1',
    subtitle: 'Earbuds + Charging Pebble + Zero-Gravity Fit Kit + 3-Mo App',
    price: 249,
    compareAt: 299,
    badge: 'Most Popular',
  },
  {
    id: 'pro',
    name: 'Somnify Pro Bundle',
    subtitle: 'Earbuds + UV Travel Dock + Lifetime Dream-Dashboard Pro',
    price: 299,
    compareAt: 369,
    badge: 'Best Value',
  },
  {
    id: 'duo',
    name: 'Scholar Duo Pack (2 Sets)',
    subtitle: 'Two Somnify Core Units + Shared Study Deck Sync + 12-Mo Pro',
    price: 449,
    compareAt: 598,
    badge: 'Save $149',
  },
];

export const FINISHES = [
  { id: 'obsidian-cobalt', label: 'Matte Obsidian + Cobalt LED' },
  { id: 'graphite-ice', label: 'Graphite Slate + Ice LED' },
];

export const TIP_SIZES = [
  { id: 'fit-kit', label: 'Full Side-Sleeper Kit (XS–L)' },
  { id: 'xs-s', label: 'Petite (XS / S)' },
  { id: 'm-l', label: 'Standard (M / L)' },
];

export const EEG_STAGES = [
  {
    id: 'awake',
    label: 'AWAKE',
    color: '#DC533B',
    receptive: false,
    badge: 'AUDIO MUTED',
    freq: '14–30 Hz Beta',
    db: '0 dB (Standby)',
    playbackState: 'Waiting for sleep onset',
    description:
      'Active waking brainwaves detected. Neuro-acoustic playback stays completely silent so you drift off naturally without distraction.',
    pattern: 'shallow',
  },
  {
    id: 'light',
    label: 'LIGHT',
    color: '#E2A42B',
    receptive: false,
    badge: 'MONITORING',
    freq: '8–12 Hz Alpha / Theta',
    db: '0 dB (Buffered)',
    playbackState: 'Pre-loading cue cadence',
    description:
      'Transitional N1/N2 stage. Embedded ear-canal EEG tracks spindle onset and prepares low-volume acoustic framing without disturbing sleep.',
    pattern: 'medium',
  },
  {
    id: 'deep',
    label: 'DEEP',
    color: '#50827D',
    receptive: true,
    badge: 'RECEPTIVE WINDOW I',
    freq: '0.5–4 Hz Delta',
    db: '24 dB Soft Fade-In',
    playbackState: 'Slow-wave consolidation active',
    description:
      'Slow-wave Delta sleep: the hippocampus replays daytime declarative facts to neocortical storage. Gentle cues fade in during upward phase peaks.',
    pattern: 'deep',
  },
  {
    id: 'rem',
    label: 'REM',
    color: '#1948B8',
    receptive: true,
    badge: 'RECEPTIVE WINDOW II',
    freq: '4–8 Hz Theta',
    db: '22 dB Cadence Whisper',
    playbackState: 'Pattern & language synthesis',
    description:
      'REM sleep binds novel vocabulary, rhythm, and cross-concept associations. Playback recedes cleanly before micro-arousals.',
    pattern: 'rem',
  },
];

export const DASHBOARD_NIGHTS = {
  chem: {
    id: 'chem',
    label: 'Organic Chemistry',
    clock: 'NIGHT / 07:42',
    syncStatus: 'APP ↔ EARBUDS • SYNCED 07:42',
    summary: '94% retention score across 4 receptive windows',
    points: [
      { hour: '23', depth: 20, absorption: 5, stage: 'Light N1', topic: 'Baseline Silence', note: 'Sleep onset detected at 23:14. Audio held at 0 dB.' },
      { hour: '01', depth: 65, absorption: 36, stage: 'Deep N3', topic: 'Stereochemistry & Chirality', note: 'Delta window #1: 38 min gentle acoustic reinforcement.' },
      { hour: '03', depth: 88, absorption: 78, stage: 'Deep + REM', topic: 'Nucleophilic Substitution (SN1/SN2)', note: 'Peak consolidation window. 84% concept recall predicted.' },
      { hour: '05', depth: 56, absorption: 62, stage: 'REM Cycle 3', topic: 'Carbonyl Reaction Pathways', note: 'Cross-pathway synthesis layered at 22 dB.' },
      { hour: '07', depth: 25, absorption: 20, stage: 'Optimal Wake', topic: '5-Min Morning Recap Ready', note: 'Woke at cycle boundary 07:42 with sharp focus.' },
    ],
  },
  spanish: {
    id: 'spanish',
    label: 'Spanish C1 Cadence',
    clock: 'NIGHT / 07:18',
    syncStatus: 'APP ↔ EARBUDS • SYNCED 07:18',
    summary: '48 subjunctive idioms reinforced in REM',
    points: [
      { hour: '23', depth: 18, absorption: 6, stage: 'Light N1', topic: 'Ambient Drift', note: 'Zero-gravity seal calibrated; passive monitoring.' },
      { hour: '01', depth: 58, absorption: 42, stage: 'Deep N3', topic: 'Connector Phrases & Prepositions', note: 'Slow-wave lexical anchoring active.' },
      { hour: '03', depth: 82, absorption: 74, stage: 'REM Cycle 2', topic: 'Subjunctive Mood Cadence', note: 'Native intonation cues delivered at 23 dB.' },
      { hour: '05', depth: 66, absorption: 71, stage: 'REM Cycle 4', topic: 'Conversational Idioms', note: 'High theta receptivity — 91% phrase familiarity.' },
      { hour: '07', depth: 22, absorption: 28, stage: 'Optimal Wake', topic: '5-Min Dialogue Recap', note: 'Cycle-end wake chime at 07:18.' },
    ],
  },
  aws: {
    id: 'aws',
    label: 'Cloud Architecture',
    clock: 'NIGHT / 06:55',
    syncStatus: 'APP ↔ EARBUDS • SYNCED 06:55',
    summary: '3 certification domains consolidated overnight',
    points: [
      { hour: '23', depth: 24, absorption: 8, stage: 'Light N1', topic: 'Sleep Onset', note: 'EEG baseline locked within 11 minutes.' },
      { hour: '01', depth: 70, absorption: 48, stage: 'Deep N3', topic: 'IAM & Zero-Trust Boundaries', note: 'Declarative policy pairs reinforced in Delta sleep.' },
      { hour: '03', depth: 90, absorption: 82, stage: 'Deep + REM', topic: 'Multi-Region Failover Patterns', note: 'Peak absorption window across 42-minute block.' },
      { hour: '05', depth: 52, absorption: 59, stage: 'REM Cycle 3', topic: 'Event-Driven Queues & SQS', note: 'Playback tapered smoothly prior to morning transition.' },
      { hour: '07', depth: 20, absorption: 24, stage: 'Optimal Wake', topic: '5-Min Exam Drill', note: '5-minute audio summary queued at 06:55.' },
    ],
  },
};

export const ALARM_PHASES = [
  {
    id: 'sleep',
    label: 'SLEEP',
    time: '23:10',
    title: 'Zero-Disturbance Sleep Onset',
    detail: 'Ear-canal EEG confirms Alpha-to-Theta transition. Silicone cradle settles flush against your pillow with zero audio output.',
    recapLine: '"Onset baseline stable. Acoustic buffer primed."',
  },
  {
    id: 'deep',
    label: 'DEEP',
    time: '01:05',
    title: 'Slow-Wave Memory Consolidation',
    detail: 'Delta waves (0.5–4 Hz) trigger ultra-soft 24 dB playback synced to slow oscillation peaks for durable fact retention.',
    recapLine: '"Core definitions reinforced across 38 minutes of N3 Delta."',
  },
  {
    id: 'rem',
    label: 'REM',
    time: '04:40',
    title: 'REM Synthesis & Pattern Binding',
    detail: 'During REM bursts, Somnify weaves cadence, language rhythm, and conceptual links, fading out immediately if micro-arousal occurs.',
    recapLine: '"48 audio cues completed with 0 sleep-stage interruptions."',
  },
  {
    id: 'optimal',
    label: 'OPTIMAL WAKE',
    time: '07:42',
    title: 'Cycle-Boundary Gentle Awakening',
    detail: 'Instead of jarring alarms mid-Deep sleep, Somnify detects your light transition window (07:30–07:50) and wakes you at 07:42.',
    recapLine: '"Good morning. You completed 5 full cycles — zero grogginess."',
  },
  {
    id: 'recap',
    label: '5 MIN RECAP',
    time: '07:43',
    title: 'Sharp 5-Minute Morning Audio Brief',
    detail: 'While nocturnal neural pathways are still warm, a crisp 5-minute morning recap locks overnight familiarity into conscious recall.',
    recapLine: '"Recap 01/05: Yesterday you studied SN1 vs. SN2 kinetics — remember polar protic solvents stabilize carbocations..."',
  },
];

export const QUIET_MOMENTS = [
  {
    num: '01',
    title: 'SETUP',
    short: 'Choose notes or a lecture.',
    heading: 'Queue tonight’s study deck in 30 seconds.',
    body: 'Import lecture audio, flashcard summaries, or language tracks into the Dream-Dashboard app. Somnify automatically shapes pacing and warm acoustic EQ for sleep.',
    telemetry: 'DECK SIZE: 42 MIN • EQ PROFILE: NOCTURNAL WARM (22–24 dB)',
  },
  {
    num: '02',
    title: 'SLEEP',
    short: 'Sensors map your cycles.',
    heading: 'Fall asleep in complete silence.',
    body: 'Gold-plated micro-EEG contacts inside the body-temperature silicone tips read your brainwave stages continuously without headbands or chest straps.',
    telemetry: 'EEG SAMPLING: 256 Hz • SIDE-SLEEPER PROFILE: FLUSH 4.2 MM',
  },
  {
    num: '03',
    title: 'AUDIO PLAY',
    short: 'Content enters gently.',
    heading: 'Precision playback inside receptive windows.',
    body: 'Only when Deep Delta or REM Theta stability is confirmed does audio fade in smoothly. Any stir or lighter stage immediately ramps volume back to zero.',
    telemetry: 'ACTIVE WINDOW: DEEP N3 / REM • LATENCY: 12 MS FADE-GUARD',
  },
  {
    num: '04',
    title: 'SMART ALARM',
    short: 'Wake at the right edge.',
    heading: 'Rise at the natural end of a sleep cycle.',
    body: 'Somnify tracks your final morning cycle and initiates a gradual acoustic chime during light sleep so you never wake up with sleep inertia.',
    telemetry: 'WAKE WINDOW: 07:30–07:50 • OPTIMAL TRIGGER: 07:42',
  },
  {
    num: '05',
    title: 'REVIEW',
    short: 'See what landed.',
    heading: '5-minute recap + Dream-Dashboard scorecard.',
    body: 'Listen to your concise 5-minute morning brief over coffee and inspect exactly which topics aligned with peak sleep depth overnight.',
    telemetry: 'MORNING RECAP: 05:00 • NIGHTLY ABSORPTION REPORT READY',
  },
];
