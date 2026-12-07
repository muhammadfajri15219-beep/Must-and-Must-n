import React, { useState } from 'react';
import { BookOpen, X, Users, Check, Volume2 } from 'lucide-react';
import { ClassroomTeam } from '../utils/lessonLogic';
import { EnglishAccent, speakNativeEnglish } from '../utils/nativeSpeech';

interface WorkbookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WorkbookModal: React.FC<WorkbookModalProps> = ({ isOpen, onClose }) => {
  const [page, setPage] = useState<'12' | '13'>('12');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workbook-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white card-3d">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 id="workbook-modal-title" className="text-lg font-bold text-slate-900">
              Workbook Reference · Runner C Unit A5
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setPage('12')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  page === '12' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Page 12 (Presentation)
              </button>
              <button
                type="button"
                onClick={() => setPage('13')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  page === '13' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Page 13 (Practice &amp; Production)
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close workbook modal"
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-100 p-6 flex justify-center">
          <img
            src={page === '12' ? '/assets/aistudio/image_98f24aaa.png' : '/assets/aistudio/image_91c3751f.png'}
            alt={`Runner C Unit A5 Workbook Page ${page}`}
            referrerPolicy="no-referrer"
            className="max-h-[72vh] w-auto rounded-lg border border-slate-200 bg-white shadow-sm object-contain"
          />
        </div>
      </div>
    </div>
  );
};

interface SquadModalProps {
  isOpen: boolean;
  onClose: () => void;
  team: ClassroomTeam;
  accent: EnglishAccent;
  onSaveSettings: (team: ClassroomTeam, accent: EnglishAccent) => void;
  onResetProgress: () => void;
}

const TEAMS: { name: ClassroomTeam; swatch: string }[] = [
  { name: 'Cobalt Cruisers', swatch: 'bg-blue-600' },
  { name: 'Emerald Guardians', swatch: 'bg-emerald-600' },
  { name: 'Red Signals', swatch: 'bg-red-600' },
  { name: 'Amber Scouts', swatch: 'bg-amber-500' },
];

export const SquadModal: React.FC<SquadModalProps> = ({
  isOpen,
  onClose,
  team,
  accent,
  onSaveSettings,
  onResetProgress,
}) => {
  const [draftTeam, setDraftTeam] = useState<ClassroomTeam>(team);
  const [draftAccent, setDraftAccent] = useState<EnglishAccent>(accent);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draftTeam, draftAccent);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="squad-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 card-3d">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 id="squad-modal-title" className="text-lg font-bold text-slate-900">
              Squad &amp; Native Voice Setup
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close squad setup modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-2">Classroom Squad</span>
            <div className="grid grid-cols-2 gap-2.5">
              {TEAMS.map((t) => {
                const active = draftTeam === t.name;
                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => setDraftTeam(t.name)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors btn-3d-surface ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className={`h-2.5 w-2.5 rounded-sm shrink-0 ${t.swatch}`} aria-hidden="true" />
                      <span className="truncate">{t.name}</span>
                    </span>
                    {active && <Check className="h-4 w-4 text-blue-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-2">
              Native Speaker Accent
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {([
                { code: 'en-US' as EnglishAccent, label: 'American English (US)' },
                { code: 'en-GB' as EnglishAccent, label: 'British English (UK)' },
              ]).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setDraftAccent(opt.code);
                    speakNativeEnglish('We must stop at red and wear helmets on our bikes.', {
                      accent: opt.code,
                    });
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors btn-3d-surface ${
                    draftAccent === opt.code
                      ? 'border-blue-600 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  <Volume2 className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors"
              >
                Reset Session Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white btn-3d-primary"
              >
                Save Setup
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
