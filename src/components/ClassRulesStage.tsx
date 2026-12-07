import React from 'react';
import { ArrowRight, Ban, CheckCircle2, MessageSquareQuote, ShieldCheck } from 'lucide-react';
import { CLASSROOM_RULES, ClassRuleItem } from '../data/lessonData';
import { EnglishAccent, speakNativeEnglish } from '../utils/nativeSpeech';
import { playTone } from '../utils/soundFx';
import { SpeakButton } from './SpeakButton';

interface ClassRulesStageProps {
  pledgedRules: string[];
  onPledgeRule: (ruleId: string) => void;
  onStartPresentation: () => void;
  accent: EnglishAccent;
  muted: boolean;
}

const RULE_SCENARIOS: Record<ClassRuleItem['id'], { cueLabel: string; cueText: string; goalTag: string }> = {
  'speak-english': {
    cueLabel: 'Squad Action Cue',
    cueText: 'Ask questions, help teammates, and answer activities completely in English.',
    goalTag: '100% English Zone',
  },
  'raise-hand': {
    cueLabel: 'Squad Action Cue',
    cueText: 'Raise your hand high and wait calmly until the teacher calls your squad.',
    goalTag: 'Respect Turn-Taking',
  },
  'stay-calm': {
    cueLabel: 'Squad Action Cue',
    cueText: 'Keep voices soft when working in pairs so everyone hears native audio clearly.',
    goalTag: 'Focused & Safe',
  },
};

const ClassRuleIllustration: React.FC<{ id: ClassRuleItem['id'] }> = ({ id }) => {
  if (id === 'speak-english') {
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16 shrink-0 drop-shadow-md" aria-hidden="true">
        <defs>
          <linearGradient id="cr-blue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
        <rect x="8" y="12" width="54" height="42" rx="14" fill="url(#cr-blue)" />
        <path d="M20 54 L17 66 L32 54 Z" fill="#1d4ed8" />
        <text
          x="35"
          y="40"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="20"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          EN
        </text>
        <circle cx="65" cy="22" r="7" fill="#10b981" stroke="#ffffff" strokeWidth="2.5" />
      </svg>
    );
  }

  if (id === 'raise-hand') {
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16 shrink-0 drop-shadow-md" aria-hidden="true">
        <circle cx="40" cy="40" r="32" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
        <path
          d="M30 43 V26 a3 3 0 0 1 6 0 v12 M36 38 V20 a3 3 0 0 1 6 0 v18 M42 38 V22 a3 3 0 0 1 6 0 v17 M48 40 V30 a3 3 0 0 1 6 0 v18 c0 9-6 15-15 15 s-15-6-15-15 v-5 a3 3 0 0 1 6-2 z"
          fill="#f59e0b"
          stroke="#92400e"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M18 20 L23 25 M62 20 L57 25 M40 8 V13" stroke="#d97706" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" className="h-16 w-16 shrink-0 drop-shadow-md" aria-hidden="true">
      <path
        d="M40 9 L65 19 V39 C65 55 54 65 40 71 C26 65 15 55 15 39 V19 Z"
        fill="#d1fae5"
        stroke="#059669"
        strokeWidth="3"
      />
      <path
        d="M26 43 C31 34, 36 52, 41 42 C46 33, 50 48, 54 40"
        fill="none"
        stroke="#047857"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="40" cy="26" r="4" fill="#059669" />
    </svg>
  );
};

export const ClassRulesStage: React.FC<ClassRulesStageProps> = ({
  pledgedRules,
  onPledgeRule,
  onStartPresentation,
  accent,
  muted,
}) => {
  const pledgedCount = CLASSROOM_RULES.filter((r) => pledgedRules.includes(r.id)).length;
  const allPledged = pledgedCount === CLASSROOM_RULES.length;

  const handlePledge = (rule: ClassRuleItem) => {
    const already = pledgedRules.includes(rule.id);
    if (already) return;
    onPledgeRule(rule.id);
    playTone('correct', muted);
    if (pledgedCount + 1 === CLASSROOM_RULES.length) {
      speakNativeEnglish(
        'Great job! Your squad pledged to speak English, raise hands, and stay calm in class.',
        { accent, muted }
      );
    } else {
      speakNativeEnglish(rule.mustRule, { accent, muted });
    }
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col justify-between gap-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 card-3d shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-amber-400 shrink-0">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
              Classroom Rules · Ready to Learn
            </h1>
            <p className="text-xs text-slate-600">
              Practice <strong className="text-emerald-700">must</strong> &amp;{' '}
              <strong className="text-red-600">mustn&apos;t</strong> by listening to our native speaker and pledging all 3 class agreements.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
            <span className="font-mono-nums text-blue-700">{pledgedCount}</span> / 3 Pledged
            <span className="mx-1.5 text-slate-300">|</span>
            <span className="font-mono-nums text-amber-600">+{pledgedCount * 20} XP</span>
          </div>

          <button
            type="button"
            onClick={onStartPresentation}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white btn-3d-primary whitespace-nowrap shrink-0"
          >
            <span>{allPledged ? 'Start Lesson: Presentation' : 'Go to Presentation'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 3 Tactile 3D Classroom Rule Cards */}
      <div className="grid flex-1 min-h-0 gap-5 lg:grid-cols-3 items-stretch">
        {CLASSROOM_RULES.map((rule) => {
          const isPledged = pledgedRules.includes(rule.id);
          const scenario = RULE_SCENARIOS[rule.id];
          return (
            <section
              key={rule.id}
              aria-labelledby={`rule-title-${rule.id}`}
              className={`flex flex-col justify-between rounded-2xl border p-5 card-3d min-h-0 overflow-y-auto transition-colors ${
                isPledged ? 'border-emerald-300 bg-emerald-50/30' : 'border-slate-200 bg-white'
              }`}
            >
              {/* Top Showcase Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 card-3d shrink-0">
                    <ClassRuleIllustration id={rule.id} />
                  </div>
                  <div>
                    <span className="font-mono-nums text-[11px] font-bold uppercase tracking-wider text-blue-700">
                      Rule 0{rule.number} · {scenario.goalTag}
                    </span>
                    <h2 id={`rule-title-${rule.id}`} className="mt-0.5 text-lg font-extrabold text-slate-900">
                      {rule.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 leading-snug">{rule.tip}</p>
                  </div>
                </div>
                <SpeakButton
                  text={rule.audioText}
                  label="Listen"
                  accent={accent}
                  muted={muted}
                  compact
                />
              </div>

              {/* Middle MUST & MUSTN'T Rule Contrast Blocks */}
              <div className="space-y-3 my-auto py-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 p-3.5 card-3d">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      We Must
                    </span>
                    <SpeakButton text={rule.mustRule} label="Hear" accent={accent} muted={muted} compact />
                  </div>
                  <p className="text-sm font-bold text-slate-900 leading-snug">
                    {rule.mustRule}
                  </p>
                </div>

                <div className="rounded-xl border border-red-200 bg-red-50/90 p-3.5 card-3d">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-red-700">
                      <Ban className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                      We Mustn&apos;t
                    </span>
                    <SpeakButton text={rule.mustntRule} label="Hear" accent={accent} muted={muted} compact />
                  </div>
                  <p className="text-sm font-bold text-slate-900 leading-snug">
                    {rule.mustntRule}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-900 p-3.5 text-white card-3d-dark">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
                    <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{scenario.cueLabel}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">{scenario.cueText}</p>
                </div>
              </div>

              {/* Bottom 3D Pledge CTA */}
              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handlePledge(rule)}
                  disabled={isPledged}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                    isPledged
                      ? 'border border-emerald-300 bg-emerald-600 text-white shadow-sm cursor-default'
                      : 'bg-blue-600 text-white btn-3d-primary hover:bg-blue-500'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isPledged
                      ? `Rule ${rule.number} Pledged (+20 XP)`
                      : `I Pledge Rule ${rule.number} (+20 XP)`}
                  </span>
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
