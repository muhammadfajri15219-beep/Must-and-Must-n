import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Gauge,
  Play,
  RotateCcw,
  ShieldCheck,
  Timer,
  XCircle,
} from 'lucide-react';
import { ROAD_DASH_SCENARIOS } from '../data/lessonData';
import { TrafficSignIcon } from './TrafficSignIcon';
import { SpeakButton } from './SpeakButton';
import { EnglishAccent, speakNativeEnglish } from '../utils/nativeSpeech';
import { playTone } from '../utils/soundFx';

interface MasteryGameStageProps {
  bestAccuracy: number | null;
  accent: EnglishAccent;
  muted: boolean;
  onCompleteMastery: (stats: {
    accuracy: number;
    obligationPct: number;
    prohibitionPct: number;
    xp: number;
    streakDelta: number;
  }) => void;
  onViewRankings: () => void;
}

type DashState = 'READY' | 'PLAYING' | 'RESULT';

export const MasteryGameStage: React.FC<MasteryGameStageProps> = ({
  bestAccuracy,
  accent,
  muted,
  onCompleteMastery,
  onViewRankings,
}) => {
  const [phase, setPhase] = useState<DashState>('READY');
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [timedMode, setTimedMode] = useState(true);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [answersLog, setAnswersLog] = useState<
    { category: 'obligation' | 'prohibition'; correct: boolean }[]
  >([]);
  const [scoreXp, setScoreXp] = useState(0);
  const [autoSpeak, setAutoSpeak] = useState(true);

  const scenario = ROAD_DASH_SCENARIOS[index];

  // Countdown timer during active play
  useEffect(() => {
    if (phase !== 'PLAYING' || !timedMode || selectedLabel !== null) return;
    if (timeLeft <= 0) {
      // Time expired counts as missed
      handlePickOption('__TIMEOUT__', false);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  });

  const startDash = () => {
    setPhase('PLAYING');
    setIndex(0);
    setTimeLeft(12);
    setSelectedLabel(null);
    setAnswersLog([]);
    setScoreXp(0);
    if (autoSpeak && !muted) {
      speakNativeEnglish(ROAD_DASH_SCENARIOS[0].situation, { accent, muted });
    }
  };

  const handlePickOption = (label: string, isCorrect: boolean) => {
    if (selectedLabel !== null) return;
    setSelectedLabel(label);

    const gained = isCorrect ? 40 + (timedMode ? Math.min(10, timeLeft) : 5) : 0;
    const nextXp = scoreXp + gained;
    const nextLog = [...answersLog, { category: scenario.category, correct: isCorrect }];

    setScoreXp(nextXp);
    setAnswersLog(nextLog);
    playTone(isCorrect ? 'swish' : 'wrong', muted);

    if (isCorrect && !muted) {
      speakNativeEnglish(scenario.correctSentence, { accent, muted });
    }

    window.setTimeout(() => {
      if (index + 1 < ROAD_DASH_SCENARIOS.length) {
        const nextIdx = index + 1;
        setIndex(nextIdx);
        setSelectedLabel(null);
        setTimeLeft(12);
        if (autoSpeak && !muted) {
          speakNativeEnglish(ROAD_DASH_SCENARIOS[nextIdx].situation, { accent, muted });
        }
      } else {
        const correctTotal = nextLog.filter((l) => l.correct).length;
        const accuracy = Math.round((correctTotal / nextLog.length) * 100);
        const obItems = nextLog.filter((l) => l.category === 'obligation');
        const prItems = nextLog.filter((l) => l.category === 'prohibition');
        const obligationPct = obItems.length
          ? Math.round((obItems.filter((i) => i.correct).length / obItems.length) * 100)
          : 100;
        const prohibitionPct = prItems.length
          ? Math.round((prItems.filter((i) => i.correct).length / prItems.length) * 100)
          : 100;

        setPhase('RESULT');
        playTone(accuracy >= 80 ? 'badge' : 'correct', muted);
        onCompleteMastery({
          accuracy,
          obligationPct,
          prohibitionPct,
          xp: Math.max(nextXp, 30),
          streakDelta: accuracy >= 80 ? 1 : 0,
        });
      }
    }, 1050);
  };

  const correctSoFar = answersLog.filter((l) => l.correct).length;
  const finalAccuracy = answersLog.length
    ? Math.round((correctSoFar / answersLog.length) * 100)
    : 0;
  const obLogs = answersLog.filter((l) => l.category === 'obligation');
  const prLogs = answersLog.filter((l) => l.category === 'prohibition');
  const obAccuracy = obLogs.length
    ? Math.round((obLogs.filter((l) => l.correct).length / obLogs.length) * 100)
    : 0;
  const prAccuracy = prLogs.length
    ? Math.round((prLogs.filter((l) => l.correct).length / prLogs.length) * 100)
    : 0;

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3 shrink-0">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            Student Mastery Challenge · Must &amp; Mustn&apos;t Indicator
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            3D Road Dash: Reflex &amp; Rule Check
          </h1>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {bestAccuracy !== null && (
            <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 card-3d-sm">
              Best Mastery:{' '}
              <strong className={bestAccuracy >= 80 ? 'text-emerald-700' : 'text-amber-700'}>
                <span className="font-mono-nums">{bestAccuracy}%</span>{' '}
                ({bestAccuracy >= 80 ? 'Mastered' : 'Developing'})
              </strong>
            </span>
          )}
          <button
            type="button"
            onClick={() => setTimedMode((t) => !t)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 btn-3d-surface whitespace-nowrap shrink-0"
          >
            {timedMode ? 'Mode: 12s Timer' : 'Mode: Untimed Pace'}
          </button>
        </div>
      </div>

      {/* Main 2-column 3D Game Stage */}
      <div className="grid flex-1 min-h-0 gap-5 lg:grid-cols-12 items-stretch">
        {/* Left 7 cols: 3D Perspective Road Canvas */}
        <div className="lg:col-span-7 relative flex flex-col justify-between overflow-hidden rounded-2xl bg-slate-900 p-5 text-white card-3d-dark">
          {/* HUD Bar */}
          <div className="relative z-10 flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-amber-400">
                <Gauge className="h-4 w-4" aria-hidden="true" />
                Checkpoint{' '}
                <span className="font-mono-nums text-white">
                  {phase === 'READY' ? '0' : Math.min(index + 1, ROAD_DASH_SCENARIOS.length)}/
                  {ROAD_DASH_SCENARIOS.length}
                </span>
              </span>
              <span className="text-emerald-400 font-mono-nums">{scoreXp} XP</span>
            </div>

            {phase === 'PLAYING' && timedMode && (
              <span
                className={`inline-flex items-center gap-1 font-mono-nums ${
                  timeLeft <= 4 ? 'text-red-400' : 'text-slate-200'
                }`}
              >
                <Timer className="h-4 w-4" aria-hidden="true" />
                {timeLeft}s
              </span>
            )}
          </div>

          {/* 3D Road Horizon & Perspective Highway */}
          <div className="relative my-3 flex flex-1 flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border border-slate-800">
            {/* Distant Sky Glow */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-blue-900/30 to-transparent"
              aria-hidden="true"
            />

            {/* 3D Road Plane */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 flex justify-center overflow-hidden"
              style={{ perspective: '420px' }}
              aria-hidden="true"
            >
              <div
                className="relative w-[130%] h-[180%] bg-slate-800 border-x-8 border-amber-400/70"
                style={{ transform: 'rotateX(56deg) translateY(-10%)' }}
              >
                {/* Center dashed lane line */}
                <div
                  className={`mx-auto h-full w-2.5 flex flex-col gap-6 ${
                    phase === 'PLAYING' ? 'road-stripes-animate' : ''
                  }`}
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="h-8 w-full rounded-sm bg-amber-300/80 shrink-0" />
                  ))}
                </div>
              </div>
            </div>

            {/* Center Stage Content (Sign Gantry / Ready / Result) */}
            {phase === 'READY' && (
              <div className="relative z-10 max-w-md px-6 text-center space-y-4">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-800 border border-slate-700 shadow-xl">
                  <TrafficSignIcon type="stop" className="h-14 w-14" />
                </div>
                <h2 className="text-2xl font-extrabold text-white">
                  Prove Your Road Safety Mastery
                </h2>
                <p className="text-xs leading-relaxed text-slate-300">
                  6 real traffic signs will appear on the 3D highway. Listen to the prompt and pick the grammatically accurate <strong>must</strong> or <strong>mustn&apos;t</strong> rule. Score <strong>80%+</strong> to earn Mastered status!
                </p>
                <div className="pt-1 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={startDash}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white btn-3d-primary"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Start 3D Road Dash</span>
                  </button>
                </div>
              </div>
            )}

            {phase === 'PLAYING' && (
              <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center">
                {/* 3D Sign Post Gantry */}
                <div className="flex flex-col items-center">
                  <div className="rounded-2xl border-2 border-slate-600 bg-white p-3 shadow-2xl transform transition-transform duration-300 hover:scale-105">
                    <TrafficSignIcon type={scenario.signType} className="h-20 w-20" />
                  </div>
                  <div className="h-8 w-2.5 bg-slate-500 rounded-b-sm" aria-hidden="true" />
                </div>

                {/* 3D Road Progress Bar */}
                <div className="rounded-xl bg-slate-950/85 border border-slate-700 px-5 py-3 max-w-md">
                  <p className="text-sm font-bold text-white">{scenario.situation}</p>
                </div>
              </div>
            )}

            {phase === 'RESULT' && (
              <div className="relative z-10 max-w-md rounded-2xl bg-slate-950/90 border border-slate-700 p-6 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800">
                  {finalAccuracy >= 80 ? (
                    <ShieldCheck className="h-8 w-8 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Award className="h-8 w-8 text-amber-400" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    {finalAccuracy >= 80 ? 'Mastery Verified (Can Do!)' : 'Keep Practicing'}
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-white">
                    {finalAccuracy}% Accuracy · {scoreXp} XP
                  </h2>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                    <p className="text-slate-400">Obligation (Must)</p>
                    <p className="mt-1 font-mono-nums text-base font-bold text-emerald-400">
                      {obAccuracy}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                    <p className="text-slate-400">Prohibition (Mustn&apos;t)</p>
                    <p className="mt-1 font-mono-nums text-base font-bold text-blue-400">
                      {prAccuracy}%
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={startDash}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Play Again
                  </button>
                  <button
                    type="button"
                    onClick={onViewRankings}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white btn-3d-primary"
                  >
                    <span>View Squad Rankings</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Road Lane Progress */}
          <div className="relative z-10 flex items-center justify-between gap-2 text-xs text-slate-400">
            <span>Lane Mastery Track</span>
            <div className="flex flex-1 max-w-xs items-center gap-1.5">
              {ROAD_DASH_SCENARIOS.map((sc, i) => {
                const log = answersLog[i];
                return (
                  <div
                    key={sc.id}
                    className={`h-2 flex-1 rounded-full transition-colors ${
                      log
                        ? log.correct
                          ? 'bg-emerald-400'
                          : 'bg-red-400'
                        : i === index && phase === 'PLAYING'
                        ? 'bg-amber-400'
                        : 'bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Tactile 3D Decision Controls & Native Audio */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Choose the Safe Rule</h2>
                <p className="text-xs text-slate-500">Watch out for &ldquo;must to&rdquo; grammar traps!</p>
              </div>
              <button
                type="button"
                onClick={() => setAutoSpeak((a) => !a)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  autoSpeak
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                Auto-Read: {autoSpeak ? 'ON' : 'OFF'}
              </button>
            </div>

            {phase === 'PLAYING' ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-slate-200">
                  <span className="text-xs font-semibold text-slate-700 capitalize">
                    Rule Type: {scenario.category}
                  </span>
                  <SpeakButton
                    text={scenario.situation}
                    label="Hear Prompt"
                    accent={accent}
                    muted={muted}
                    compact
                  />
                </div>

                <div className="space-y-2.5">
                  {scenario.options.map((opt) => {
                    const chosen = selectedLabel === opt.label;
                    const resolved = selectedLabel !== null;

                    let cardStyle =
                      'border-slate-200 bg-white text-slate-800 hover:border-blue-400 btn-3d-surface';
                    if (resolved && opt.isCorrect) {
                      cardStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                    } else if (resolved && chosen && !opt.isCorrect) {
                      cardStyle = 'border-red-500 bg-red-50 text-red-900';
                    }

                    return (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={resolved}
                        onClick={() => handlePickOption(opt.label, opt.isCorrect)}
                        className={`w-full flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm font-bold transition-all ${cardStyle}`}
                      >
                        <span>{opt.label}</span>
                        {resolved && opt.isCorrect && (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" aria-hidden="true" />
                        )}
                        {resolved && chosen && !opt.isCorrect && (
                          <XCircle className="h-5 w-5 text-red-600 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <p className="text-sm font-bold text-slate-900">How Mastery Is Measured</p>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Distinguishing <strong>must</strong> (obligation) vs <strong>mustn&apos;t</strong> (prohibition).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Avoiding the &ldquo;must to + verb&rdquo; mistake under real-time pressure.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Scoring <strong>80% or higher</strong> marks the student as <strong>Mastered</strong>.</span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-slate-900 p-4 text-white flex items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-semibold text-amber-400">Native Pronunciation Practice</p>
              <p className="text-slate-300 mt-0.5">Hear a model sentence anytime.</p>
            </div>
            <SpeakButton
              text="We must stop at red, and we mustn't speed."
              label="Test Voice"
              accent={accent}
              muted={muted}
              dark
            />
          </div>
        </div>
      </div>
    </div>
  );
};
