import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  FlipHorizontal2,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  ActivityId,
  BUZZER_QUESTIONS,
  GAP_FILL_ITEMS,
  TRASHKETBALL_QUESTIONS,
} from '../data/lessonData';
import { SpeakButton } from './SpeakButton';
import { EnglishAccent, speakNativeEnglish } from '../utils/nativeSpeech';
import { playTone } from '../utils/soundFx';

interface PracticeStageProps {
  completedActivities: Partial<Record<ActivityId, number>>;
  onCompleteActivity: (activityId: ActivityId, xp: number, streakDelta?: number) => void;
  onIncrementShot: () => void;
  onGoToNextStage: () => void;
  accent: EnglishAccent;
  muted: boolean;
}

type PracticeGame = 'trashketball' | 'buzzer' | 'gapfill';

export const PracticeStage: React.FC<PracticeStageProps> = ({
  completedActivities,
  onCompleteActivity,
  onIncrementShot,
  onGoToNextStage,
  accent,
  muted,
}) => {
  const [game, setGame] = useState<PracticeGame>('trashketball');

  // --- GAME 1: TRASHKETBALL ---
  const [tkIndex, setTkIndex] = useState(0);
  const [tkChoice, setTkChoice] = useState<boolean | null>(null);
  const [tkReason, setTkReason] = useState<string | null>(null);
  const [tkAimPos, setTkAimPos] = useState(50);
  const [tkShotState, setTkShotState] = useState<'idle' | 'shooting' | 'resolved'>('idle');
  const [tkShotResult, setTkShotResult] = useState<{
    accurate: boolean;
    reasonOk: boolean;
    swish: boolean;
    xpEarned: number;
  } | null>(null);
  const [tkTotalXp, setTkTotalXp] = useState(0);
  const [tkShotsMade, setTkShotsMade] = useState(0);
  const [tkFinished, setTkFinished] = useState(false);

  useEffect(() => {
    if (game !== 'trashketball' || tkShotState !== 'idle' || tkFinished) return;
    let frame = 0;
    const timer = window.setInterval(() => {
      frame += 1;
      const pos = Math.round(50 + 44 * Math.sin(frame * 0.16));
      setTkAimPos(pos);
    }, 35);
    return () => window.clearInterval(timer);
  }, [game, tkShotState, tkFinished]);

  const currentTk = TRASHKETBALL_QUESTIONS[tkIndex];

  const handleTrashketballShoot = () => {
    if (tkChoice === null || !tkReason || tkShotState !== 'idle') return;
    setTkShotState('shooting');

    const accurate = tkChoice === currentTk.isTrue;
    const reasonOk = tkReason === currentTk.correctReason;
    const swish = tkAimPos >= 25 && tkAimPos <= 75;
    const xpEarned = (accurate ? 40 : 10) + (reasonOk ? 10 : 0) + (swish ? 10 : 0);

    window.setTimeout(() => {
      setTkShotState('resolved');
      setTkShotResult({ accurate, reasonOk, swish, xpEarned });
      const nextTotal = tkTotalXp + xpEarned;
      setTkTotalXp(nextTotal);
      if (swish) {
        setTkShotsMade((s) => s + 1);
        onIncrementShot();
      }
      playTone(accurate && swish ? 'swish' : accurate ? 'correct' : 'wrong', muted);
      onCompleteActivity('trashketball', nextTotal, accurate ? 1 : -1);
    }, 400);
  };

  const handleNextTk = () => {
    if (tkIndex + 1 < TRASHKETBALL_QUESTIONS.length) {
      setTkIndex((i) => i + 1);
      setTkChoice(null);
      setTkReason(null);
      setTkShotState('idle');
      setTkShotResult(null);
    } else {
      setTkFinished(true);
    }
  };

  const resetTrashketball = () => {
    setTkIndex(0);
    setTkChoice(null);
    setTkReason(null);
    setTkShotState('idle');
    setTkShotResult(null);
    setTkTotalXp(0);
    setTkShotsMade(0);
    setTkFinished(false);
  };

  // --- GAME 2: BUZZER FLASHCARDS (With 3D Flip) ---
  const [bzIndex, setBzIndex] = useState(0);
  const [bzBuzzed, setBzBuzzed] = useState(false);
  const [bzClassChoice, setBzClassChoice] = useState<'correct' | 'incorrect' | null>(null);
  const [bzFixChoice, setBzFixChoice] = useState<string | null>(null);
  const [bzFlipped, setBzFlipped] = useState(false);
  const [bzScore, setBzScore] = useState(0);
  const [bzFinished, setBzFinished] = useState(false);

  const currentBz = BUZZER_QUESTIONS[bzIndex];

  const handleBuzzIn = () => {
    if (bzBuzzed || bzFinished) return;
    setBzBuzzed(true);
    playTone('buzzer', muted);
  };

  const handleFlipCard = () => {
    if (!bzClassChoice) return;
    if (bzClassChoice === 'incorrect' && !bzFixChoice) return;
    setBzFlipped(true);

    const classOk = (bzClassChoice === 'correct') === currentBz.isCorrect;
    const fixOk = currentBz.isCorrect || bzFixChoice === currentBz.correctedSentence;
    const cardXp = classOk && fixOk ? 50 : classOk ? 30 : 15;
    const nextScore = bzScore + cardXp;
    setBzScore(nextScore);
    playTone(classOk && fixOk ? 'correct' : 'wrong', muted);
    if (!muted) {
      speakNativeEnglish(currentBz.correctedSentence, { accent, muted });
    }
    onCompleteActivity('buzzer', nextScore, classOk && fixOk ? 1 : -1);
  };

  const handleNextBz = () => {
    if (bzIndex + 1 < BUZZER_QUESTIONS.length) {
      setBzIndex((i) => i + 1);
      setBzBuzzed(false);
      setBzClassChoice(null);
      setBzFixChoice(null);
      setBzFlipped(false);
    } else {
      setBzFinished(true);
    }
  };

  const resetBuzzer = () => {
    setBzIndex(0);
    setBzBuzzed(false);
    setBzClassChoice(null);
    setBzFixChoice(null);
    setBzFlipped(false);
    setBzScore(0);
    setBzFinished(false);
  };

  // --- GAME 3: GAP FILL SPRINT ---
  const [gapAnswers, setGapAnswers] = useState<Record<string, 'must' | "mustn't">>({});
  const [gapChecked, setGapChecked] = useState(false);

  const handleGapCheck = () => {
    if (Object.keys(gapAnswers).length < GAP_FILL_ITEMS.length) return;
    setGapChecked(true);
    const correctCount = GAP_FILL_ITEMS.filter((g) => gapAnswers[g.id] === g.answer).length;
    const xp = correctCount * 30;
    playTone(correctCount >= 4 ? 'correct' : 'wrong', muted);
    onCompleteActivity('gapfill', Math.max(xp, 30), correctCount >= 4 ? 1 : 0);
  };

  const games: { id: PracticeGame; label: string; actId: ActivityId }[] = [
    { id: 'trashketball', label: '5. Trashketball Arena', actId: 'trashketball' },
    { id: 'buzzer', label: '6. Buzzer Flashcards', actId: 'buzzer' },
    { id: 'gapfill', label: "7. Must / Mustn't Sprint", actId: 'gapfill' },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* Compact Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 xl:flex-row xl:items-center xl:justify-between shrink-0">
        <div>
          <p className="text-xs font-semibold text-blue-600">PPP Stage 2 · Practice</p>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            Gamified Grammar &amp; Comprehension Arena
          </h1>
        </div>

        <nav
          aria-label="Practice stage games"
          className="flex flex-wrap sm:flex-nowrap items-center gap-1 rounded-xl bg-slate-100 p-1 shrink-0"
        >
          {games.map((g) => {
            const active = game === g.id;
            const done = (completedActivities[g.actId] ?? 0) > 0;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGame(g.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                {done && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                )}
                <span>{g.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* GAME 1: TRASHKETBALL ARENA */}
      {game === 'trashketball' && (
        <section aria-labelledby="trashketball-heading" className="grid flex-1 min-h-0 gap-5 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl bg-slate-900 p-5 text-white card-3d-dark overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-semibold text-amber-400">Workbook Page 13 · Activity 5</span>
                <h2 id="trashketball-heading" className="text-lg font-bold">
                  Trashketball: True or False Bins
                </h2>
              </div>
              <div className="flex items-center gap-4 font-mono-nums text-xs">
                <span>Q {tkIndex + 1}/5</span>
                <span className="text-amber-400">Swishes {tkShotsMade}</span>
                <span className="text-emerald-400">{tkTotalXp} XP</span>
              </div>
            </div>

            {!tkFinished ? (
              <div className="my-3 flex flex-1 flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-800/90 border border-slate-700 p-4">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400">
                      Statement {currentTk.label.toUpperCase()}
                    </p>
                    <p className="mt-0.5 text-base font-bold text-white leading-snug">
                      &ldquo;{currentTk.statement}&rdquo;
                    </p>
                  </div>
                  <SpeakButton
                    text={currentTk.statement}
                    label="Listen"
                    accent={accent}
                    muted={muted}
                    compact
                    dark
                  />
                </div>

                {/* 3D Trash Bins with perspective rim */}
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    disabled={tkShotState !== 'idle'}
                    onClick={() => setTkChoice(true)}
                    aria-label="Choose TRUE bin"
                    className={`flex flex-col items-center rounded-2xl border-2 p-4 transition-all ${
                      tkChoice === true
                        ? 'border-emerald-400 bg-emerald-950/60 shadow-[0_6px_0_0_#064e3b] -translate-y-0.5'
                        : 'border-slate-700 bg-slate-800/60 shadow-[0_4px_0_0_#020617] hover:border-emerald-500/60'
                    }`}
                  >
                    <div className="h-3 w-24 rounded-full bg-emerald-400 shadow-inner mb-2" aria-hidden="true" />
                    <div className="flex h-16 w-20 items-center justify-center rounded-b-xl border-2 border-t-0 border-emerald-400/70 bg-slate-900/90">
                      {tkShotState !== 'idle' && tkChoice === true ? (
                        <div
                          className={`h-8 w-8 rounded-full bg-amber-500 border-2 border-amber-200 shadow-lg transition-transform duration-300 ${
                            tkShotState === 'shooting' ? '-translate-y-7 scale-110' : 'translate-y-1 scale-90'
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="text-xs font-bold tracking-wider text-emerald-300">BIN A</span>
                      )}
                    </div>
                    <span className="mt-2.5 text-sm font-extrabold text-emerald-300">TRUE</span>
                  </button>

                  <button
                    type="button"
                    disabled={tkShotState !== 'idle'}
                    onClick={() => setTkChoice(false)}
                    aria-label="Choose FALSE bin"
                    className={`flex flex-col items-center rounded-2xl border-2 p-4 transition-all ${
                      tkChoice === false
                        ? 'border-red-400 bg-red-950/60 shadow-[0_6px_0_0_#7f1d1d] -translate-y-0.5'
                        : 'border-slate-700 bg-slate-800/60 shadow-[0_4px_0_0_#020617] hover:border-red-500/60'
                    }`}
                  >
                    <div className="h-3 w-24 rounded-full bg-red-400 shadow-inner mb-2" aria-hidden="true" />
                    <div className="flex h-16 w-20 items-center justify-center rounded-b-xl border-2 border-t-0 border-red-400/70 bg-slate-900/90">
                      {tkShotState !== 'idle' && tkChoice === false ? (
                        <div
                          className={`h-8 w-8 rounded-full bg-amber-500 border-2 border-amber-200 shadow-lg transition-transform duration-300 ${
                            tkShotState === 'shooting' ? '-translate-y-7 scale-110' : 'translate-y-1 scale-90'
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="text-xs font-bold tracking-wider text-red-300">BIN B</span>
                      )}
                    </div>
                    <span className="mt-2.5 text-sm font-extrabold text-red-300">FALSE</span>
                  </button>
                </div>

                <div className="rounded-xl bg-slate-800/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                      Aim Meter (Green center = +10 Bonus XP)
                    </span>
                    <span className="font-mono-nums text-amber-300">{tkAimPos}%</span>
                  </div>
                  <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-950">
                    <div
                      className="absolute inset-y-0 left-1/4 w-1/2 bg-emerald-500/35 border-x border-emerald-400/60"
                      aria-hidden="true"
                    />
                    <div
                      className="absolute top-0.5 bottom-0.5 w-3 -ml-1.5 rounded-full bg-amber-400"
                      style={{ left: `${tkAimPos}%` }}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="my-auto rounded-xl bg-slate-800/80 p-6 text-center space-y-4">
                <Trophy className="mx-auto h-10 w-10 text-amber-400" aria-hidden="true" />
                <h3 className="text-xl font-extrabold">Trashketball Round Complete</h3>
                <p className="text-sm text-slate-300">
                  Earned <strong className="font-mono-nums text-emerald-400">{tkTotalXp} XP</strong> ·{' '}
                  <strong className="font-mono-nums text-amber-400">{tkShotsMade}/5</strong> bonus shots.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetTrashketball}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Play Again
                  </button>
                  <button
                    type="button"
                    onClick={() => setGame('buzzer')}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white btn-3d-primary"
                  >
                    <span>Next: Buzzer Flashcards</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Step 2 · State Reason &amp; Shoot</h3>
              <p className="text-xs text-slate-500">Pick why it is True/False, then throw the ball.</p>
            </div>

            {!tkFinished ? (
              <>
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">Supporting Reason</p>
                  {currentTk.reasonOptions.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      disabled={tkShotState !== 'idle'}
                      onClick={() => setTkReason(reason)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all btn-3d-surface ${
                        tkReason === reason
                          ? 'border-blue-600 bg-blue-50 text-blue-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>

                {tkShotResult && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs ${
                      tkShotResult.accurate
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                        : 'border-red-200 bg-red-50 text-red-950'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        {tkShotResult.accurate ? 'Accurate Call!' : `Answer: ${currentTk.isTrue ? 'TRUE' : 'FALSE'}`}
                      </span>
                      <span className="font-mono-nums">+{tkShotResult.xpEarned} XP</span>
                    </div>
                    <p className="mt-1">
                      {tkShotResult.swish ? 'Swish! Bonus shot made (+10 XP).' : 'Missed rim bonus.'}
                    </p>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  {tkShotState !== 'resolved' ? (
                    <button
                      type="button"
                      disabled={tkChoice === null || !tkReason || tkShotState === 'shooting'}
                      onClick={handleTrashketballShoot}
                      className="w-full rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white btn-3d-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
                    >
                      {tkShotState === 'shooting' ? 'Throwing Ball...' : 'Throw Ball into Bin'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextTk}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white btn-3d-slate"
                    >
                      <span>{tkIndex + 1 < TRASHKETBALL_QUESTIONS.length ? 'Next Statement' : 'Finish Trashketball'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-600">
                Ready for the Buzzer Flashcard Duel!
              </p>
            )}
          </div>
        </section>
      )}

      {/* GAME 2: BUZZER FLASHCARD DUEL (TRUE 3D FLIP) */}
      {game === 'buzzer' && (
        <section aria-labelledby="buzzer-heading" className="grid flex-1 min-h-0 gap-5 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl bg-slate-900 p-5 text-white card-3d-dark overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-semibold text-amber-400">Workbook Page 13 · Activity 6</span>
                <h2 id="buzzer-heading" className="text-lg font-bold">
                  3D Grammar Buzzer Flashcards
                </h2>
              </div>
              <div className="flex items-center gap-4 font-mono-nums text-xs">
                <span>Card {bzIndex + 1}/5</span>
                <span className="text-emerald-400">{bzScore} XP</span>
              </div>
            </div>

            {!bzFinished ? (
              <div className="my-auto space-y-5 py-3">
                {/* 3D Flip Container */}
                <div className="perspective-1000">
                  <div
                    className={`relative min-h-48 w-full transition-transform duration-500 preserve-3d ${
                      bzFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Front Face */}
                    <div className="backface-hidden rounded-2xl border-2 border-slate-700 bg-slate-800 p-6 space-y-3 shadow-xl">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                        <span>Flashcard {currentBz.label.toUpperCase()} · Front</span>
                        <SpeakButton
                          text={currentBz.sentence}
                          label="Hear Sentence"
                          accent={accent}
                          muted={muted}
                          compact
                          dark
                        />
                      </div>
                      <p className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                        &ldquo;{currentBz.sentence}&rdquo;
                      </p>
                      <p className="text-xs text-slate-400">
                        {bzBuzzed ? 'Buzzed In — choose Correct or Incorrect on the right.' : 'Press the 3D Buzzer below to answer!'}
                      </p>
                    </div>

                    {/* Back Face */}
                    <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-2xl border-2 border-emerald-400/60 bg-slate-800 p-6 space-y-3 shadow-xl">
                      <div className="flex items-center justify-between text-xs font-semibold text-emerald-400">
                        <span>Answer Key · {currentBz.isCorrect ? 'Correct (C)' : 'Incorrect (I)'}</span>
                        <SpeakButton
                          text={currentBz.correctedSentence}
                          label="Hear Correct"
                          accent={accent}
                          muted={muted}
                          compact
                          dark
                        />
                      </div>
                      <p className="text-lg sm:text-xl font-bold text-emerald-300 leading-relaxed">
                        &ldquo;{currentBz.correctedSentence}&rdquo;
                      </p>
                      <p className="text-xs text-slate-200">{currentBz.grammarTip}</p>
                    </div>
                  </div>
                </div>

                {!bzBuzzed && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={handleBuzzIn}
                      className="flex items-center gap-3 rounded-2xl bg-red-600 px-8 py-3.5 text-sm font-extrabold text-white shadow-[0_6px_0_0_#991b1b] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_0_#991b1b]"
                    >
                      <BellRing className="h-5 w-5" aria-hidden="true" />
                      <span>Press Buzzer to Answer!</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="my-auto rounded-xl bg-slate-800/80 p-6 text-center space-y-4">
                <Trophy className="mx-auto h-10 w-10 text-amber-400" aria-hidden="true" />
                <h3 className="text-xl font-extrabold">Buzzer Duel Complete</h3>
                <p className="text-sm text-slate-300">
                  Earned <strong className="font-mono-nums text-emerald-400">{bzScore} XP</strong>
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetBuzzer}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Replay
                  </button>
                  <button
                    type="button"
                    onClick={() => setGame('gapfill')}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white btn-3d-primary"
                  >
                    <span>Next: Gap Sprint</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Identify &amp; Fix</h3>
              <p className="text-xs text-slate-500">Buzz in first, classify, fix errors, then flip in 3D.</p>
            </div>

            {!bzFinished && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={!bzBuzzed || bzFlipped}
                    onClick={() => {
                      setBzClassChoice('correct');
                      setBzFixChoice(null);
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition-all btn-3d-surface disabled:opacity-50 ${
                      bzClassChoice === 'correct'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Correct (C)</span>
                  </button>
                  <button
                    type="button"
                    disabled={!bzBuzzed || bzFlipped}
                    onClick={() => setBzClassChoice('incorrect')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition-all btn-3d-surface disabled:opacity-50 ${
                      bzClassChoice === 'incorrect'
                        ? 'border-red-600 bg-red-50 text-red-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
                    <span>Incorrect (I)</span>
                  </button>
                </div>

                {bzClassChoice === 'incorrect' && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-700">Pick the corrected sentence:</p>
                    {currentBz.correctionChoices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        disabled={bzFlipped}
                        onClick={() => setBzFixChoice(choice)}
                        className={`w-full rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-all btn-3d-surface ${
                          bzFixChoice === choice
                            ? 'border-blue-600 bg-blue-50 text-blue-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  {!bzFlipped ? (
                    <button
                      type="button"
                      disabled={
                        !bzBuzzed ||
                        !bzClassChoice ||
                        (bzClassChoice === 'incorrect' && !bzFixChoice)
                      }
                      onClick={handleFlipCard}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white btn-3d-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
                    >
                      <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" />
                      <span>Flip Flashcard</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextBz}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white btn-3d-slate"
                    >
                      <span>{bzIndex + 1 < BUZZER_QUESTIONS.length ? 'Next Flashcard' : 'Finish Duel'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* GAME 3: GAP FILL SPRINT */}
      {game === 'gapfill' && (
        <section aria-labelledby="gapfill-heading" className="flex flex-1 min-h-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto gap-3">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 shrink-0">
            <div>
              <span className="text-xs font-semibold text-slate-500">Workbook Page 13 · Activity 7</span>
              <h2 id="gapfill-heading" className="text-lg font-bold text-slate-900">
                Fill in the Gaps with Must or Mustn&apos;t
              </h2>
            </div>
            <span className="font-mono-nums text-xs font-bold text-amber-600">+150 XP Max</span>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto pr-1">
            {GAP_FILL_ITEMS.map((item) => {
              const selected = gapAnswers[item.id];
              const isCorrect = selected === item.answer;
              const fullSentence = `${item.before} ${selected ?? item.answer} ${item.after}`;
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900">
                      <span className="font-mono-nums font-bold text-slate-500 mr-2">{item.label}.</span>
                      {item.before}{' '}
                      <span className="inline-block min-w-16 border-b-2 border-slate-400 px-1.5 text-center font-bold text-blue-700">
                        {selected ?? '____'}
                      </span>{' '}
                      {item.after}
                    </p>
                    {gapChecked && (
                      <p className={`text-[11px] font-semibold ${isCorrect ? 'text-emerald-700' : 'text-red-600'}`}>
                        {isCorrect ? 'Correct! ' : `Answer: ${item.answer}. `}
                        {item.reason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <SpeakButton text={fullSentence} label="Hear" accent={accent} muted={muted} compact />
                    {(['must', "mustn't"] as const).map((modal) => {
                      const active = selected === modal;
                      return (
                        <button
                          key={modal}
                          type="button"
                          onClick={() =>
                            setGapAnswers((prev) => ({ ...prev, [item.id]: modal }))
                          }
                          className={`rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-all btn-3d-surface ${
                            active
                              ? modal === 'must'
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-red-600 bg-red-600 text-white'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {modal}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 shrink-0">
            <button
              type="button"
              disabled={Object.keys(gapAnswers).length < GAP_FILL_ITEMS.length}
              onClick={handleGapCheck}
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white btn-3d-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
            >
              Check All 5 Gaps
            </button>

            <button
              type="button"
              onClick={onGoToNextStage}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white btn-3d-slate"
            >
              <span>Continue to Production</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
