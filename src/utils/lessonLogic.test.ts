import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTeamLeaderboard,
  checkWordSearchSelection,
  createInitialProgress,
  getMasteryStatus,
  getOverallProgressPercent,
  getRankTitle,
  getStageProgress,
  getTotalXp,
  getUnlockedBadges,
  pledgeClassRule,
  recordActivityXp,
  validateSafetyPoster,
} from './lessonLogic';
import { LESSON_ACTIVITIES, WORD_SEARCH_TARGETS } from '../data/lessonData';

test('initial progress starts at 0 XP, Road Cadet rank, and Not Tested mastery', () => {
  const state = createInitialProgress('Red Signals');
  assert.equal(getTotalXp(state), 0);
  assert.equal(getOverallProgressPercent(state), 0);
  assert.equal(getRankTitle(0).title, 'Road Cadet');
  assert.equal(getMasteryStatus(state).label, 'Not Tested');
  assert.deepEqual(getUnlockedBadges(state), []);
});

test('recording activity XP preserves max XP, updates streak, and calculates stage progress', () => {
  let state = createInitialProgress('Cobalt Cruisers');
  state = recordActivityXp(state, 'warmer', 60, 1);
  state = recordActivityXp(state, 'chant', 140, 1);
  state = recordActivityXp(state, 'warmer', 30, 0);

  assert.equal(getTotalXp(state), 200);
  assert.equal(state.streak, 2);
  assert.equal(state.bestStreak, 2);

  const presProgress = getStageProgress(state, 'presentation');
  assert.equal(presProgress.completed, 2);
  assert.equal(presProgress.total, 4);
  assert.equal(presProgress.percent, 50);

  const badges = getUnlockedBadges(state);
  assert.ok(badges.includes('sign-spotter'));
  assert.ok(badges.includes('rhythm-rider'));
});

test('squad leaderboard ranks teams dynamically without personal student names', () => {
  let state = createInitialProgress('Cobalt Cruisers');
  const initialTeams = buildTeamLeaderboard(state);
  assert.equal(initialTeams.length, 4);
  const cobaltBefore = initialTeams.find((t) => t.team === 'Cobalt Cruisers');
  assert.equal(cobaltBefore?.rank, 4);

  // Earn 900 XP to overtake Emerald Guardians (1320)
  state = recordActivityXp(state, 'trashketball', 300, 1);
  state = recordActivityXp(state, 'buzzer', 250, 1);
  state = recordActivityXp(state, 'poster', 200, 1);
  state = recordActivityXp(state, 'masterygame', 300, 1);

  const updatedTeams = buildTeamLeaderboard(state);
  assert.equal(updatedTeams[0].team, 'Cobalt Cruisers');
  assert.equal(updatedTeams[0].isCurrentSquad, true);
  assert.equal(updatedTeams[0].rank, 1);
});

test('word search grid contains all 7 exact words from lesson plan', () => {
  for (const target of WORD_SEARCH_TARGETS) {
    const forwardResult = checkWordSearchSelection(target.start, target.end);
    assert.ok(forwardResult, `Expected forward match for ${target.word}`);
    assert.equal(forwardResult.word, target.word);

    const reverseResult = checkWordSearchSelection(target.end, target.start);
    assert.ok(reverseResult, `Expected reverse match for ${target.word}`);
    assert.equal(reverseResult.word, target.word);
  }

  assert.equal(checkWordSearchSelection([0, 0], [0, 2]), null);
});

test('safety poster validator checks 3 signs, modal verb usage, and bare infinitive rule', () => {
  const missingSigns = validateSafetyPoster(['s1', 's2'], 'We must stop at the red light.');
  assert.equal(missingSigns.isValid, false);
  assert.equal(missingSigns.hasThreeSigns, false);

  const toError = validateSafetyPoster(
    ['s1', 's2', 's3'],
    "Drivers mustn't to ignore the stop sign on busy streets."
  );
  assert.equal(toError.isValid, false);
  assert.equal(toError.hasToAfterModalError, true);

  const valid = validateSafetyPoster(
    ['s1', 's2', 's3'],
    "You must wear a helmet and you mustn't make a U-turn here."
  );
  assert.equal(valid.isValid, true);
});

test('mastery indicator and road-master badge reflect 80%+ mastery threshold', () => {
  let state = createInitialProgress('Amber Scouts');
  state = { ...state, masteryAccuracy: 67 };
  assert.equal(getMasteryStatus(state).label, 'Developing');
  assert.ok(!getUnlockedBadges(state).includes('road-master'));

  state = { ...state, masteryAccuracy: 83 };
  assert.equal(getMasteryStatus(state).label, 'Mastered');
  assert.ok(getUnlockedBadges(state).includes('road-master'));

  for (const act of LESSON_ACTIVITIES) {
    state = recordActivityXp(state, act.id, act.maxXp, 1);
  }
  state = {
    ...state,
    foundWords: WORD_SEARCH_TARGETS.map((w) => w.word),
  };
  assert.equal(getUnlockedBadges(state).length, 8);
  assert.equal(getOverallProgressPercent(state), 100);
});

test('classroom rule pledges award +20 XP each idempotently and boost streak', () => {
  let state = createInitialProgress('Cobalt Cruisers');
  state = pledgeClassRule(state, 'speak-english');
  state = pledgeClassRule(state, 'speak-english');
  state = pledgeClassRule(state, 'raise-hand');
  state = pledgeClassRule(state, 'stay-calm');

  assert.equal(state.pledgedRules.length, 3);
  assert.equal(getTotalXp(state), 60);
  assert.equal(state.streak, 3);
});
