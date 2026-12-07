import {
  ActivityId,
  LESSON_ACTIVITIES,
  PPPStage,
  WORD_SEARCH_GRID,
  WORD_SEARCH_TARGETS,
} from '../data/lessonData';

export type ClassroomTeam = 'Red Signals' | 'Cobalt Cruisers' | 'Amber Scouts' | 'Emerald Guardians';

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  category: PPPStage | 'mastery';
  requirementText: string;
}

export const BADGE_DEFINITIONS: BadgeDef[] = [
  {
    id: 'sign-spotter',
    name: 'Sign Spotter',
    description: 'Completed the Road Sign Warmer and identified why traffic signs exist.',
    category: 'presentation',
    requirementText: 'Complete Activity 1 (Warmer)',
  },
  {
    id: 'rhythm-rider',
    name: 'Rhythm Rider',
    description: 'Followed the Traffic Chant and extracted key road obligation rules.',
    category: 'presentation',
    requirementText: 'Complete Activities 2–3 (Traffic Chant)',
  },
  {
    id: 'grammar-genius',
    name: 'Grammar Genius',
    description: 'Mastered must vs. mustn\'t and the bare infinitive rule.',
    category: 'presentation',
    requirementText: 'Complete Grammar Concept & Reading',
  },
  {
    id: 'sharp-shooter',
    name: 'Trashketball Ace',
    description: 'Scored at least 200 XP in the True/False Trashketball Arena.',
    category: 'practice',
    requirementText: 'Earn 200+ XP in Trashketball',
  },
  {
    id: 'fastest-buzzer',
    name: 'Fastest Buzzer',
    description: 'Identified and corrected grammar errors in the Buzzer Flashcard Duel.',
    category: 'practice',
    requirementText: 'Complete Buzzer Duel & Gap Sprint',
  },
  {
    id: 'word-detective',
    name: 'Word Detective',
    description: 'Uncovered all 7 hidden traffic vocabulary words in the grid.',
    category: 'production',
    requirementText: 'Find all 7 Word Search terms',
  },
  {
    id: 'safety-author',
    name: 'Safety Author',
    description: 'Selected 3 traffic signs and published a grammatically sound safety poster.',
    category: 'production',
    requirementText: 'Publish Safety Poster (Activity 9)',
  },
  {
    id: 'road-master',
    name: 'Road Dash Master',
    description: 'Achieved 80%+ Mastery in the 3D Road Dash challenge and completed the unit.',
    category: 'mastery',
    requirementText: 'Pass Mastery Game (80%+) or all 12 tasks',
  },
];

export interface StudentProgressState {
  team: ClassroomTeam;
  pledgedRules: string[];
  completedActivities: Partial<Record<ActivityId, number>>;
  streak: number;
  bestStreak: number;
  trashketballShotsMade: number;
  foundWords: string[];
  posterMessage: string;
  posterSigns: string[];
  masteryAccuracy: number | null;
  masteryObligationPct: number | null;
  masteryProhibitionPct: number | null;
}

export function createInitialProgress(
  team: ClassroomTeam = 'Cobalt Cruisers'
): StudentProgressState {
  return {
    team,
    pledgedRules: [],
    completedActivities: {},
    streak: 0,
    bestStreak: 0,
    trashketballShotsMade: 0,
    foundWords: [],
    posterMessage: '',
    posterSigns: [],
    masteryAccuracy: null,
    masteryObligationPct: null,
    masteryProhibitionPct: null,
  };
}

export function getTotalXp(state: StudentProgressState): number {
  const activityXp = Object.values(state.completedActivities).reduce(
    (sum, xp) => sum + (xp ?? 0),
    0
  );
  const rulesBonusXp = (state.pledgedRules?.length ?? 0) * 20;
  return activityXp + rulesBonusXp;
}

export function pledgeClassRule(
  state: StudentProgressState,
  ruleId: string
): StudentProgressState {
  const existing = state.pledgedRules ?? [];
  if (existing.includes(ruleId)) return state;
  const nextStreak = state.streak + 1;
  return {
    ...state,
    pledgedRules: [...existing, ruleId],
    streak: nextStreak,
    bestStreak: Math.max(state.bestStreak, nextStreak),
  };
}

export function getRankTitle(xp: number): { level: number; title: string; nextLevelXp: number } {
  if (xp >= 1500) return { level: 5, title: 'Road Safety Captain', nextLevelXp: 2045 };
  if (xp >= 1050) return { level: 4, title: 'Grammar Guardian', nextLevelXp: 1500 };
  if (xp >= 650) return { level: 3, title: 'Traffic Navigator', nextLevelXp: 1050 };
  if (xp >= 300) return { level: 2, title: 'Street Scout', nextLevelXp: 650 };
  return { level: 1, title: 'Road Cadet', nextLevelXp: 300 };
}

export function getMasteryStatus(state: StudentProgressState): {
  label: 'Mastered' | 'Developing' | 'Not Tested';
  accuracy: number | null;
} {
  if (state.masteryAccuracy === null) {
    return { label: 'Not Tested', accuracy: null };
  }
  if (state.masteryAccuracy >= 80) {
    return { label: 'Mastered', accuracy: state.masteryAccuracy };
  }
  return { label: 'Developing', accuracy: state.masteryAccuracy };
}

export function getStageProgress(state: StudentProgressState, stage: PPPStage): {
  completed: number;
  total: number;
  percent: number;
} {
  const stageActivities = LESSON_ACTIVITIES.filter((a) => a.stage === stage);
  const completed = stageActivities.filter((a) => (state.completedActivities[a.id] ?? 0) > 0).length;
  const total = stageActivities.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percent };
}

export function getOverallProgressPercent(state: StudentProgressState): number {
  const completed = LESSON_ACTIVITIES.filter((a) => (state.completedActivities[a.id] ?? 0) > 0).length;
  return Math.round((completed / LESSON_ACTIVITIES.length) * 100);
}

export function getUnlockedBadges(state: StudentProgressState): string[] {
  const done = state.completedActivities;
  const unlocked: string[] = [];

  if ((done.warmer ?? 0) > 0) unlocked.push('sign-spotter');
  if ((done.chant ?? 0) > 0) unlocked.push('rhythm-rider');
  if ((done.grammar ?? 0) > 0 && (done.reading ?? 0) > 0) unlocked.push('grammar-genius');
  if ((done.trashketball ?? 0) >= 200) unlocked.push('sharp-shooter');
  if ((done.buzzer ?? 0) > 0 && (done.gapfill ?? 0) > 0) unlocked.push('fastest-buzzer');
  if (state.foundWords.length >= WORD_SEARCH_TARGETS.length) unlocked.push('word-detective');
  if ((done.poster ?? 0) > 0) unlocked.push('safety-author');

  const allCompleted = LESSON_ACTIVITIES.every((a) => (done[a.id] ?? 0) > 0);
  if ((state.masteryAccuracy !== null && state.masteryAccuracy >= 80) || allCompleted) {
    unlocked.push('road-master');
  }

  return unlocked;
}

export function recordActivityXp(
  state: StudentProgressState,
  activityId: ActivityId,
  xp: number,
  streakDelta = 0
): StudentProgressState {
  const prevXp = state.completedActivities[activityId] ?? 0;
  const nextXp = Math.max(prevXp, xp);
  const nextStreak = streakDelta > 0 ? state.streak + streakDelta : streakDelta < 0 ? 0 : state.streak;

  return {
    ...state,
    completedActivities: {
      ...state.completedActivities,
      [activityId]: nextXp,
    },
    streak: nextStreak,
    bestStreak: Math.max(state.bestStreak, nextStreak),
  };
}

export interface SquadLeaderboardEntry {
  team: ClassroomTeam;
  baseXp: number;
  sessionXp: number;
  totalXp: number;
  badgesCount: number;
  isCurrentSquad: boolean;
  rank: number;
}

const SEEDED_SQUAD_BASELINES: Record<ClassroomTeam, { baseXp: number; baseBadges: number }> = {
  'Emerald Guardians': { baseXp: 1320, baseBadges: 6 },
  'Red Signals': { baseXp: 1080, baseBadges: 5 },
  'Amber Scouts': { baseXp: 840, baseBadges: 4 },
  'Cobalt Cruisers': { baseXp: 590, baseBadges: 3 },
};

export function buildTeamLeaderboard(state: StudentProgressState): SquadLeaderboardEntry[] {
  const sessionXp = getTotalXp(state);
  const sessionBadges = getUnlockedBadges(state).length;

  const teams: ClassroomTeam[] = [
    'Cobalt Cruisers',
    'Emerald Guardians',
    'Red Signals',
    'Amber Scouts',
  ];

  const entries = teams.map((team) => {
    const base = SEEDED_SQUAD_BASELINES[team];
    const isCurrentSquad = team === state.team;
    const totalXp = base.baseXp + (isCurrentSquad ? sessionXp : 0);
    const badgesCount = Math.max(base.baseBadges, isCurrentSquad ? sessionBadges : 0);

    return {
      team,
      baseXp: base.baseXp,
      sessionXp: isCurrentSquad ? sessionXp : 0,
      totalXp,
      badgesCount,
      isCurrentSquad,
    };
  });

  entries.sort((a, b) => {
    if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
    return a.isCurrentSquad ? -1 : 1;
  });

  return entries.map((t, idx) => ({ ...t, rank: idx + 1 }));
}

export function getLineCells(
  start: [number, number],
  end: [number, number]
): [number, number][] | null {
  const [r1, c1] = start;
  const [r2, c2] = end;
  const dr = r2 - r1;
  const dc = c2 - c1;

  const isHorizontal = dr === 0 && dc !== 0;
  const isVertical = dc === 0 && dr !== 0;
  const isDiagonal = Math.abs(dr) === Math.abs(dc) && dr !== 0;

  if (!isHorizontal && !isVertical && !isDiagonal) return null;

  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
  const stepC = dc === 0 ? 0 : dc / Math.abs(dc);

  const cells: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    cells.push([r1 + i * stepR, c1 + i * stepC]);
  }
  return cells;
}

export function checkWordSearchSelection(
  start: [number, number],
  end: [number, number]
): { word: string; cells: [number, number][] } | null {
  const cells = getLineCells(start, end);
  if (!cells) return null;

  const forward = cells.map(([r, c]) => WORD_SEARCH_GRID[r]?.[c] ?? '').join('');
  const backward = [...forward].reverse().join('');

  const match = WORD_SEARCH_TARGETS.find((t) => t.word === forward || t.word === backward);
  if (!match) return null;

  return { word: match.word, cells };
}

export interface SafetyPosterValidation {
  isValid: boolean;
  hasThreeSigns: boolean;
  usesMustOrMustnt: boolean;
  hasToAfterModalError: boolean;
  minLengthMet: boolean;
  feedback: string[];
}

export function validateSafetyPoster(selectedSignIds: string[], message: string): SafetyPosterValidation {
  const trimmed = message.trim();
  const hasThreeSigns = selectedSignIds.length >= 3;
  const usesMustOrMustnt = /\b(must|mustn't|must not)\b/i.test(trimmed);
  const hasToAfterModalError = /\b(must|mustn't|must not)\s+to\b/i.test(trimmed);
  const minLengthMet = trimmed.split(/\s+/).filter(Boolean).length >= 6;

  const feedback: string[] = [];
  if (!hasThreeSigns) feedback.push('Pick at least 3 traffic signs for your poster.');
  if (!usesMustOrMustnt) feedback.push('Include "must" or "mustn\'t" in your safety message.');
  if (hasToAfterModalError) {
    feedback.push('Grammar fix: remove "to" after "must" or "mustn\'t" (e.g. "must stop", not "must to stop").');
  }
  if (!minLengthMet) feedback.push('Write at least 6 words describing your safety rules.');

  return {
    isValid: hasThreeSigns && usesMustOrMustnt && !hasToAfterModalError && minLengthMet,
    hasThreeSigns,
    usesMustOrMustnt,
    hasToAfterModalError,
    minLengthMet,
    feedback,
  };
}
