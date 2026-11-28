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

export const COLORS = [
  {
    id: 'midnight-blue',
    label: 'Midnight Blue',
    hex: '#1B2A4A',
    led: 'Blue LED',
    ledHex: '#3B82F6',
    metalness: 0.42,
    roughness: 0.34,
    image: './assets/colors/midnight-blue.jpg',
  },
  {
    id: 'brushed-bronze',
    label: 'Brushed Bronze',
    hex: '#9C7A54',
    led: 'Amber LED',
    ledHex: '#F59E0B',
    metalness: 0.78,
    roughness: 0.28,
    image: './assets/colors/brushed-bronze.jpg',
  },
  {
    id: 'cream-ivory',
    label: 'Cream Ivory',
    hex: '#E5DEC9',
    led: 'Warm Gold LED',
    ledHex: '#FACC15',
    metalness: 0.14,
    roughness: 0.62,
    image: './assets/colors/cream-ivory.jpg',
  },
  {
    id: 'titanium-silver',
    label: 'Titanium Silver',
    hex: '#8E969E',
    led: 'Ice-Blue LED',
    ledHex: '#7DD3FC',
    metalness: 0.85,
    roughness: 0.24,
    image: './assets/colors/titanium-silver.jpg',
  },
  {
    id: 'forest-emerald',
    label: 'Forest Emerald',
    hex: '#1E4D3B',
    led: 'Mint-Cyan LED',
    ledHex: '#2DD4BF',
    metalness: 0.22,
    roughness: 0.56,
    image: './assets/colors/forest-emerald.jpg',
  },
  {
    id: 'olive-moss',
    label: 'Olive Moss',
    hex: '#4B5335',
    led: 'Lime LED',
    ledHex: '#A3E635',
    metalness: 0.2,
    roughness: 0.58,
    image: './assets/colors/olive-moss.jpg',
  },
  {
    id: 'terracotta-copper',
    label: 'Terracotta Copper',
    hex: '#7C3F2C',
    led: 'Orange LED',
    ledHex: '#FB923C',
    metalness: 0.65,
    roughness: 0.32,
    image: './assets/colors/terracotta-copper.jpg',
  },
  {
    id: 'crimson-burgundy',
    label: 'Crimson Burgundy',
    hex: '#6B232E',
    led: 'Coral-Red LED',
    ledHex: '#FB7185',
    metalness: 0.45,
    roughness: 0.36,
    image: './assets/colors/crimson-burgundy.jpg',
  },
];

export const PROMO_CODES = {
  SLEEP15: { code: 'SLEEP15', rate: 0.15, label: '15% Off Sleep Week Perks' },
  STUDENT20: { code: 'STUDENT20', rate: 0.2, label: '20% Off Scholar Verification' },
};

export const SHIPPING_REGIONS = [
  {
    id: 'in',
    label: 'India — Free Express',
    courier: 'Bluedart Express Priority',
    cost: 0,
    window: 'May 12 – May 15',
  },
  {
    id: 'us-std',
    label: 'United States — Free Standard',
    courier: 'Tracked Ground Dispatch',
    cost: 0,
    window: 'May 16 – May 20',
  },
  {
    id: 'us-exp',
    label: 'United States — Express ($15)',
    courier: 'DHL Priority Air',
    cost: 15,
    window: 'May 12 – May 14',
  },
  {
    id: 'uk-eu-std',
    label: 'UK & Europe — Free Standard',
    courier: 'Tracked EU Priority',
    cost: 0,
    window: 'May 15 – May 19',
  },
  {
    id: 'uk-eu-exp',
    label: 'UK & Europe — Express ($15)',
    courier: 'DHL Europe Express',
    cost: 15,
    window: 'May 12 – May 14',
  },
  {
    id: 'row',
    label: 'Rest of World — Standard ($18)',
    courier: 'Global Air Tracked',
    cost: 18,
    window: 'May 18 – May 25',
  },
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
    roleBadge: 'High-Stakes Student',
    detail: 'Medical School • USMLE Step 1',
    name: 'Maya Patel',
    rating: '5.0',
    colorName: 'Midnight Blue',
    colorHex: '#1B2A4A',
    quote:
      'Stopped sacrificing sleep before pharmacology blocks. Hearing mechanism cues softly during Deep sleep kept me rested with zero all-nighters, and morning recall felt effortless.',
    dashboardStat: '7h 42m Sleep • 94% Absorption',
  },
  {
    id: 'rev-2',
    category: 'professionals',
    roleBadge: 'Upskilling Professional',
    detail: 'Cloud Architect • AWS SAP-C02',
    name: 'Daniel Cho',
    rating: '4.9',
    colorName: 'Titanium Silver',
    colorHex: '#8E969E',
    quote:
      'After nine-hour engineering days I had nothing left for late-night flashcards. Somnify reinforced IAM and multi-region failover notes quietly overnight with zero pillow pressure.',
    dashboardStat: '7h 50m Sleep • 91% Recall',
  },
  {
    id: 'rev-3',
    category: 'languages',
    roleBadge: 'Language Learner',
    detail: 'Spanish C1 • Madrid Relocation',
    name: 'Elena Morales',
    rating: '5.0',
    colorName: 'Cream Ivory',
    colorHex: '#E5DEC9',
    quote:
      'As a strict side sleeper, I barely feel the flush silicone shell against my pillow. The gentle REM cadence playback plus the 5-minute morning recap locked subjunctive idioms in.',
    dashboardStat: '8h 05m Sleep • 89% Recall',
  },
  {
    id: 'rev-4',
    category: 'students',
    roleBadge: 'High-Stakes Student',
    detail: 'Aerospace Engineering • Finals',
    name: 'Liam O’Connor',
    rating: '4.9',
    colorName: 'Forest Emerald',
    colorHex: '#1E4D3B',
    quote:
      'Fluid dynamics formulas used to mean 3 AM cramming and brain fog. Somnify let me sleep a full eight hours while reinforcing derivation steps cleanly inside Deep N3 windows.',
    dashboardStat: '7h 58m Sleep • 92% Absorption',
  },
  {
    id: 'rev-5',
    category: 'professionals',
    roleBadge: 'Upskilling Professional',
    detail: 'Portfolio Analyst • CFA Level II',
    name: 'Priya Nair',
    rating: '5.0',
    colorName: 'Brushed Bronze',
    colorHex: '#9C7A54',
    quote:
      'Studying derivatives after market hours was burning me out. Waking at a natural cycle edge with a sharp 5-minute morning brief replaced my pre-work panic completely.',
    dashboardStat: '7h 36m Sleep • 93% Recall',
  },
  {
    id: 'rev-6',
    category: 'languages',
    roleBadge: 'Language Learner',
    detail: 'Japanese N2 • Tokyo Assignment',
    name: 'Kenji Takahashi',
    rating: '4.9',
    colorName: 'Olive Moss',
    colorHex: '#4B5335',
    quote:
      'Hearing pitch-accent pairs at 22 dB during REM improved my listening rhythm within two weeks. I wake up genuinely refreshed instead of staring at late-night phone screens.',
    dashboardStat: '7h 48m Sleep • 90% Absorption',
  },
  {
    id: 'rev-7',
    category: 'students',
    roleBadge: 'High-Stakes Student',
    detail: 'Law School • Bar Exam Prep',
    name: 'Jordan Brooks',
    rating: '4.8',
    colorName: 'Crimson Burgundy',
    colorHex: '#6B232E',
    quote:
      'Dream-Dashboard shows the exact Deep and REM windows where constitutional rules played. Zero all-nighters during bar prep and zero grogginess when the smart alarm wakes me.',
    dashboardStat: '7h 44m Sleep • 88% Recall',
  },
  {
    id: 'rev-8',
    category: 'professionals',
    roleBadge: 'Upskilling Professional',
    detail: 'Security Lead • CISSP Prep',
    name: 'Marcus Vance',
    rating: '4.9',
    colorName: 'Terracotta Copper',
    colorHex: '#7C3F2C',
    quote:
      'Eight dense security domains felt impossible alongside a full-time team. The body-temperature silicone tips stay comfortable all night and morning domain recall jumped fast.',
    dashboardStat: '7h 52m Sleep • 91% Absorption',
  },
  {
    id: 'rev-9',
    category: 'languages',
    roleBadge: 'Language Learner',
    detail: 'French B2 • Conversational Fluency',
    name: 'Chloe Laurent',
    rating: '5.0',
    colorName: 'Midnight Blue',
    colorHex: '#1B2A4A',
    quote:
      'I queue twenty minutes of liaison and listening drills before bed and drift off in silence. Knowing the audio pauses if I stir gives total peace of mind.',
    dashboardStat: '8h 02m Sleep • 95% Recall',
  },
];

export const SLEEP_SCENARIOS = {
  exam: {
    id: 'exam',
    label: 'Exam Prep Night',
    subtitle: 'USMLE Pharmacology + Organic Synthesis Audio Deck',
    totalSleep: '07h 42m Total',
    receptiveMinutes: '48m Receptive Playback',
    ambientDb: '31 dB Quiet',
    playbackDb: '24 dB Whisper',
    activeTrack: 'Beta-Blocker Pathways & Receptor Subtypes (84% Retention)',
    absorptionGain: '+28% Morning Recall',
    morningSummary:
      '5 full sleep cycles completed cleanly. 48 minutes of low-volume mnemonic cues delivered exclusively inside N3 Deep & REM windows with zero micro-arousals.',
    hypnogram: [
      { time: '23:00', stage: 'AWAKE', level: 3, playback: false, absorption: 0, audio: '0 dB Muted', note: 'In-ear EEG confirms baseline wakefulness; acoustic buffer waiting silently.' },
      { time: '00:00', stage: 'LIGHT', level: 1, playback: false, absorption: 6, audio: '0 dB Muted', note: 'N1/N2 transition stabilizes — Somnify stays silent to protect sleep onset.' },
      { time: '01:00', stage: 'DEEP', level: 0, playback: true, absorption: 34, audio: '23 dB Active', note: 'Slow-wave N3 lock detected: receptor binding cues phase-synced to delta peaks.' },
      { time: '02:00', stage: 'DEEP', level: 0, playback: true, absorption: 58, audio: '24 dB Active', note: 'Continuous Deep stability — metabolic clearance flashcards delivered smoothly.' },
      { time: '03:00', stage: 'REM', level: 2, playback: true, absorption: 74, audio: '22 dB Active', note: 'First prolonged REM window links reaction mechanisms with clinical vignettes.' },
      { time: '04:00', stage: 'LIGHT', level: 1, playback: false, absorption: 76, audio: '0 dB Muted', note: 'Natural posture shift detected — playback pauses within 180 ms.' },
      { time: '05:00', stage: 'DEEP', level: 0, playback: true, absorption: 88, audio: '23 dB Active', note: 'Second deep reinforcement pass cements high-yield drug side-effect pairs.' },
      { time: '06:00', stage: 'REM', level: 2, playback: true, absorption: 94, audio: '22 dB Active', note: 'Late-night REM consolidation closes overnight study queue cleanly.' },
      { time: '07:00', stage: 'AWAKE', level: 3, playback: false, absorption: 94, audio: '5-Min Recap', note: 'Gentle boundary chime fires during light edge, followed by sharp 5-min recap.' },
    ],
  },
  language: {
    id: 'language',
    label: 'Language Vocabulary Night',
    subtitle: 'Spanish C1 Phrasal Listening & Cadence Shadowing',
    totalSleep: '07h 56m Total',
    receptiveMinutes: '52m Receptive Playback',
    ambientDb: '29 dB Quiet',
    playbackDb: '23 dB Whisper',
    activeTrack: 'Subjunctive Idioms & Native Pitch Cadence (91% Familiarity)',
    absorptionGain: '+31% Listening Recognition',
    morningSummary:
      'Consistent acoustic cadence cues aligned to REM & Deep epochs boosted morning spoken comprehension without disturbing total sleep architecture.',
    hypnogram: [
      { time: '23:00', stage: 'AWAKE', level: 3, playback: false, absorption: 0, audio: '0 dB Muted', note: 'Quiet wind-down while 120 tagged vocabulary pairs stage locally on earbuds.' },
      { time: '00:00', stage: 'LIGHT', level: 1, playback: false, absorption: 4, audio: '0 dB Muted', note: 'Light sleep stabilization; zero audio emission during N1-N2 descent.' },
      { time: '01:00', stage: 'DEEP', level: 0, playback: true, absorption: 29, audio: '22 dB Active', note: 'Syllable-timed acoustic spacing replays core verb conjugations softly.' },
      { time: '02:00', stage: 'REM', level: 2, playback: true, absorption: 54, audio: '24 dB Active', note: 'REM auditory cortex activation enhances native pronunciation cadence binding.' },
      { time: '03:00', stage: 'LIGHT', level: 1, playback: false, absorption: 56, audio: '0 dB Muted', note: 'Brief transition into N2; adaptive gain ramps smoothly down to silence.' },
      { time: '04:00', stage: 'DEEP', level: 0, playback: true, absorption: 77, audio: '23 dB Active', note: 'Deep consolidation pairs spoken Spanish idioms with English gloss cues.' },
      { time: '05:00', stage: 'REM', level: 2, playback: true, absorption: 90, audio: '23 dB Active', note: 'Extended morning REM block replays contextual dialogue snippets cleanly.' },
      { time: '06:00', stage: 'REM', level: 2, playback: true, absorption: 95, audio: '21 dB Active', note: 'Final light REM pass primes active recall ahead of morning Smart Alarm.' },
      { time: '07:00', stage: 'AWAKE', level: 3, playback: false, absorption: 95, audio: '5-Min Recap', note: '5-minute morning active quiz confirms 95% phrase recognition.' },
    ],
  },
  recovery: {
    id: 'recovery',
    label: 'Deep Recovery Night',
    subtitle: 'Light 22-Minute Reinforcement • Recovery First Priority',
    totalSleep: '08h 18m Total',
    receptiveMinutes: '24m Receptive Playback',
    ambientDb: '28 dB Quiet',
    playbackDb: '21 dB Whisper',
    activeTrack: 'Executive Summary Deck + Pink-Noise Breath Pacing',
    absorptionGain: '100% Recovery Guard',
    morningSummary:
      'Recovery-First safeguard limited audio to two 12-minute windows after fatigue telemetry detected elevated strain, preserving 8h 18m restorative rest.',
    hypnogram: [
      { time: '23:00', stage: 'AWAKE', level: 3, playback: false, absorption: 0, audio: '0 dB Muted', note: 'Recovery-First profile caps nightly study output when sleep debt is detected.' },
      { time: '00:00', stage: 'LIGHT', level: 1, playback: false, absorption: 0, audio: '0 dB Muted', note: 'Silence preserved throughout initial sleep onset.' },
      { time: '01:00', stage: 'DEEP', level: 0, playback: false, absorption: 8, audio: '0 dB Muted', note: 'First slow-wave block kept un-cued to maximize physical restoration.' },
      { time: '02:00', stage: 'DEEP', level: 0, playback: true, absorption: 36, audio: '21 dB Active', note: 'Single 12-minute low-SPL pass reinforces 15 headline flashcards.' },
      { time: '03:00', stage: 'LIGHT', level: 1, playback: false, absorption: 38, audio: '0 dB Muted', note: 'Micro-EEG holds audio off during shallow sleep transition.' },
      { time: '04:00', stage: 'REM', level: 2, playback: true, absorption: 68, audio: '21 dB Active', note: 'Brief second receptive pass completes lightweight overnight cue list.' },
      { time: '05:00', stage: 'DEEP', level: 0, playback: false, absorption: 70, audio: '0 dB Muted', note: 'Full acoustic mute for uninterrupted restorative morning rest.' },
      { time: '06:00', stage: 'LIGHT', level: 1, playback: false, absorption: 70, audio: '0 dB Muted', note: 'Gradual heart-rate and EEG lightening tracked toward Smart Alarm.' },
      { time: '07:00', stage: 'AWAKE', level: 3, playback: false, absorption: 70, audio: '5-Min Recap', note: 'Rested wake-up score 97% with optional 5-minute morning refresher.' },
    ],
  },
};

export const PRODUCT_COMPARISON = [
  {
    criterion: 'Features',
    somnify: 'In-ear gold EEG contacts trigger 22–24 dB playback strictly in stable Deep & REM windows, paired with cycle-boundary Smart Alarm and a 5-min morning recap.',
    headbands: 'Flat Bluetooth speakers inside a fabric band stream continuous audio or white noise all night with zero sleep-stage detection.',
    apps: 'Phone microphone/motion timer plays continuous loops from a bedside speaker or standard buds without knowing if you are awake or in N3 Deep sleep.',
  },
  {
    criterion: 'Comfort',
    somnify: '4.2 mm flush liquid-silicone chassis sits inside the outer ear bowl (concha) so side sleepers feel zero hard shell pressure against a pillow.',
    headbands: 'No inner-ear pressure, though fabric wraps often shift while tossing, press seams onto the temple, and trap warmth overnight.',
    apps: 'Bedside speaker has zero ear contact (disturbs partners), while normal TWS stems jut 12–16 mm outward and ache for side sleepers.',
  },
  {
    criterion: 'Usage',
    somnify: 'Queue studied lecture cards or vocab in Dream-Dashboard before bed; earbuds run autonomously offline overnight and sync recall maps by morning.',
    headbands: 'Requires phone Bluetooth playback running continuously all night and manual playlist stop timers.',
    apps: 'Plays straight audio files continuously; helpful for falling asleep, less effective for targeted pre-studied recall cues.',
  },
  {
    criterion: 'Honest Limitations',
    somnify: 'Reinforces material you already studied — cannot teach complex math or new subjects from zero; requires nightly pebble-case charging; higher upfront hardware price ($249+).',
    headbands: 'Cannot detect Deep/REM stages, leaks audio at higher volume, and warm fabric requires frequent washing (~$35–$120).',
    apps: 'Least expensive ($0–$15/mo), but continuous playback during light sleep can fragment sleep quality and shares room noise.',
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
