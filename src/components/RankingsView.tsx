import React from 'react';
import { Award, CheckCircle2, Circle, Lock, ShieldCheck, Trophy, Users } from 'lucide-react';
import { LESSON_ACTIVITIES, PPPStage } from '../data/lessonData';
import {
  BADGE_DEFINITIONS,
  buildTeamLeaderboard,
  getMasteryStatus,
  getOverallProgressPercent,
  getRankTitle,
  getStageProgress,
  getTotalXp,
  getUnlockedBadges,
  StudentProgressState,
} from '../utils/lessonLogic';

interface RankingsViewProps {
  progress: StudentProgressState;
  onJumpToStage: (stage: PPPStage | 'masterygame') => void;
}

export const RankingsView: React.FC<RankingsViewProps> = ({
  progress,
  onJumpToStage,
}) => {
  const totalXp = getTotalXp(progress);
  const rankInfo = getRankTitle(totalXp);
  const overallPct = getOverallProgressPercent(progress);
  const unlockedIds = getUnlockedBadges(progress);
  const teamBoard = buildTeamLeaderboard(progress);
  const mastery = getMasteryStatus(progress);

  const stages: { id: PPPStage; label: string }[] = [
    { id: 'presentation', label: 'Presentation' },
    { id: 'practice', label: 'Practice' },
    { id: 'production', label: 'Production' },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* Top 4 KPI Summary Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 shrink-0">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 card-3d">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Session XP</span>
            <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            <span className="font-mono-nums">{totalXp}</span> XP
          </p>
          <p className="text-[11px] text-slate-500">
            Level {rankInfo.level} · {rankInfo.title}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 card-3d">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Active Squad</span>
            <Users className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-1 text-lg font-extrabold text-slate-900 truncate">{progress.team}</p>
          <p className="text-[11px] text-slate-500">
            Rank #{teamBoard.find((t) => t.isCurrentSquad)?.rank ?? '-'} of 4 squads
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 card-3d">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Mastery Indicator</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p
            className={`mt-1 text-lg font-extrabold ${
              mastery.label === 'Mastered'
                ? 'text-emerald-700'
                : mastery.label === 'Developing'
                ? 'text-amber-600'
                : 'text-slate-700'
            }`}
          >
            {mastery.label}
            {mastery.accuracy !== null && (
              <span className="ml-1.5 font-mono-nums text-sm">({mastery.accuracy}%)</span>
            )}
          </p>
          <button
            type="button"
            onClick={() => onJumpToStage('masterygame')}
            className="text-[11px] font-semibold text-blue-600 hover:underline"
          >
            Play Road Dash Check →
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 card-3d">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Lesson Mastery</span>
            <Award className="h-4 w-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            <span className="font-mono-nums">{overallPct}%</span> ·{' '}
            <span className="text-sm font-bold text-slate-600">
              {unlockedIds.length}/8 Badges
            </span>
          </p>
          <p className="text-[11px] text-slate-500">
            Best streak: <span className="font-mono-nums font-semibold">{progress.bestStreak}</span>
          </p>
        </div>
      </div>

      {/* Main 3-Panel Single-Screen Grid */}
      <div className="grid flex-1 min-h-0 gap-4 lg:grid-cols-12 items-stretch">
        {/* Left 4 cols: 3D Squad Leaderboard (No personal names) */}
        <section
          aria-labelledby="squad-board-heading"
          className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 id="squad-board-heading" className="text-base font-bold text-slate-900">
                Squad Leaderboard
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">Team Standings</span>
            </div>

            <div className="space-y-2.5">
              {teamBoard.map((team) => (
                <div
                  key={team.team}
                  className={`flex items-center justify-between rounded-xl border-2 px-3.5 py-3 transition-transform ${
                    team.isCurrentSquad
                      ? 'border-blue-600 bg-blue-50/70 card-3d'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono-nums text-xs font-extrabold ${
                        team.rank === 1
                          ? 'bg-amber-400 text-slate-950'
                          : team.rank === 2
                          ? 'bg-slate-300 text-slate-900'
                          : team.rank === 3
                          ? 'bg-amber-700 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      #{team.rank}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {team.team}
                        {team.isCurrentSquad && (
                          <span className="ml-1.5 text-[11px] text-blue-700">(Your Squad)</span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {team.badgesCount}/8 badges · +{team.sessionXp} session XP
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-nums text-sm font-extrabold text-slate-900">
                    {team.totalXp}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-3 text-[11px] text-slate-500">
            Earn XP across any stage to climb your squad up the 3D podium.
          </p>
        </section>

        {/* Center 4 cols: PPP Stage Progress Checklist */}
        <section
          aria-labelledby="ppp-progress-heading"
          className="lg:col-span-4 flex flex-col rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3 shrink-0">
            <h2 id="ppp-progress-heading" className="text-base font-bold text-slate-900">
              PPP Progress Tracker
            </h2>
            <span className="font-mono-nums text-[11px] font-semibold text-slate-500">
              12 Tasks
            </span>
          </div>

          <div className="space-y-3.5 flex-1">
            {stages.map((st) => {
              const info = getStageProgress(progress, st.id);
              const acts = LESSON_ACTIVITIES.filter((a) => a.stage === st.id);
              return (
                <div key={st.id} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onJumpToStage(st.id)}
                      className="text-xs font-bold text-slate-900 hover:text-blue-600"
                    >
                      {st.label}
                    </button>
                    <span className="font-mono-nums text-[11px] font-semibold text-slate-600">
                      {info.completed}/{info.total} ({info.percent}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-300"
                      style={{ width: `${info.percent}%` }}
                    />
                  </div>
                  <ul className="space-y-1 pt-0.5">
                    {acts.map((act) => {
                      const earned = progress.completedActivities[act.id] ?? 0;
                      const done = earned > 0;
                      return (
                        <li key={act.id} className="flex items-center justify-between text-[11px]">
                          <span className="flex items-center gap-1.5 text-slate-700 truncate pr-2">
                            {done ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                            ) : (
                              <Circle className="h-3.5 w-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                            )}
                            <span className="truncate">{act.title}</span>
                          </span>
                          <span className="font-mono-nums text-slate-500 shrink-0">
                            {done ? `${earned} XP` : `${act.maxXp}`}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right 4 cols: 8 Unlockable 3D Badges */}
        <section
          aria-labelledby="badges-compact-heading"
          className="lg:col-span-4 flex flex-col rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3 shrink-0">
            <h2 id="badges-compact-heading" className="text-base font-bold text-slate-900">
              Achievement Badges
            </h2>
            <span className="font-mono-nums text-[11px] font-semibold text-emerald-700">
              {unlockedIds.length}/{BADGE_DEFINITIONS.length} Unlocked
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 flex-1">
            {BADGE_DEFINITIONS.map((badge) => {
              const unlocked = unlockedIds.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`flex flex-col justify-between rounded-xl border p-3 transition-transform ${
                    unlocked
                      ? 'border-emerald-200 bg-emerald-50/50 card-3d'
                      : 'border-slate-200 bg-slate-50/70 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        unlocked ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {unlocked ? (
                        <Award className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </div>
                    <span className="text-[10px] font-semibold capitalize text-slate-500">
                      {badge.category}
                    </span>
                  </div>
                  <div className="mt-2">
                    <p className="text-xs font-bold text-slate-900 leading-tight">{badge.name}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500 leading-snug">
                      {badge.requirementText}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
