import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Gamepad2,
  Lightbulb,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  ACTIVITY_8_SIGNS,
  ActivityId,
  CONSOLIDATION_CCQS,
  EXTRA_TRAFFIC_SIGNS,
  WORD_SEARCH_GRID,
  WORD_SEARCH_TARGETS,
} from '../data/lessonData';
import { TrafficSignIcon } from './TrafficSignIcon';
import { SpeakButton } from './SpeakButton';
import { EnglishAccent } from '../utils/nativeSpeech';
import {
  checkWordSearchSelection,
  getLineCells,
  validateSafetyPoster,
} from '../utils/lessonLogic';
import { playTone } from '../utils/soundFx';

interface ProductionStageProps {
  completedActivities: Partial<Record<ActivityId, number>>;
  foundWords: string[];
  savedPosterSigns: string[];
  savedPosterMessage: string;
  onCompleteActivity: (activityId: ActivityId, xp: number, streakDelta?: number) => void;
  onWordFound: (word: string, totalFoundCount: number) => void;
  onSavePoster: (signs: string[], message: string) => void;
  onGoToMasteryGame: () => void;
  accent: EnglishAccent;
  muted: boolean;
}

type ProdStep = 'signdetective' | 'wordsearch' | 'poster' | 'ccq';

export const ProductionStage: React.FC<ProductionStageProps> = ({
  completedActivities,
  foundWords,
  savedPosterSigns,
  savedPosterMessage,
  onCompleteActivity,
  onWordFound,
  onSavePoster,
  onGoToMasteryGame,
  accent,
  muted,
}) => {
  const [step, setStep] = useState<ProdStep>('signdetective');

  // --- STEP 1: SIGN DETECTIVE ---
  const [signSentences, setSignSentences] = useState<Record<string, string>>({});
  const [signChecked, setSignChecked] = useState(false);

  const handleCheckSigns = () => {
    setSignChecked(true);
    const validCount = ACTIVITY_8_SIGNS.filter((s) => {
      const txt = (signSentences[s.id] ?? '').trim();
      return (
        /\b(must|mustn't|must not)\b/i.test(txt) &&
        !/\b(must|mustn't|must not)\s+to\b/i.test(txt) &&
        txt.split(/\s+/).length >= 3
      );
    }).length;
    const xp = validCount * 30;
    playTone(validCount >= 4 ? 'correct' : 'wrong', muted);
    onCompleteActivity('signdetective', Math.max(xp, 30), validCount >= 4 ? 1 : 0);
  };

  // --- STEP 2: WORD SEARCH ---
  const [startCell, setStartCell] = useState<[number, number] | null>(null);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [hintWord, setHintWord] = useState<string | null>(null);
  const [wsFeedback, setWsFeedback] = useState<string>('');

  const foundCellSet = useMemo(() => {
    const set = new Set<string>();
    for (const w of foundWords) {
      const target = WORD_SEARCH_TARGETS.find((t) => t.word === w);
      if (!target) continue;
      const cells = getLineCells(target.start, target.end);
      if (cells) {
        cells.forEach(([r, c]) => set.add(`${r}-${c}`));
      }
    }
    return set;
  }, [foundWords]);

  const previewCellSet = useMemo(() => {
    const set = new Set<string>();
    if (!startCell) return set;
    set.add(`${startCell[0]}-${startCell[1]}`);
    if (hoverCell) {
      const line = getLineCells(startCell, hoverCell);
      if (line) {
        line.forEach(([r, c]) => set.add(`${r}-${c}`));
      }
    }
    return set;
  }, [startCell, hoverCell]);

  const handleCellClick = (r: number, c: number) => {
    if (!startCell) {
      setStartCell([r, c]);
      setHoverCell([r, c]);
      setWsFeedback('');
      return;
    }

    if (startCell[0] === r && startCell[1] === c) {
      setStartCell(null);
      setHoverCell(null);
      return;
    }

    const match = checkWordSearchSelection(startCell, [r, c]);
    if (match) {
      if (!foundWords.includes(match.word)) {
        const nextCount = foundWords.length + 1;
        onWordFound(match.word, nextCount);
        onCompleteActivity('wordsearch', nextCount * 25, 1);
        playTone(nextCount === WORD_SEARCH_TARGETS.length ? 'badge' : 'correct', muted);
        setWsFeedback(`Found "${match.word}" (+25 XP)!`);
      } else {
        setWsFeedback(`"${match.word}" is already found.`);
      }
    } else {
      playTone('wrong', muted);
      setWsFeedback('Not a target word in a straight line. Pick first and last letter.');
    }
    setStartCell(null);
    setHoverCell(null);
  };

  // --- STEP 3: SAFETY POSTER ---
  const [selectedSigns, setSelectedSigns] = useState<string[]>(
    savedPosterSigns.length > 0 ? savedPosterSigns : ['extra-speed', 'extra-helmet', 'extra-crosswalk']
  );
  const [posterMessage, setPosterMessage] = useState<string>(savedPosterMessage);
  const [posterPublished, setPosterPublished] = useState<boolean>(savedPosterMessage.trim().length > 0);

  const posterValidation = useMemo(
    () => validateSafetyPoster(selectedSigns, posterMessage),
    [selectedSigns, posterMessage]
  );

  const toggleSignSelection = (id: string) => {
    setSelectedSigns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePublishPoster = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posterValidation.isValid) {
      playTone('wrong', muted);
      return;
    }
    setPosterPublished(true);
    onSavePoster(selectedSigns, posterMessage.trim());
    onCompleteActivity('poster', 200, 1);
    playTone('badge', muted);
  };

  // --- STEP 4: CONSOLIDATION CCQ ---
  const [ccqAnswers, setCcqAnswers] = useState<Record<string, string>>({});
  const [ccqChecked, setCcqChecked] = useState(false);

  const handleCcqSubmit = () => {
    if (Object.keys(ccqAnswers).length < CONSOLIDATION_CCQS.length) return;
    setCcqChecked(true);
    const correctCount = CONSOLIDATION_CCQS.filter(
      (q) => ccqAnswers[q.id] === q.correctAnswer
    ).length;
    const xp = correctCount * 30;
    playTone(correctCount >= 3 ? 'badge' : 'wrong', muted);
    onCompleteActivity('ccq', Math.max(xp, 30), correctCount >= 3 ? 1 : 0);
  };

  const steps: { id: ProdStep; label: string; actId: ActivityId }[] = [
    { id: 'signdetective', label: '8. Sign Detective', actId: 'signdetective' },
    { id: 'wordsearch', label: '9. Word Search', actId: 'wordsearch' },
    { id: 'poster', label: '10. Safety Poster', actId: 'poster' },
    { id: 'ccq', label: '11. Consolidation CCQs', actId: 'ccq' },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* Compact Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 xl:flex-row xl:items-center xl:justify-between shrink-0">
        <div>
          <p className="text-xs font-semibold text-blue-600">PPP Stage 3 · Production &amp; Consolidation</p>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            Write Real Traffic Safety Rules
          </h1>
        </div>

        <nav
          aria-label="Production stage steps"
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

      {/* STEP 1: SIGN DETECTIVE */}
      {step === 'signdetective' && (
        <section aria-labelledby="sign-detective-heading" className="flex flex-1 min-h-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto gap-3">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5 shrink-0">
            <div>
              <span className="text-xs font-semibold text-slate-500">Workbook Page 13 · Activity 8</span>
              <h2 id="sign-detective-heading" className="text-lg font-bold text-slate-900">
                Look at the Signs &amp; Write What We Must or Mustn&apos;t Do
              </h2>
            </div>
            <span className="font-mono-nums text-xs font-bold text-amber-600">+150 XP Max</span>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 flex-1 overflow-y-auto pr-1">
            {ACTIVITY_8_SIGNS.map((sign) => {
              const val = signSentences[sign.id] ?? '';
              const hasModal = /\b(must|mustn't|must not)\b/i.test(val);
              const hasToBug = /\b(must|mustn't|must not)\s+to\b/i.test(val);
              return (
                <div
                  key={sign.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 card-3d gap-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 p-1.5 shadow-sm">
                        <TrafficSignIcon type={sign.signType} className="h-11 w-11" />
                      </div>
                      <div>
                        <span className="font-mono-nums text-[11px] font-bold text-slate-500">
                          Sign {sign.label.toUpperCase()}
                        </span>
                        <h3 className="text-xs font-bold text-slate-900">{sign.title}</h3>
                      </div>
                    </div>
                    <SpeakButton
                      text={val.trim() || sign.suggestedAnswer}
                      label="Hear"
                      accent={accent}
                      muted={muted}
                      compact
                    />
                  </div>

                  <div className="space-y-1.5">
                    <input
                      id={`sign-input-${sign.id}`}
                      type="text"
                      aria-label={`Safety sentence for sign ${sign.label}`}
                      value={val}
                      onChange={(e) =>
                        setSignSentences((prev) => ({ ...prev, [sign.id]: e.target.value }))
                      }
                      placeholder="We must / mustn't..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1">
                      {sign.starterOptions.slice(0, 2).map((starter) => (
                        <button
                          key={starter}
                          type="button"
                          onClick={() =>
                            setSignSentences((prev) => ({ ...prev, [sign.id]: starter }))
                          }
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700 text-left"
                        >
                          {starter}
                        </button>
                      ))}
                    </div>
                  </div>

                  {signChecked && (
                    <p
                      className={`text-[11px] font-semibold ${
                        hasModal && !hasToBug ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {hasToBug
                        ? 'Fix: remove "to" after must/mustn\'t.'
                        : hasModal
                        ? `Great! Key: ${sign.suggestedAnswer}`
                        : `Tip: ${sign.suggestedAnswer}`}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={handleCheckSigns}
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white btn-3d-primary"
            >
              Check Sign Rules
            </button>
            <button
              type="button"
              onClick={() => setStep('wordsearch')}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white btn-3d-slate"
            >
              <span>Next: Word Search</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 2: 3D KEYCAP WORD SEARCH */}
      {step === 'wordsearch' && (
        <section aria-labelledby="wordsearch-heading" className="grid flex-1 min-h-0 gap-5 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
              <div>
                <span className="text-xs font-semibold text-slate-500">Lesson Plan · Vocabulary</span>
                <h2 id="wordsearch-heading" className="text-lg font-bold text-slate-900">
                  3D Traffic Word Search Grid
                </h2>
              </div>
              <span className="font-mono-nums text-xs font-bold text-emerald-700">
                {foundWords.length} / {WORD_SEARCH_TARGETS.length} Found
              </span>
            </div>

            <div className="my-2 flex flex-col items-center justify-center">
              <div
                role="grid"
                aria-label="10 by 10 traffic word search grid"
                className="inline-grid grid-cols-10 gap-1 rounded-xl bg-slate-200/80 p-2.5 shadow-inner"
              >
                {WORD_SEARCH_GRID.map((row, rIdx) =>
                  row.map((letter, cIdx) => {
                    const key = `${rIdx}-${cIdx}`;
                    const isFound = foundCellSet.has(key);
                    const isSelected = previewCellSet.has(key);
                    const isAnchor = startCell?.[0] === rIdx && startCell?.[1] === cIdx;

                    return (
                      <button
                        key={key}
                        type="button"
                        data-testid={`ws-cell-${rIdx}-${cIdx}`}
                        aria-label={`Row ${rIdx + 1} Column ${cIdx + 1} letter ${letter}`}
                        onMouseEnter={() => {
                          if (startCell) setHoverCell([rIdx, cIdx]);
                        }}
                        onClick={() => handleCellClick(rIdx, cIdx)}
                        className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg text-xs sm:text-sm font-extrabold transition-all select-none ${
                          isAnchor
                            ? 'bg-blue-600 text-white shadow-[0_2px_0_0_#1e3a8a] translate-y-0.5'
                            : isSelected
                            ? 'bg-blue-200 text-blue-950 shadow-[0_2px_0_0_#93c5fd]'
                            : isFound
                            ? 'bg-emerald-600 text-white shadow-[0_2px_0_0_#065f46]'
                            : 'bg-white text-slate-900 shadow-[0_3px_0_0_#cbd5e1] hover:-translate-y-0.5'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">
                Click the <strong>first</strong> letter then the <strong>last</strong> letter.
              </span>
              {wsFeedback && (
                <span className="font-bold text-blue-700" role="status">
                  {wsFeedback}
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Word Bank (7 Words)</h3>
                <p className="text-xs text-slate-500">Earn +25 XP per word (+175 XP total).</p>
              </div>
              <Search className="h-4 w-4 text-blue-600" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {WORD_SEARCH_TARGETS.map((target) => {
                const found = foundWords.includes(target.word);
                return (
                  <div
                    key={target.word}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold ${
                      found
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900 line-through'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span>{target.word}</span>
                    </span>
                    {found ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    ) : (
                      <div className="flex items-center gap-2">
                        <SpeakButton text={target.word} label="" accent={accent} muted={muted} compact />
                        <button
                          type="button"
                          onClick={() => setHintWord(target.word)}
                          aria-label={`Show hint for ${target.word}`}
                          className="text-[11px] font-semibold text-blue-600 hover:underline"
                        >
                          Hint
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {hintWord && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <Lightbulb className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <strong>Hint for {hintWord}:</strong>{' '}
                  {WORD_SEARCH_TARGETS.find((t) => t.word === hintWord)?.hint}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setStep('poster')}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white btn-3d-slate"
              >
                <span>Next: Safety Poster</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* STEP 3: SAFETY POSTER */}
      {step === 'poster' && (
        <section aria-labelledby="poster-heading" className="grid flex-1 min-h-0 gap-5 lg:grid-cols-12 items-stretch">
          <form
            onSubmit={handlePublishPoster}
            className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto space-y-3"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5">
              <div>
                <span className="text-xs font-semibold text-slate-500">Workbook Page 13 · Activity 9</span>
                <h2 id="poster-heading" className="text-lg font-bold text-slate-900">
                  Create a 3-Sign Traffic Safety Message
                </h2>
              </div>
              <span className="font-mono-nums text-xs font-bold text-amber-600">+200 XP</span>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-800">
                1. Pick at least 3 traffic signs ({selectedSigns.length} selected):
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2.5">
                {EXTRA_TRAFFIC_SIGNS.map((sign) => {
                  const active = selectedSigns.includes(sign.id);
                  return (
                    <button
                      key={sign.id}
                      type="button"
                      onClick={() => toggleSignSelection(sign.id)}
                      className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition-all btn-3d-surface ${
                        active
                          ? 'border-blue-600 bg-blue-50 text-blue-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <TrafficSignIcon type={sign.type} className="h-10 w-10" />
                      <span className="mt-1.5 text-[11px] font-bold leading-tight">{sign.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="safety-poster-textarea" className="block text-xs font-bold text-slate-800">
                2. Write your safety rules using <strong>must</strong> and <strong>mustn&apos;t</strong>:
              </label>
              <textarea
                id="safety-poster-textarea"
                rows={3}
                value={posterMessage}
                onChange={(e) => setPosterMessage(e.target.value)}
                placeholder="Write at least 2 safety sentences using must and mustn't..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPosterMessage(
                      selectedSigns
                        .slice(0, 3)
                        .map((id) => EXTRA_TRAFFIC_SIGNS.find((s) => s.id === id)?.sampleSentence)
                        .filter(Boolean)
                        .join(' ')
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Sparkles className="h-3 w-3 text-blue-600" aria-hidden="true" />
                  <span>Insert Sample Draft</span>
                </button>
                {posterMessage.trim() && (
                  <SpeakButton text={posterMessage} label="Hear Poster" accent={accent} muted={muted} compact />
                )}
              </div>
            </div>

            {!posterValidation.isValid && posterMessage.length > 0 && (
              <ul className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-950">
                {posterValidation.feedback.map((msg) => (
                  <li key={msg}>• {msg}</li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <button
                type="submit"
                disabled={!posterValidation.isValid}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white btn-3d-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{posterPublished ? 'Update Safety Poster' : 'Publish Safety Poster'}</span>
              </button>

              <button
                type="button"
                onClick={() => setStep('ccq')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-blue-600"
              >
                <span>Next: Consolidation CCQs</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>

          {/* 3D Poster Preview Card */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-slate-900 p-5 text-white card-3d-dark overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span className="text-xs font-semibold text-amber-400">3D Safety Poster Preview</span>
              </div>
              {posterPublished && (
                <span className="text-xs font-semibold text-emerald-400">Published (+200 XP)</span>
              )}
            </div>

            <div className="rounded-2xl bg-white p-5 text-slate-900 space-y-4 shadow-2xl transform transition-transform duration-300 hover:scale-[1.01]">
              <div className="text-center border-b border-slate-100 pb-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  Road Safety Guide
                </p>
                <h3 className="mt-0.5 text-base font-extrabold text-slate-900">
                  Follow the Signs, Stay Safe!
                </h3>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 py-1">
                {selectedSigns.length > 0 ? (
                  selectedSigns.map((id) => {
                    const sign = EXTRA_TRAFFIC_SIGNS.find((s) => s.id === id);
                    if (!sign) return null;
                    return (
                      <div key={id} className="flex flex-col items-center gap-1">
                        <TrafficSignIcon type={sign.type} className="h-12 w-12 drop-shadow-md" />
                        <span className="text-[10px] font-bold text-slate-600">{sign.name}</span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-slate-400">Select 3 signs to display them here.</p>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800 min-h-20">
                {posterMessage.trim()
                  ? posterMessage
                  : 'Your safety message with "must" and "mustn\'t" will appear on this poster.'}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* STEP 4: CONSOLIDATION CCQ QUIZ */}
      {step === 'ccq' && (
        <section aria-labelledby="ccq-heading" className="flex flex-1 min-h-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 card-3d overflow-y-auto gap-3">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5 shrink-0">
            <div>
              <span className="text-xs font-semibold text-slate-500">Lesson Plan · Consolidation</span>
              <h2 id="ccq-heading" className="text-lg font-bold text-slate-900">
                Concept-Checking Quiz (CCQs)
              </h2>
            </div>
            <span className="font-mono-nums text-xs font-bold text-amber-600">+120 XP Max</span>
          </div>

          <div className="grid gap-3 md:grid-cols-2 flex-1 overflow-y-auto pr-1">
            {CONSOLIDATION_CCQS.map((q, idx) => {
              const selected = ccqAnswers[q.id];
              const isRight = selected === q.correctAnswer;
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2 card-3d">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      {idx + 1}. {q.question}
                    </p>
                    <SpeakButton text={q.question} label="" accent={accent} muted={muted} compact />
                  </div>
                  <div className="space-y-1.5">
                    {q.options.map((opt) => {
                      const chosen = selected === opt;
                      let style = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100';
                      if (chosen && !ccqChecked) {
                        style = 'border-blue-600 bg-blue-50 text-blue-950';
                      } else if (ccqChecked && opt === q.correctAnswer) {
                        style = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                      } else if (ccqChecked && chosen && !isRight) {
                        style = 'border-red-500 bg-red-50 text-red-900';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setCcqAnswers((prev) => ({ ...prev, [q.id]: opt }))
                          }
                          className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {ccqChecked && (
                    <p className="text-[11px] font-medium text-slate-600">{q.explanation}</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 shrink-0">
            <button
              type="button"
              disabled={Object.keys(ccqAnswers).length < CONSOLIDATION_CCQS.length}
              onClick={handleCcqSubmit}
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white btn-3d-primary disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
            >
              Finish &amp; Score CCQs
            </button>

            <button
              type="button"
              onClick={onGoToMasteryGame}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white btn-3d-slate"
            >
              <Gamepad2 className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <span>Play 3D Mastery Game</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
