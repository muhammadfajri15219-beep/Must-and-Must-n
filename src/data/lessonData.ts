export type PPPStage = 'presentation' | 'practice' | 'production';

export type ActivityId =
  | 'warmer'
  | 'chant'
  | 'grammar'
  | 'reading'
  | 'trashketball'
  | 'buzzer'
  | 'gapfill'
  | 'signdetective'
  | 'wordsearch'
  | 'poster'
  | 'ccq'
  | 'masterygame';

export interface ClassRuleItem {
  id: 'speak-english' | 'raise-hand' | 'stay-calm';
  number: number;
  title: string;
  mustRule: string;
  mustntRule: string;
  tip: string;
  audioText: string;
}

export const CLASSROOM_RULES: ClassRuleItem[] = [
  {
    id: 'speak-english',
    number: 1,
    title: 'Speak Full English',
    mustRule: 'We must speak English all the time in class.',
    mustntRule: "We mustn't use other languages during English activities.",
    tip: 'Every sentence in English builds your fluency and confidence!',
    audioText:
      "Rule one: Speak full English. We must speak English all the time in class, and we mustn't use other languages during English activities.",
  },
  {
    id: 'raise-hand',
    number: 2,
    title: 'Raise Your Hand',
    mustRule: 'You must raise your hand when you want to answer a question.',
    mustntRule: "We mustn't shout out answers without raising our hand.",
    tip: 'Wait calmly for the teacher to call on your squad before speaking.',
    audioText:
      "Rule two: Raise your hand. You must raise your hand when you want to answer a question, and we mustn't shout out answers.",
  },
  {
    id: 'stay-calm',
    number: 3,
    title: 'Keep Calm & Quiet',
    mustRule: 'We must stay calm and quiet while inside the classroom.',
    mustntRule: "We mustn't run, shout, or disturb our classmates.",
    tip: 'A calm classroom helps every student listen clearly and stay focused.',
    audioText:
      "Rule three: Stay calm and quiet. We must stay calm and quiet while inside the classroom, and we mustn't disturb our classmates.",
  },
];

export interface ActivityMeta {
  id: ActivityId;
  stage: PPPStage;
  title: string;
  bookRef: string;
  durationMins: number;
  maxXp: number;
}

export const LESSON_ACTIVITIES: ActivityMeta[] = [
  { id: 'warmer', stage: 'presentation', title: '1. Road Sign Warmer', bookRef: 'Page 12 · Activity 1', durationMins: 5, maxXp: 60 },
  { id: 'chant', stage: 'presentation', title: '2. Traffic Chant & Rules', bookRef: 'Page 12 · Activities 2–3', durationMins: 10, maxXp: 140 },
  { id: 'grammar', stage: 'presentation', title: '3. Grammar Genius: Must / Mustn\'t', bookRef: 'Page 12–13 · Grammar', durationMins: 8, maxXp: 100 },
  { id: 'reading', stage: 'presentation', title: '4. Grandma\'s Trip Rules', bookRef: 'Page 12 · Activity 4', durationMins: 10, maxXp: 100 },
  { id: 'trashketball', stage: 'practice', title: '5. Trashketball: True or False', bookRef: 'Page 13 · Activity 5', durationMins: 8, maxXp: 300 },
  { id: 'buzzer', stage: 'practice', title: '6. Buzzer Flashcard Duel', bookRef: 'Page 13 · Activity 6', durationMins: 8, maxXp: 250 },
  { id: 'gapfill', stage: 'practice', title: '7. Must / Mustn\'t Gap Sprint', bookRef: 'Page 13 · Activity 7', durationMins: 5, maxXp: 150 },
  { id: 'signdetective', stage: 'production', title: '8. Sign Detective Pair Builder', bookRef: 'Page 13 · Activity 8', durationMins: 8, maxXp: 150 },
  { id: 'wordsearch', stage: 'production', title: '9. Traffic Word Search', bookRef: 'Lesson Plan · Word Search', durationMins: 6, maxXp: 175 },
  { id: 'poster', stage: 'production', title: '10. Safety Poster Creator', bookRef: 'Page 13 · Activity 9', durationMins: 12, maxXp: 200 },
  { id: 'ccq', stage: 'production', title: '11. Consolidation CCQ Quiz', bookRef: 'Lesson Plan · Review', durationMins: 10, maxXp: 120 },
  { id: 'masterygame', stage: 'production', title: '12. Road Dash Mastery Game', bookRef: 'Mastery Check · Arcade', durationMins: 5, maxXp: 300 },
];

export const CHANT_STANZAS = [
  {
    id: 1,
    startSec: 2,
    endSec: 23,
    lines: [
      "Listen close, kids, gather 'round,",
      "Let's talk about signs we've found,",
      "In the streets, they guide the way,",
      "Helping us safely, day by day!",
    ],
  },
  {
    id: 2,
    startSec: 23,
    endSec: 47,
    lines: [
      "We must stop at red, it's what we know,",
      "Green means go, it's time to go,",
      "Yellow warns, slow down, take care,",
      "Follow signs, they're everywhere!",
    ],
  },
  {
    id: 3,
    startSec: 47,
    endSec: 71,
    lines: [
      "We must wear helmets on our bikes,",
      "Safety first, it's what we like,",
      "No texting while we drive along,",
      "Focus on the road, stay strong!",
    ],
  },
  {
    id: 4,
    startSec: 71,
    endSec: 96,
    lines: [
      "We mustn't speed, that's really bad,",
      "Follow rules, don't make us sad,",
      "We must obey, keep everyone safe,",
      "Let's make our roads a safer sight!",
    ],
  },
];

export interface ChantCheckItem {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const CHANT_CHECKS: ChantCheckItem[] = [
  {
    id: 'chant-1',
    prompt: 'What must we do when the traffic light is red?',
    options: ['We must stop at red.', "We mustn't stop at red.", 'We must speed up.'],
    correctAnswer: 'We must stop at red.',
    explanation: 'The chant says: "We must stop at red, it\'s what we know."',
  },
  {
    id: 'chant-2',
    prompt: 'What must we wear on our bikes?',
    options: ['Sunglasses', 'Helmets', 'Headphones'],
    correctAnswer: 'Helmets',
    explanation: 'The chant says: "We must wear helmets on our bikes."',
  },
  {
    id: 'chant-3',
    prompt: 'What must we NOT do while driving?',
    options: ["We mustn't text or speed.", "We mustn't look at signs.", "We mustn't stop at red."],
    correctAnswer: "We mustn't text or speed.",
    explanation: 'Lesson plan review key: "We mustn\'t text, speed."',
  },
  {
    id: 'chant-4',
    prompt: 'What was the main topic of the chant?',
    options: [
      'Things we must and mustn\'t do on the road',
      'How to repair a bicycle tire',
      'Planning a holiday by train',
    ],
    correctAnswer: 'Things we must and mustn\'t do on the road',
    explanation: 'Lesson plan review key: "The audio is about the things we must and we must not do on the road."',
  },
];

export const GRANDMA_STORY = {
  title: 'How to be a good kid on a trip',
  paragraphs: [
    'After the incident, their grandma became more aware of her grandchildren. So, grandma told them some rules they needed to obey if they were on a trip.',
    'First, they must be careful and expect the unexpected. Also, they must stay together, whatever happens.',
    'Second, they must be aware of their surroundings by looking for familiar landmarks, like tall trees or colourful signs.',
    "Third, they mustn't talk to strangers and always be careful with strangers.",
    "The last one is that they must trust their instincts, if something doesn't feel right, they need to leave or reach out for help.",
  ],
  reviewQuestions: [
    {
      id: 'read-a',
      question: 'Why did grandma give the children some rules?',
      options: [
        'Because she wanted them to be safe on a trip after an incident',
        'Because they were bored at home',
        'Because they wanted to buy bus tickets',
      ],
      correctAnswer: 'Because she wanted them to be safe on a trip after an incident',
    },
    {
      id: 'read-b',
      question: 'How can the children be aware of their surroundings according to grandma?',
      options: [
        'By looking at their phones',
        'By looking for familiar landmarks, like tall trees or colourful signs',
        'By asking strangers for directions',
      ],
      correctAnswer: 'By looking for familiar landmarks, like tall trees or colourful signs',
    },
  ],
};

export interface TrashketballQuestion {
  id: string;
  label: string;
  statement: string;
  isTrue: boolean;
  reasonOptions: string[];
  correctReason: string;
}

export const TRASHKETBALL_QUESTIONS: TrashketballQuestion[] = [
  {
    id: 'tk-a',
    label: 'a',
    statement: 'Grandma became more aware of her grandchildren.',
    isTrue: true,
    reasonOptions: [
      'After the incident, she paid closer attention to keeping them safe.',
      'She forgot where they went on holiday.',
    ],
    correctReason: 'After the incident, she paid closer attention to keeping them safe.',
  },
  {
    id: 'tk-b',
    label: 'b',
    statement: 'Grandma told them to obey 5 rules.',
    isTrue: false,
    reasonOptions: [
      'There are only four rules (First, Second, Third, and Last).',
      'There are ten rules about traffic lights.',
    ],
    correctReason: 'There are only four rules (First, Second, Third, and Last).',
  },
  {
    id: 'tk-c',
    label: 'c',
    statement: "It's OK to be careless.",
    isTrue: false,
    reasonOptions: [
      'Grandma said they must be careful and expect the unexpected.',
      'Grandma said they must run across the street.',
    ],
    correctReason: 'Grandma said they must be careful and expect the unexpected.',
  },
  {
    id: 'tk-d',
    label: 'd',
    statement: 'They can talk to any strangers and trust them.',
    isTrue: false,
    reasonOptions: [
      "Grandma said they mustn't talk to strangers.",
      'Grandma told them to ask strangers for rides.',
    ],
    correctReason: "Grandma said they mustn't talk to strangers.",
  },
  {
    id: 'tk-e',
    label: 'e',
    statement: "If something doesn't feel right, they need to ask for help.",
    isTrue: true,
    reasonOptions: [
      'She told them to trust their instincts and reach out for help.',
      'She told them to stay quiet and hide.',
    ],
    correctReason: 'She told them to trust their instincts and reach out for help.',
  },
];

export interface BuzzerQuestion {
  id: string;
  label: string;
  sentence: string;
  isCorrect: boolean;
  correctedSentence: string;
  correctionChoices: string[];
  grammarTip: string;
}

export const BUZZER_QUESTIONS: BuzzerQuestion[] = [
  {
    id: 'bz-a',
    label: 'a',
    sentence: 'You must follow the speed limit and drived safely.',
    isCorrect: false,
    correctedSentence: 'You must follow the speed limit and drive safely.',
    correctionChoices: [
      'You must follow the speed limit and drive safely.',
      'You must to follow the speed limit and drived safely.',
      'You mustn\'t following the speed limit and driving safely.',
    ],
    grammarTip: 'Use the base infinitive "drive" (not past tense "drived") after "must".',
  },
  {
    id: 'bz-b',
    label: 'b',
    sentence: "We mustn't rode our bikes on the sidewalk.",
    isCorrect: false,
    correctedSentence: "We mustn't ride our bikes on the sidewalk.",
    correctionChoices: [
      "We mustn't ride our bikes on the sidewalk.",
      "We mustn't to ride our bikes on the sidewalk.",
      "We mustn't riding our bikes on the sidewalk.",
    ],
    grammarTip: 'After "mustn\'t", always use the base verb "ride", never past tense "rode".',
  },
  {
    id: 'bz-c',
    label: 'c',
    sentence: "We mustn't to ignore the stop sign.",
    isCorrect: false,
    correctedSentence: "We mustn't ignore the stop sign.",
    correctionChoices: [
      "We mustn't ignore the stop sign.",
      "We mustn't ignored the stop sign.",
      "We must to ignore the stop sign.",
    ],
    grammarTip: 'Never put "to" after "must" or "mustn\'t". Drop "to" before "ignore".',
  },
  {
    id: 'bz-d',
    label: 'd',
    sentence: "You mustn't use your phone while crossing the road.",
    isCorrect: true,
    correctedSentence: "You mustn't use your phone while crossing the road.",
    correctionChoices: [
      "You mustn't use your phone while crossing the road.",
      "You mustn't to use your phone while crossing the road.",
    ],
    grammarTip: '"mustn\'t + base verb (use)" is grammatically correct!',
  },
  {
    id: 'bz-e',
    label: 'e',
    sentence: 'We must wear helmets.',
    isCorrect: true,
    correctedSentence: 'We must wear helmets.',
    correctionChoices: [
      'We must wear helmets.',
      'We must wearing helmets.',
    ],
    grammarTip: '"must + base verb (wear)" is grammatically correct!',
  },
];

export interface GapFillItem {
  id: string;
  label: string;
  before: string;
  after: string;
  answer: 'must' | "mustn't";
  reason: string;
}

export const GAP_FILL_ITEMS: GapFillItem[] = [
  {
    id: 'gf-a',
    label: 'a',
    before: 'We',
    after: 'cross the road without looking both ways.',
    answer: "mustn't",
    reason: 'Looking both ways keeps us safe — crossing blindly is prohibited.',
  },
  {
    id: 'gf-b',
    label: 'b',
    before: 'You',
    after: 'stop at the red traffic light.',
    answer: 'must',
    reason: 'Red means stop — it is a mandatory traffic obligation.',
  },
  {
    id: 'gf-c',
    label: 'c',
    before: 'We',
    after: "play near the road, it's not safe.",
    answer: "mustn't",
    reason: "Playing near traffic is dangerous, so it's prohibited.",
  },
  {
    id: 'gf-d',
    label: 'd',
    before: 'You',
    after: 'wait for the pedestrian signal before crossing the street.',
    answer: 'must',
    reason: 'Waiting for the walk signal is a safety obligation.',
  },
  {
    id: 'gf-e',
    label: 'e',
    before: 'We',
    after: 'run across the crosswalk.',
    answer: "mustn't",
    reason: 'Running across a crosswalk increases tripping and traffic risks.',
  },
];

export interface TrafficSignPrompt {
  id: string;
  label: string;
  signType: 'kids' | 'stop' | 'no-entry' | 'caution' | 'no-parking';
  title: string;
  suggestedAnswer: string;
  expectedModal: 'must' | "mustn't";
  starterOptions: string[];
}

export const ACTIVITY_8_SIGNS: TrafficSignPrompt[] = [
  {
    id: 'sign-a',
    label: 'a',
    signType: 'kids',
    title: 'School / Children Crossing',
    suggestedAnswer: 'We must slow down and be careful because there are kids.',
    expectedModal: 'must',
    starterOptions: [
      'We must slow down because there are kids.',
      'We must be careful near the school zone.',
      "We mustn't speed when kids are crossing.",
    ],
  },
  {
    id: 'sign-b',
    label: 'b',
    signType: 'stop',
    title: 'STOP Sign',
    suggestedAnswer: 'We must stop completely at the sign.',
    expectedModal: 'must',
    starterOptions: [
      'We must stop at the stop sign.',
      "We mustn't ignore the stop sign.",
      "We mustn't go straight without stopping.",
    ],
  },
  {
    id: 'sign-c',
    label: 'c',
    signType: 'no-entry',
    title: 'Do Not Enter',
    suggestedAnswer: "We mustn't enter or cross this road.",
    expectedModal: "mustn't",
    starterOptions: [
      "We mustn't enter this street.",
      "We mustn't enter this road.",
      "We mustn't enter or cross this road.",
    ],
  },
  {
    id: 'sign-d',
    label: 'd',
    signType: 'caution',
    title: 'Warning / Caution',
    suggestedAnswer: 'We must be careful and watch for hazards ahead.',
    expectedModal: 'must',
    starterOptions: [
      'We must be careful on this road.',
      'We must watch out for danger ahead.',
      "We mustn't drive carelessly.",
    ],
  },
  {
    id: 'sign-e',
    label: 'e',
    signType: 'no-parking',
    title: 'No Parking',
    suggestedAnswer: "We mustn't park here.",
    expectedModal: "mustn't",
    starterOptions: [
      "We mustn't park our car here.",
      "We mustn't leave our vehicle in this zone.",
      'We must park in a legal parking space.',
    ],
  },
];

// Exact 10x10 Word Search Grid from Lesson Plan Page 5
export const WORD_SEARCH_GRID: string[][] = [
  ['Q', 'S', 'I', 'G', 'N', 'S', 'C', 'X', 'Y', 'Q'],
  ['T', 'V', 'S', 'U', 'O', 'V', 'M', 'X', 'V', 'U'],
  ['M', 'S', 'S', 'F', 'N', 'G', 'S', 'N', 'B', 'F'],
  ['P', 'U', 'Q', 'S', 'P', 'J', 'R', 'H', 'V', 'R'],
  ['U', 'U', 'E', 'T', 'V', 'D', 'G', 'E', 'I', 'O'],
  ['U', 'K', 'O', 'R', 'R', 'E', 'D', 'Y', 'E', 'A'],
  ['J', 'V', 'Y', 'E', 'L', 'L', 'O', 'W', 'V', 'N'],
  ['N', 'G', 'T', 'E', 'D', 'R', 'I', 'V', 'E', 'Y'],
  ['T', 'K', 'W', 'T', 'R', 'A', 'F', 'F', 'I', 'C'],
  ['H', 'V', 'P', 'D', 'O', 'Y', 'S', 'U', 'K', 'T'],
];

export interface WordTarget {
  word: string;
  hint: string;
  start: [number, number];
  end: [number, number];
}

export const WORD_SEARCH_TARGETS: WordTarget[] = [
  { word: 'SIGNS', hint: 'Row 1 · Horizontal', start: [0, 1], end: [0, 5] },
  { word: 'RED', hint: 'Row 6 · Horizontal', start: [5, 4], end: [5, 6] },
  { word: 'YELLOW', hint: 'Row 7 · Horizontal', start: [6, 2], end: [6, 7] },
  { word: 'DRIVE', hint: 'Row 8 · Horizontal', start: [7, 4], end: [7, 8] },
  { word: 'TRAFFIC', hint: 'Row 9 · Horizontal', start: [8, 3], end: [8, 9] },
  { word: 'STREET', hint: 'Column 4 · Vertical', start: [3, 3], end: [8, 3] },
  { word: 'GREEN', hint: 'Diagonal ↘ from Row 3', start: [2, 5], end: [6, 9] },
];

export interface ExtraTrafficSign {
  id: string;
  name: string;
  type: 'speed-30' | 'no-uturn' | 'helmet' | 'crosswalk' | 'no-honk' | 'yield';
  ruleHint: string;
  sampleSentence: string;
}

export const EXTRA_TRAFFIC_SIGNS: ExtraTrafficSign[] = [
  {
    id: 'extra-speed',
    name: 'Speed Limit 30',
    type: 'speed-30',
    ruleHint: 'Max 30 km/h',
    sampleSentence: 'Drivers must follow the 30 km/h speed limit.',
  },
  {
    id: 'extra-uturn',
    name: 'No U-Turn',
    type: 'no-uturn',
    ruleHint: 'Prohibited turn',
    sampleSentence: "You mustn't make a U-turn at this intersection.",
  },
  {
    id: 'extra-helmet',
    name: 'Wear Helmet',
    type: 'helmet',
    ruleHint: 'Safety gear required',
    sampleSentence: 'Cyclists and riders must wear a helmet.',
  },
  {
    id: 'extra-crosswalk',
    name: 'Pedestrian Crosswalk',
    type: 'crosswalk',
    ruleHint: 'Safe crossing point',
    sampleSentence: 'You must look both ways before crossing the crosswalk.',
  },
  {
    id: 'extra-honk',
    name: 'No Honking',
    type: 'no-honk',
    ruleHint: 'Quiet zone',
    sampleSentence: "Drivers mustn't honk near hospitals or schools.",
  },
  {
    id: 'extra-yield',
    name: 'Give Way / Yield',
    type: 'yield',
    ruleHint: 'Let others pass first',
    sampleSentence: 'You must give way to oncoming vehicles.',
  },
];

export interface CCQItem {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const CONSOLIDATION_CCQS: CCQItem[] = [
  {
    id: 'ccq-1',
    question:
      '“You must obey the rules when you are in this class.” Does must here mean we need to always, sometimes, or never obey the rules?',
    options: ['Always', 'Sometimes', 'Never'],
    correctAnswer: 'Always',
    explanation: '"Must" expresses a strong obligation that applies in all situations.',
  },
  {
    id: 'ccq-2',
    question: 'Is this sentence correct? “Maria mustn’t to shout in the class.”',
    options: [
      'No — it should be “Maria mustn’t shout in the class.”',
      'Yes — “mustn’t” always needs “to” before the verb.',
      'No — it should be “Maria mustn’t shouting in the class.”',
    ],
    correctAnswer: 'No — it should be “Maria mustn’t shout in the class.”',
    explanation: 'Always use the bare infinitive (without "to") after must and mustn\'t.',
  },
  {
    id: 'ccq-3',
    question: 'Which sentence correctly states a prohibition on the road?',
    options: [
      "We mustn't text while driving.",
      "We mustn't to text while driving.",
      'We must texting while driving.',
    ],
    correctAnswer: "We mustn't text while driving.",
    explanation: 'Subject + mustn\'t + base verb ("text") is the correct prohibition pattern.',
  },
  {
    id: 'ccq-4',
    question: 'If you want to express a mandatory safety rule, which modal verb should you choose?',
    options: ['must', 'might', "mustn't"],
    correctAnswer: 'must',
    explanation: '"must" is used for obligations (things you are required to do).',
  },
];

export interface RoadDashScenario {
  id: string;
  signType: 'stop' | 'kids' | 'helmet' | 'no-entry' | 'speed-30' | 'no-uturn';
  category: 'obligation' | 'prohibition';
  situation: string;
  options: {
    label: string;
    isCorrect: boolean;
  }[];
  correctSentence: string;
}

export const ROAD_DASH_SCENARIOS: RoadDashScenario[] = [
  {
    id: 'rd-1',
    signType: 'stop',
    category: 'obligation',
    situation: 'You reach a red STOP sign at a busy intersection.',
    options: [
      { label: 'You must stop completely.', isCorrect: true },
      { label: 'You must to stop right now.', isCorrect: false },
      { label: "You mustn't stop at the corner.", isCorrect: false },
    ],
    correctSentence: 'You must stop completely.',
  },
  {
    id: 'rd-2',
    signType: 'no-entry',
    category: 'prohibition',
    situation: 'There is a red Do Not Enter sign on a one-way street.',
    options: [
      { label: "We mustn't enter this road.", isCorrect: true },
      { label: "We mustn't to enter this road.", isCorrect: false },
      { label: 'We must drive straight inside.', isCorrect: false },
    ],
    correctSentence: "We mustn't enter this road.",
  },
  {
    id: 'rd-3',
    signType: 'helmet',
    category: 'obligation',
    situation: 'You are about to ride your bike to school.',
    options: [
      { label: 'We must wear a helmet.', isCorrect: true },
      { label: 'We must wearing a helmet.', isCorrect: false },
      { label: "We mustn't wear safety gear.", isCorrect: false },
    ],
    correctSentence: 'We must wear a helmet.',
  },
  {
    id: 'rd-4',
    signType: 'kids',
    category: 'obligation',
    situation: 'You see the yellow Children Crossing sign near a school.',
    options: [
      { label: 'Drivers must slow down carefully.', isCorrect: true },
      { label: 'Drivers must speed up quickly.', isCorrect: false },
      { label: 'Drivers must to slow down.', isCorrect: false },
    ],
    correctSentence: 'Drivers must slow down carefully.',
  },
  {
    id: 'rd-5',
    signType: 'no-uturn',
    category: 'prohibition',
    situation: 'You missed a turn and see a No U-Turn sign.',
    options: [
      { label: "You mustn't make a U-turn here.", isCorrect: true },
      { label: "You mustn't made a U-turn here.", isCorrect: false },
      { label: 'You must turn around immediately.', isCorrect: false },
    ],
    correctSentence: "You mustn't make a U-turn here.",
  },
  {
    id: 'rd-6',
    signType: 'speed-30',
    category: 'prohibition',
    situation: 'The sign says 30 km/h max, and cars are driving 70 km/h.',
    options: [
      { label: "Drivers mustn't speed past 30.", isCorrect: true },
      { label: "Drivers mustn't to speed here.", isCorrect: false },
      { label: 'Drivers must drive faster than 30.', isCorrect: false },
    ],
    correctSentence: "Drivers mustn't speed past 30.",
  },
];

