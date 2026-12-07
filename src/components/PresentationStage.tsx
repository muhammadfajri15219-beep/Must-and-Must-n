import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Headphones,
  MessageSquare,
  Play,
  XCircle,
} from 'lucide-react';
import {
  CHANT_CHECKS,
  CHANT_STANZAS,
  GRANDMA_STORY,
  ActivityId,
} from '../data/lessonData';
import { TrafficSignIcon } from './TrafficSignIcon';
import { SpeakButton } from './SpeakButton';
import { EnglishAccent } from '../utils/nativeSpeech';
import { playTone } from '../utils/soundFx';

interface PresentationStageProps {
  completedActivities: Partial<Record<ActivityId, number>>;
  onCompleteActivity: (activityId: ActivityId, xp: number, streakDelta?: number) => void;
  onGoToNextStage: () => void;
  accent: EnglishAccent;
  muted: boolean;
}

type PresStep = 'warmer' | 'chant' | 'grammar' | 'reading';

export const PresentationStage: React.FC<PresentationStageProps> = ({
  completedActivities,
  onCompleteActivity,
  onGoToNextStage,
  accent,
  muted,
}) => {
  const [step, setStep] = useState<PresStep>('warmer');

  // Activity 1: Warmer state
  const [warmerWhere, setWarmerWhere] = useState<string | null>(null);
  const [warmerWhy, setWarmerWhy] = useState<string | null>(null);
  const [warmerSubmitted, setWarmerSubmitted] = useState(false);

  // Activity 2 & 3: Traffic Chant state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [chantTime, setChantTime] = useState(0);
  const [playCount, setPlayCount] = useState(0);
  const [chantAnswers, setChantAnswers] = useState<Record<string, string>>({});
  const [chantChecked, setChantChecked] = useState(false);

  // Grammar Concept state
  const [grammarConceptChoice, setGrammarConceptChoice] = useState<'possibilities' | 'obligations' | null>(null);
  const [transformInput, setTransformInput] = useState('');
  const [grammarChecked, setGrammarChecked] = useState(false);

  // Activity 4: Reading state
  const [predictionSelected, setPredictionSelected] = useState<string | null>(null);
  const [readingAnswers, setReadingAnswers] = useState<Record<string, string>>({});
  const [readingChecked, setReadingChecked] = useState(false);

  const steps: { id: PresStep; label: string; actId: ActivityId }[] = [
    { id: 'warmer', label: '1. Warmer & Signs', actId: 'warmer' },
    { id: 'chant', label: '2. Traffic Chant', actId: 'chant' },
    { id: 'grammar', label: '3. Grammar Genius', actId: 'grammar' },
    { id: 'reading', label: '4. Grandma Reading', actId: 'reading' },
  ];

  const handleWarmerCheck = () => {
    if (!warmerWhere || !warmerWhy) return;
    setWarmerSubmitted(true);
    const score =
      (warmerWhere === 'In traffic / on streets and roads' ? 30 : 15) +
      (warmerWhy === 'To display traffic rules and keep everyone safe' ? 30 : 15);
    playTone(score === 60 ? 'correct' : 'wrong', muted);
    onCompleteActivity('warmer', score, score === 60 ? 1 : 0);
  };

  const handleJumpStanza = (startSec: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = startSec;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleChantCheck = () => {
    if (Object.keys(chantAnswers).length < CHANT_CHECKS.length) return;
    setChantChecked(true);
    const correctCount = CHANT_CHECKS.filter(
      (q) => chantAnswers[q.id] === q.correctAnswer
    ).length;
    const xp = correctCount * 35;
    playTone(correctCount >= 3 ? 'correct' : 'wrong', muted);
    onCompleteActivity('chant', Math.max(xp, 35), correctCount >= 3 ? 1 : -1);
  };

  const normalizedTransform = transformInput
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ');
  const isTransformCorrect =
    normalizedTransform === "you mustn't eat during class" ||
    normalizedTransform === 'you must not eat during class';

  const handleGrammarCheck = () => {
    if (!grammarConceptChoice || !transformInput.trim()) return;
    setGrammarChecked(true);
    let xp = 20;
    if (grammarConceptChoice === 'obligations') xp += 40;
    if (isTransformCorrect) xp += 40;
    playTone(xp >= 80 ? 'correct' : 'wrong', muted);
    onCompleteActivity('grammar', xp, xp >= 80 ? 1 : 0);
  };

  const handleReadingCheck = () => {
    if (Object.keys(readingAnswers).length < GRANDMA_STORY.reviewQuestions.length) return;
    setReadingChecked(true);
    const correctCount = GRANDMA_STORY.reviewQuestions.filter(
      (q) => readingAnswers[q.id] === q.correctAnswer
    ).length;
    const xp = correctCount * 40 + (predictionSelected ? 20 : 0);
    playTone(correctCount === 2 ? 'correct' : 'wrong', muted);
    onCompleteActivity('reading', Math.max(xp, 40), correctCount === 2 ? 1 : 0);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* Compact Header + Single-Row Sub-stepper */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 xl:flex-row xl:items-center xl:justify-between shrink-0">
        <div>
          <p className="text-xs font-semibold text-blue-600">PPP Stage 1 · Presentation</p>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            Discovering Rules with Must &amp; Mustn&apos;t
          </h1>
        </div>

        <nav
          aria-label="Presentation stage steps"
          className="flex flex-wrap sm:flex-nowrap items-center gap-1 rounded-xl bg-slate-100 p-1 shrink-0"
        >
          {steps.map((s) => {
            const active = step === s.id;
            const done = (completedActivities[s.actId] ?? 0) > 0;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                {done && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                )}
                <span>{s.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* STEP 1: WARMER */}
      {step === 'warmer' && (
        <section aria-labelledby="warmer-heading" className="grid flex-1 min-h-0 gap-5 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-semibold text-slate-500">Workbook Page 12 · Activity 1</span>
                <h2 id="warmer-heading" className="text-lg font-bold text-slate-900">
                  Look at the signs on the road
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <SpeakButton
                  text="To keep everyone safe on the road, there are rules that people must follow."
                  label="Hear Lead-In"
                  accent={accent}
                  muted={muted}
                  compact
                />
                <span className="font-mono-nums text-xs font-bold text-amber-600">+60 XP</span>
              </div>
            </div>

            <div className="my-4 grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-4 text-center card-3d transition-transform hover:-translate-y-0.5">
                <div className="flex items-center gap-3">
                  <TrafficSignIcon type="yield" className="h-14 w-14 drop-shadow-md" />
                  <TrafficSignIcon type="stop" className="h-14 w-14 drop-shadow-md" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">Directional &amp; Regulatory Signs</p>
                <p className="mt-0.5 text-xs text-slate-600">Found at busy junctions and city intersections.</p>
              </div>

              <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-4 text-center card-3d transition-transform hover:-translate-y-0.5">
                <TrafficSignIcon type="kids" className="h-14 w-14 drop-shadow-md" />
                <p className="mt-3 text-sm font-bold text-slate-900">School &amp; Pedestrian Crossing</p>
                <p className="mt-0.5 text-xs text-slate-600">Alerts drivers when children and families are crossing.</p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 p-4 text-white card-3d-dark">
              <p className="text-xs font-semibold text-amber-400">Teacher Lead-In Prompt</p>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-200">
                &ldquo;So, to keep everyone safe on the road, there are rules that people <strong className="text-white">must</strong> follow. We&apos;ll be using <strong className="text-emerald-400">must</strong> and <strong className="text-red-400">must not (mustn&apos;t)</strong> to talk about these obligations.&rdquo;
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Quick Warm-Up Check</h3>
              <p className="text-xs text-slate-500">Answer both questions from Activity 1 (+60 XP).</p>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-xs font-bold text-slate-800">1. Where can we see these signs?</legend>
              {[
                'In traffic / on streets and roads',
                'Inside a kitchen',
                'Under the ocean',
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setWarmerWhere(opt)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all btn-3d-surface ${
                    warmerWhere === opt
                      ? 'border-blue-600 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="text-xs font-bold text-slate-800">2. Why do we have them there?</legend>
              {[
                'To display traffic rules and keep everyone safe',
                'Only to decorate lampposts',
                'To tell drivers to drive faster',
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setWarmerWhy(opt)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all btn-3d-surface ${
                    warmerWhy === opt
                      ? 'border-blue-600 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </fieldset>

            {warmerSubmitted && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                <strong>Answer Key:</strong> Traffic signs are seen in traffic and display traffic rules.
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={!warmerWhere || !warmerWhy}
                onClick={handleWarmerCheck}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white btn-3d-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
              >
                {warmerSubmitted ? 'Checked (+60 XP)' : 'Check Answers'}
              </button>
              <button
                type="button"
                onClick={() => setStep('chant')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-blue-600"
              >
                <span>Next: Traffic Chant</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* STEP 2: TRAFFIC CHANT */}
      {step === 'chant' && (
        <section aria-labelledby="chant-heading" className="grid flex-1 min-h-0 gap-5 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
              <div>
                <span className="text-xs font-semibold text-slate-500">Workbook Page 12 · Activity 2</span>
                <h2 id="chant-heading" className="text-lg font-bold text-slate-900">
                  Listen and Repeat: Traffic Chant
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Headphones className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Plays: <strong className="font-mono-nums text-slate-900">{playCount}</strong> / 2
              </span>
            </div>

            <div className="overflow-hidden rounded-xl bg-slate-950 card-3d-dark">
              <video
                ref={videoRef}
                controls
                preload="metadata"
                src="/assets/aistudio/Runner_C_A.5_Traffic_chant_1fd0d211.mp4"
                onPlay={() => setPlayCount((c) => c + 1)}
                onTimeUpdate={(e) => setChantTime(e.currentTarget.currentTime)}
                className="max-h-56 w-full object-contain"
              >
                Your browser does not support the video element.
              </video>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {CHANT_STANZAS.map((stanza) => {
                const isActive = chantTime >= stanza.startSec && chantTime < stanza.endSec;
                return (
                  <button
                    key={stanza.id}
                    type="button"
                    onClick={() => handleJumpStanza(stanza.startSec)}
                    className={`rounded-xl border p-3 text-left transition-all btn-3d-surface ${
                      isActive
                        ? 'border-blue-600 bg-blue-50/80'
                        : 'border-slate-200 bg-slate-50/70 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1">
                      <span>Verse {stanza.id}</span>
                      <span className="inline-flex items-center gap-1 text-blue-600">
                        <Play className="h-3 w-3" aria-hidden="true" /> Jump
                      </span>
                    </div>
                    <div className="space-y-0.5 text-xs leading-snug text-slate-800">
                      {stanza.lines.map((line, i) => (
                        <p key={i} className={isActive ? 'font-bold text-slate-950' : ''}>
                          {line}
                        </p>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-500">Workbook Page 12 · Activity 3</span>
                <h3 className="text-base font-bold text-slate-900">What Must or Mustn&apos;t We Do?</h3>
              </div>
              <SpeakButton
                text="We must stop at red. We must wear helmets on our bikes. We mustn't speed."
                label="Hear Rules"
                accent={accent}
                muted={muted}
                compact
              />
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto pr-1">
              {CHANT_CHECKS.map((q, idx) => {
                const selected = chantAnswers[q.id];
                const isRight = selected === q.correctAnswer;
                return (
                  <div key={q.id} className="space-y-1.5">
                    <p className="text-xs font-bold text-slate-800">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-1">
                      {q.options.map((opt) => {
                        const chosen = selected === opt;
                        let style = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                        if (chosen && !chantChecked) {
                          style = 'border-blue-600 bg-blue-50 text-blue-900';
                        } else if (chantChecked && opt === q.correctAnswer) {
                          style = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                        } else if (chantChecked && chosen && !isRight) {
                          style = 'border-red-500 bg-red-50 text-red-900';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setChantAnswers((prev) => ({ ...prev, [q.id]: opt }))
                            }
                            className={`w-full rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 shrink-0">
              <button
                type="button"
                disabled={Object.keys(chantAnswers).length < CHANT_CHECKS.length}
                onClick={handleChantCheck}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white btn-3d-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
              >
                Submit Chant Check
              </button>
              <button
                type="button"
                onClick={() => setStep('grammar')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-blue-600"
              >
                <span>Next: Grammar</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* STEP 3: GRAMMAR GENIUS */}
      {step === 'grammar' && (
        <section aria-labelledby="grammar-heading" className="grid flex-1 min-h-0 gap-5 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-semibold text-slate-500">Workbook Pages 12–13 · Grammar Genius</span>
                <h2 id="grammar-heading" className="text-lg font-bold text-slate-900">
                  Obligation (Must) &amp; Prohibition (Mustn&apos;t)
                </h2>
              </div>
              <SpeakButton
                text="I must stop at the red traffic light. We mustn't be late for class. You must buy a ticket."
                label="Hear Examples"
                accent={accent}
                muted={muted}
                compact
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 card-3d">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <h3 className="text-sm font-bold">MUST · Obligation</h3>
                </div>
                <p className="mt-1.5 text-xs text-emerald-900">
                  Use <strong>must + base verb</strong> for rules you always obey.
                </p>
                <ul className="mt-2.5 space-y-1 text-xs font-medium text-emerald-950">
                  <li>• I <strong>must do</strong> my homework.</li>
                  <li>• I <strong>must stop</strong> at the red light.</li>
                  <li>• You <strong>must buy</strong> a ticket.</li>
                </ul>
              </div>

              <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 card-3d">
                <div className="flex items-center gap-2 text-red-800">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <h3 className="text-sm font-bold">MUSTN&apos;T · Prohibition</h3>
                </div>
                <p className="mt-1.5 text-xs text-red-900">
                  Use <strong>mustn&apos;t + base verb</strong> for things not allowed.
                </p>
                <ul className="mt-2.5 space-y-1 text-xs font-medium text-red-950">
                  <li>• We <strong>mustn&apos;t be</strong> late for class.</li>
                  <li>• You <strong>mustn&apos;t turn</strong> left here.</li>
                  <li>• You <strong>mustn&apos;t stand</strong> up on the bus.</li>
                </ul>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 p-4 text-white card-3d-dark">
              <p className="text-xs font-semibold text-amber-400">The Right Way · No &ldquo;to&rdquo; after Must</p>
              <p className="mt-1 text-xs text-slate-200">
                Always use the <strong>infinitive without to</strong> after <code>must</code> and <code>mustn&apos;t</code>.
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2 text-xs">
                <div className="rounded-lg bg-red-950/70 border border-red-500/40 px-3 py-2 text-red-200">
                  Incorrect: We must <strong>to pay</strong> attention.
                </div>
                <div className="rounded-lg bg-emerald-950/70 border border-emerald-500/40 px-3 py-2 text-emerald-200">
                  Correct: We <strong>must wear</strong> our uniform.
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Grammar Discovery Challenge</h3>
              <p className="text-xs text-slate-500">Complete the workbook rule &amp; rewrite (+100 XP).</p>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-800">
                  1. Must and mustn&apos;t are used to talk about...
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  {(['possibilities', 'obligations'] as const).map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => setGrammarConceptChoice(choice)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold capitalize transition-all btn-3d-surface ${
                        grammarConceptChoice === choice
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
                {grammarChecked && (
                  <p
                    className={`mt-1.5 text-xs font-semibold ${
                      grammarConceptChoice === 'obligations' ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {grammarConceptChoice === 'obligations'
                      ? 'Correct! They express obligations and prohibitions.'
                      : 'Answer: obligations (and prohibitions).'}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="grammar-transform-input" className="block text-xs font-bold text-slate-800">
                  2. Rewrite using <strong>mustn&apos;t</strong>: &ldquo;You should not eat during class.&rdquo;
                </label>
                <input
                  id="grammar-transform-input"
                  type="text"
                  value={transformInput}
                  onChange={(e) => setTransformInput(e.target.value)}
                  placeholder="Type: You mustn't..."
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                {grammarChecked && (
                  <p
                    className={`mt-1.5 text-xs font-semibold ${
                      isTransformCorrect ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {isTransformCorrect
                      ? 'Spot on! "You mustn\'t eat during class."'
                      : 'Model answer: "You mustn\'t eat during class."'}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={!grammarConceptChoice || !transformInput.trim()}
                onClick={handleGrammarCheck}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white btn-3d-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
              >
                Verify Grammar
              </button>
              <button
                type="button"
                onClick={() => setStep('reading')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-blue-600"
              >
                <span>Next: Reading</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* STEP 4: READING */}
      {step === 'reading' && (
        <section aria-labelledby="reading-heading" className="grid flex-1 min-h-0 gap-5 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-semibold text-slate-500">Workbook Page 12 · Activity 4</span>
                <h2 id="reading-heading" className="text-lg font-bold text-slate-900">
                  {GRANDMA_STORY.title}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <SpeakButton
                  text={GRANDMA_STORY.paragraphs.join(' ')}
                  label="Read Aloud"
                  accent={accent}
                  muted={muted}
                  compact
                />
                <BookOpen className="h-4 w-4 text-blue-600" aria-hidden="true" />
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-xs sm:text-sm leading-relaxed text-slate-800">
              {GRANDMA_STORY.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <MessageSquare className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Discussion: &ldquo;Do you have any safety tips from your grandparents?&rdquo;</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Pre-Reading &amp; Comprehension</h3>
              <p className="text-xs text-slate-500">Answer the prediction and review questions (+100 XP).</p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold text-slate-800">
                Prediction: What kind of tips might grandma give?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {['Safety rules for a trip', 'Cooking recipes', 'Video game cheats'].map((tip) => (
                  <button
                    key={tip}
                    type="button"
                    onClick={() => setPredictionSelected(tip)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all btn-3d-surface ${
                      predictionSelected === tip
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {tip}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 flex-1">
              {GRANDMA_STORY.reviewQuestions.map((q, idx) => {
                const selected = readingAnswers[q.id];
                return (
                  <div key={q.id} className="space-y-1.5">
                    <p className="text-xs font-bold text-slate-800">
                      {idx + 1}. {q.question}
                    </p>
                    <div className="space-y-1">
                      {q.options.map((opt) => {
                        const chosen = selected === opt;
                        let style = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                        if (chosen && !readingChecked) {
                          style = 'border-blue-600 bg-blue-50 text-blue-900';
                        } else if (readingChecked && opt === q.correctAnswer) {
                          style = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                        } else if (readingChecked && chosen && opt !== q.correctAnswer) {
                          style = 'border-red-500 bg-red-50 text-red-900';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setReadingAnswers((prev) => ({ ...prev, [q.id]: opt }))
                            }
                            className={`w-full rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={Object.keys(readingAnswers).length < GRANDMA_STORY.reviewQuestions.length}
                onClick={handleReadingCheck}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white btn-3d-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
              >
                Complete Presentation
              </button>

              <button
                type="button"
                onClick={onGoToNextStage}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white btn-3d-slate"
              >
                <span>Go to Practice</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
