import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { EnglishAccent, speakNativeEnglish } from '../utils/nativeSpeech';

interface SpeakButtonProps {
  text: string;
  label?: string;
  accent?: EnglishAccent;
  muted?: boolean;
  compact?: boolean;
  dark?: boolean;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  label = 'Listen',
  accent = 'en-US',
  muted = false,
  compact = false,
  dark = false,
}) => {
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    speakNativeEnglish(text, {
      accent,
      muted,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={`Speak aloud: ${text}`}
      className={`inline-flex items-center gap-1.5 rounded-lg border font-semibold transition-transform active:translate-y-0.5 whitespace-nowrap shrink-0 ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
      } ${
        dark
          ? speaking
            ? 'border-amber-400 bg-amber-500/20 text-amber-300'
            : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
          : speaking
          ? 'border-blue-600 bg-blue-50 text-blue-700'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 btn-3d-surface'
      }`}
    >
      <Volume2 className={`h-3.5 w-3.5 ${speaking ? 'text-blue-600' : ''}`} aria-hidden="true" />
      <span>{speaking ? 'Speaking...' : label}</span>
    </button>
  );
};
