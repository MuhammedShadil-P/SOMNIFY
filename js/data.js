/* ==========================================================================
   SOMNIFY Storefront Data — Hardware SKUs, Telemetry, Steps & Reviews
   ========================================================================== */

export const BUNDLES = [
  {
    id: 'core',
    name: 'Somnify Core Gen 1',
    subtitle: 'Earbuds + Charging Pebble + Zero-Gravity Fit Kit + 3-Mo App',
    price: 249,
    compareAt: 299,
  },
  {
    id: 'pro',
    name: 'Somnify Pro Bundle',
    subtitle: 'Earbuds + UV Travel Dock + Lifetime Dream-Dashboard Pro',
    price: 299,
    compareAt: 369,
  },
  {
    id: 'duo',
    name: 'Scholar Duo Pack (2 Sets)',
    subtitle: 'Two Somnify Core Units + Shared Study Deck Sync + 12-Mo Pro',
    price: 449,
    compareAt: 598,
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
    color: '#76726A',
    receptive: false,
    badge: 'AUDIO MUTED',
    freq: '14–30 Hz Beta',
    db: '0 dB (Standby)',
    playbackState: 'Waiting for sleep onset',
    description:
      'Active waking brainwaves detected. Neuro-acoustic playback stays silent so you fall asleep naturally.',
    pattern: 'shallow',
  },
  {
    id: 'light',
    label: 'LIGHT',
    color: '#44423D',
    receptive: false,
    badge: 'MONITORING',
    freq: '8–12 Hz Alpha / Theta',
    db: '0 dB (Buffered)',
    playbackState: 'Pre-loading cue cadence',
    description:
      'Transitional N1/N2 stage. Embedded ear-canal EEG tracks spindle onset without playing audio yet.',
    pattern: 'medium',
  },
  {
    id: 'deep',
    label: 'DEEP',
    color: '#1D4ED8',
    receptive: true,
    badge: 'RECEPTIVE WINDOW I',
    freq: '0.5–4 Hz Delta',
    db: '24 dB Soft Fade-In',
    playbackState: 'Slow-wave consolidation active',
    description:
      'Slow-wave Delta sleep: gentle acoustic cues fade in during receptive peaks to reinforce core concepts.',
    pattern: 'deep',
  },
  {
    id: 'rem',
    label: 'REM',
    color: '#2563EB',
    receptive: true,
    badge: 'RECEPTIVE WINDOW II',
    freq: '4–8 Hz Theta',
    db: '22 dB Cadence Whisper',
    playbackState: 'Pattern & language synthesis',
    description:
      'REM sleep binds vocabulary cadence and associations. Playback recedes cleanly before micro-arousals.',
    pattern: 'rem',
  },
];

export const DASHBOARD_NIGHTS = {
  chem: {
    id: 'chem',
    label: 'Organic Chemistry',
    clock: 'NIGHT / 07:42',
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
    detail: 'Ear-canal EEG confirms sleep onset while earbuds stay silent.',
    recapLine: '"Onset baseline stable. Acoustic buffer primed."',
  },
  {
    id: 'deep',
    label: 'DEEP',
    time: '01:05',
    title: 'Slow-Wave Memory Consolidation',
    detail: 'Delta waves trigger soft 24 dB playback aligned to slow oscillation peaks.',
    recapLine: '"Core definitions reinforced across 38 minutes of N3 Delta."',
  },
  {
    id: 'rem',
    label: 'REM',
    time: '04:40',
    title: 'REM Synthesis & Pattern Binding',
    detail: 'During REM bursts, Somnify reinforces cadence and conceptual links.',
    recapLine: '"48 audio cues completed with 0 sleep-stage interruptions."',
  },
  {
    id: 'optimal',
    label: 'OPTIMAL WAKE',
    time: '07:42',
    title: 'Cycle-Boundary Gentle Awakening',
    detail: 'Somnify detects your light morning edge (07:30–07:50) and wakes you at 07:42.',
    recapLine: '"Good morning. 5 full cycles completed — zero grogginess."',
  },
  {
    id: 'recap',
    label: '5 MIN RECAP',
    time: '07:43',
    title: 'Sharp 5-Minute Morning Audio Brief',
    detail: 'A crisp 5-minute recap anchors overnight familiarity into conscious recall.',
    recapLine: '"Recap 01/05: SN1 vs. SN2 kinetics — polar protic solvents stabilize carbocations."',
  },
];

export const QUIET_MOMENTS = [
  {
    num: '01',
    title: 'SETUP',
    short: 'Choose notes or a lecture.',
    heading: 'Queue tonight’s study deck in 30 seconds.',
    body: 'Pick lecture notes, flashcards, or language tracks in the Dream-Dashboard app.',
  },
  {
    num: '02',
    title: 'SLEEP',
    short: 'Sensors map your cycles.',
    heading: 'Fall asleep in complete silence.',
    body: 'Gold-plated micro-EEG contacts track sleep stages continuously from inside the ear.',
  },
  {
    num: '03',
    title: 'AUDIO PLAY',
    short: 'Content enters gently.',
    heading: 'Precision playback inside receptive windows.',
    body: 'Audio fades in only during Deep & REM stability and drops to zero if you stir.',
  },
  {
    num: '04',
    title: 'SMART ALARM',
    short: 'Wake at the right edge.',
    heading: 'Rise at the natural end of a sleep cycle.',
    body: 'Gentle morning chime fires during light sleep so you wake clear-headed.',
  },
  {
    num: '05',
    title: 'REVIEW',
    short: 'See what landed.',
    heading: '5-minute recap + Dream-Dashboard scorecard.',
    body: 'Hear your 5-minute recap and review overnight depth vs. absorption curves.',
  },
];

export const REVIEWS = [
  {
    id: 'rev-1',
    category: 'students',
    badge: 'Medical Student • USMLE Prep',
    name: 'Maya Patel',
    rating: '5.0',
    quote:
      'Stopped sacrificing sleep before pharmacology blocks. Hearing mechanisms quietly during Deep sleep made morning recall effortless.',
    metric: '+31% practice block recall • 7h 45m avg sleep',
  },
  {
    id: 'rev-2',
    category: 'professionals',
    badge: 'Cloud Architect • AWS Certification',
    name: 'Daniel Cho',
    rating: '4.9',
    quote:
      'After 9-hour engineering days I had zero energy for late-night reading. Somnify let me reinforce IAM and failover patterns while sleeping.',
    metric: 'Passed SAP-C02 • Zero all-nighters',
  },
  {
    id: 'rev-3',
    category: 'languages',
    badge: 'Language Learner • Spanish C1',
    name: 'Elena Morales',
    rating: '5.0',
    quote:
      'As a side sleeper I expected ear soreness, but the silicone cushion disappears completely against my pillow. The 5-minute morning recap locks idioms in.',
    metric: '48 idioms/night • Side-sleeper verified',
  },
  {
    id: 'rev-4',
    category: 'students',
    badge: 'Law Student • Bar Review',
    name: 'Jordan Brooks',
    rating: '4.8',
    quote:
      'Dream-Dashboard shows the exact hour my REM cues played. Waking at the cycle edge instead of a harsh alarm changed my mornings.',
    metric: '0 sleep disruptions logged across 30 nights',
  },
];

export const HERO_CHAPTERS = [
  {
    id: '01',
    range: [0, 0.25],
    targetProgress: 0.06,
    left: {
      kicker: '01 / SOMNIFY GEN 1',
      title: 'YOUR NOCTURNAL CLASSROOM.',
      subtitle: 'Learn quietly while you sleep — without sacrificing deep recovery.',
    },
    right: {
      kicker: 'PEBBLE CHARGING DOCK',
      title: '36-Hour Cobalt Case',
      subtitle: 'Auto-pairs the instant the lid opens with a calm cobalt status halo.',
    },
  },
  {
    id: '02',
    range: [0.25, 0.52],
    targetProgress: 0.38,
    left: {
      kicker: '02 / EMBEDDED EEG',
      title: 'REAL-TIME SLEEP SENSING.',
      subtitle: '256 Hz in-ear gold contacts map Light, Deep, and REM stages live.',
    },
    right: {
      kicker: 'RECEPTIVE WINDOWS',
      title: 'Deep & REM Sync',
      subtitle: 'Audio fades in at 22–24 dB only during receptive memory windows.',
    },
  },
  {
    id: '03',
    range: [0.52, 0.78],
    targetProgress: 0.65,
    left: {
      kicker: '03 / ZERO-GRAVITY FIT',
      title: 'BUILT FOR SIDE SLEEPERS.',
      subtitle: 'Body-temperature liquid silicone flexes flush against your pillow.',
    },
    right: {
      kicker: 'ALL-NIGHT ACOUSTICS',
      title: '4.2 mm Flush Shell',
      subtitle: 'Featherweight 3.1 g pods engineered for zero ear-canal pressure.',
    },
  },
  {
    id: '04',
    range: [0.78, 1.01],
    targetProgress: 0.94,
    left: {
      kicker: '04 / WAKE READY',
      title: 'SMART ALARM + 5-MIN RECAP.',
      subtitle: 'Wakes you at a natural cycle boundary with a sharp morning brief.',
    },
    right: {
      kicker: 'DREAM-DASHBOARD',
      title: 'Overnight Recall Map',
      subtitle: 'Inspect sleep depth curves and every topic consolidated overnight.',
    },
  },
];
