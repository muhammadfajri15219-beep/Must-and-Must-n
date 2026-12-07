import React, { useEffect, useRef, useState } from 'react';
import { Award, BookOpen, Flame, Trophy, Volume2, VolumeX, Gamepad2 } from 'lucide-react';
import { ActivityId, PPPStage } from './data/lessonData';
import {
  BADGE_DEFINITIONS,
  ClassroomTeam,
  createInitialProgress,
  getMasteryStatus,
  getOverallProgressPercent,
  getRankTitle,
  getStageProgress,
  getTotalXp,
  getUnlockedBadges,
  pledgeClassRule,
  recordActivityXp,
  StudentProgressState,
} from './utils/lessonLogic';
import { ClassRulesStage } from './components/ClassRulesStage';
import { PresentationStage } from './components/PresentationStage';
import { PracticeStage } from './components/PracticeStage';
import { ProductionStage } from './components/ProductionStage';
import { MasteryGameStage } from './components/MasteryGameStage';
import { RankingsView } from './components/RankingsView';
import { SquadModal, WorkbookModal } from './components/WorkbookModal';
import { EnglishAccent, initNativeSpeech, speakNativeEnglish } from './utils/nativeSpeech';
import { playTone } from './utils/soundFx';

export type LessonView = 'classrules' | PPPStage | 'masteryranks';
type MasteryTab = 'game' | 'rankings';

const STORAGE_KEY = 'runner_c_a5_progress_v2';
const ACCENT_KEY = 'runner_c_a5_accent_v1';

function loadSavedProgress(): StudentProgressState {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    return {
      ...createInitialProgress(),
      ...parsed,
      pledgedRules: Array.isArray(parsed.pledgedRules) ? parsed.pledgedRules : [],
      completedActivities: parsed.completedActivities ?? {},
      foundWords: Array.isArray(parsed.foundWords) ? parsed.foundWords : [],
      posterSigns: Array.isArray(parsed.posterSigns) ? parsed.posterSigns : [],
    };
  } catch {
    return createInitialProgress();
  }
}

function loadSavedAccent(): EnglishAccent {
  if (typeof window === 'undefined') return 'en-US';
  const saved = window.localStorage.getItem(ACCENT_KEY);
  return saved === 'en-GB' ? 'en-GB' : 'en-US';
}

export default function App() {
  const [activeView, setActiveView] = useState<LessonView>('classrules');
  const [masteryTab, setMasteryTab] = useState<MasteryTab>('game');
  const [progress, setProgress] = useState<StudentProgressState>(loadSavedProgress);
  const [accent, setAccent] = useState<EnglishAccent>(loadSavedAccent);
  const [workbookOpen, setWorkbookOpen] = useState(false);
  const [squadOpen, setSquadOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [unlockedToast, setUnlockedToast] = useState<string | null>(null);

  const prevBadgesRef = useRef<string[]>(getUnlockedBadges(progress));

  useEffect(() => {
    initNativeSpeech();
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACCENT_KEY, accent);
    } catch {
      // Ignore storage quota errors
    }
  }, [accent]);

  useEffect(() => {
    const currentBadges = getUnlockedBadges(progress);
    const newlyUnlocked = currentBadges.filter((id) => !prevBadgesRef.current.includes(id));
    prevBadgesRef.current = currentBadges;

    if (newlyUnlocked.length > 0) {
      const badge = BADGE_DEFINITIONS.find((b) => b.id === newlyUnlocked[0]);
      if (badge) {
        setUnlockedToast(badge.name);
        playTone('badge', muted);
        const timer = window.setTimeout(() => setUnlockedToast(null), 3800);
        return () => window.clearTimeout(timer);
      }
    }
  }, [progress, muted]);

  const handlePledgeRule = (ruleId: string) => {
    setProgress((prev) => pledgeClassRule(prev, ruleId));
  };

  const handleCompleteActivity = (activityId: ActivityId, xp: number, streakDelta = 0) => {
    setProgress((prev) => recordActivityXp(prev, activityId, xp, streakDelta));
  };

  const handleIncrementShot = () => {
    setProgress((prev) => ({
      ...prev,
      trashketballShotsMade: prev.trashketballShotsMade + 1,
    }));
  };

  const handleWordFound = (word: string) => {
    setProgress((prev) => {
      if (prev.foundWords.includes(word)) return prev;
      return {
        ...prev,
        foundWords: [...prev.foundWords, word],
      };
    });
  };

  const handleSavePoster = (signs: string[], message: string) => {
    setProgress((prev) => ({
      ...prev,
      posterSigns: signs,
      posterMessage: message,
    }));
  };

  const handleCompleteMastery = (stats: {
    accuracy: number;
    obligationPct: number;
    prohibitionPct: number;
    xp: number;
    streakDelta: number;
  }) => {
    setProgress((prev) => {
      const updated = recordActivityXp(prev, 'masterygame', stats.xp, stats.streakDelta);
      return {
        ...updated,
        masteryAccuracy: Math.max(prev.masteryAccuracy ?? 0, stats.accuracy),
        masteryObligationPct: Math.max(prev.masteryObligationPct ?? 0, stats.obligationPct),
        masteryProhibitionPct: Math.max(prev.masteryProhibitionPct ?? 0, stats.prohibitionPct),
      };
    });
  };

  const handleSaveSettings = (team: ClassroomTeam, nextAccent: EnglishAccent) => {
    setProgress((prev) => ({
      ...prev,
      team,
    }));
    setAccent(nextAccent);
  };

  const handleResetProgress = () => {
    const fresh = createInitialProgress(progress.team);
    prevBadgesRef.current = [];
    setProgress(fresh);
  };

  const totalXp = getTotalXp(progress);
  const rank = getRankTitle(totalXp);
  const overallPct = getOverallProgressPercent(progress);
  const presPct = getStageProgress(progress, 'presentation').percent;
  const pracPct = getStageProgress(progress, 'practice').percent;
  const prodPct = getStageProgress(progress, 'production').percent;
  const mastery = getMasteryStatus(progress);

  const navItems: { id: LessonView; label: string }[] = [
    { id: 'classrules', label: 'Class Rules' },
    { id: 'presentation', label: 'Presentation' },
    { id: 'practice', label: 'Practice' },
    { id: 'production', label: 'Production' },
    { id: 'masteryranks', label: 'Mastery & Ranks' },
  ];

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar: 3-zone contract */}
      <header className="border-b border-slate-200 bg-white shrink-0">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-2.5 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('classrules');
            }}
            className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Runner C · Getting Around
          </a>

          {/* Zone 2: 5 single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`border-b-2 py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Squad & XP, no personal student names) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setSquadOpen(true)}
              className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white btn-3d-slate whitespace-nowrap shrink-0"
            >
              {progress.team} · <span className="font-mono-nums">{totalXp}</span> XP
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Mobile navigation"
          className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-1.5"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`border-b-2 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Workspace Utility Strip */}
      <div className="border-b border-slate-200 bg-slate-100/80 shrink-0">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-slate-600">
            <span className="font-bold text-slate-800">
              Lvl {rank.level} · {rank.title}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Rules <strong className="font-mono-nums text-slate-900">{progress.pledgedRules.length}/3</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Pres <strong className="font-mono-nums text-slate-900">{presPct}%</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Prac <strong className="font-mono-nums text-slate-900">{pracPct}%</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Prod <strong className="font-mono-nums text-slate-900">{prodPct}%</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Mastery:{' '}
              <strong
                className={
                  mastery.label === 'Mastered'
                    ? 'text-emerald-700'
                    : mastery.label === 'Developing'
                    ? 'text-amber-700'
                    : 'text-slate-800'
                }
              >
                {mastery.label}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              Streak <strong className="font-mono-nums text-slate-900">{progress.streak}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 mr-1">
              <span className="font-mono-nums font-bold text-slate-700">{overallPct}%</span>
              <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                speakNativeEnglish("You must obey traffic rules. We mustn't speed.", {
                  accent,
                  muted,
                })
              }
              className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 btn-3d-surface whitespace-nowrap shrink-0"
            >
              <Volume2 className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              <span>{accent === 'en-US' ? 'US Voice' : 'UK Voice'}</span>
            </button>

            <button
              type="button"
              onClick={() => setWorkbookOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 btn-3d-surface whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              <span>Workbook</span>
            </button>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
              className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-50 btn-3d-surface"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Single-Screen Zero-Scroll Main Stage */}
      <main id="top" className="mx-auto flex w-full max-w-7xl flex-1 min-h-0 flex-col overflow-hidden px-4 py-4 sm:px-6 lg:px-8">
        {activeView === 'classrules' && (
          <ClassRulesStage
            pledgedRules={progress.pledgedRules}
            onPledgeRule={handlePledgeRule}
            onStartPresentation={() => setActiveView('presentation')}
            accent={accent}
            muted={muted}
          />
        )}

        {activeView === 'presentation' && (
          <PresentationStage
            completedActivities={progress.completedActivities}
            onCompleteActivity={handleCompleteActivity}
            onGoToNextStage={() => setActiveView('practice')}
            accent={accent}
            muted={muted}
          />
        )}

        {activeView === 'practice' && (
          <PracticeStage
            completedActivities={progress.completedActivities}
            onCompleteActivity={handleCompleteActivity}
            onIncrementShot={handleIncrementShot}
            onGoToNextStage={() => setActiveView('production')}
            accent={accent}
            muted={muted}
          />
        )}

        {activeView === 'production' && (
          <ProductionStage
            completedActivities={progress.completedActivities}
            foundWords={progress.foundWords}
            savedPosterSigns={progress.posterSigns}
            savedPosterMessage={progress.posterMessage}
            onCompleteActivity={handleCompleteActivity}
            onWordFound={(word) => handleWordFound(word)}
            onSavePoster={handleSavePoster}
            onGoToMasteryGame={() => {
              setMasteryTab('game');
              setActiveView('masteryranks');
            }}
            accent={accent}
            muted={muted}
          />
        )}

        {activeView === 'masteryranks' && (
          <div className="flex flex-1 min-h-0 flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 card-3d">
                <button
                  type="button"
                  onClick={() => setMasteryTab('game')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    masteryTab === 'game'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>3D Road Dash Mastery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMasteryTab('rankings')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    masteryTab === 'rankings'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Squad Leaderboard &amp; Badges</span>
                </button>
              </div>
              <span className="text-xs font-medium text-slate-500">
                80%+ Mastery unlocks Road Dash Master badge
              </span>
            </div>

            <div className="flex flex-1 min-h-0 flex-col">
              {masteryTab === 'game' ? (
                <MasteryGameStage
                  bestAccuracy={progress.masteryAccuracy}
                  accent={accent}
                  muted={muted}
                  onCompleteMastery={handleCompleteMastery}
                  onViewRankings={() => setMasteryTab('rankings')}
                />
              ) : (
                <RankingsView
                  progress={progress}
                  onJumpToStage={(stage) => {
                    if (stage === 'masterygame') {
                      setMasteryTab('game');
                    } else {
                      setActiveView(stage);
                    }
                  }}
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Badge Unlocked Notification */}
      {unlockedToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-xl border border-emerald-200 bg-slate-900 px-4 py-2.5 text-white card-3d-dark"
        >
          <Award className="h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />
          <div className="text-xs">
            <p className="font-bold text-amber-400">Badge Unlocked!</p>
            <p className="font-semibold text-white">{unlockedToast}</p>
          </div>
        </div>
      )}

      {/* Modals */}
      <WorkbookModal isOpen={workbookOpen} onClose={() => setWorkbookOpen(false)} />
      <SquadModal
        isOpen={squadOpen}
        onClose={() => setSquadOpen(false)}
        team={progress.team}
        accent={accent}
        onSaveSettings={handleSaveSettings}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
