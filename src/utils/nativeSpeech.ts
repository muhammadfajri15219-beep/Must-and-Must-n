// Lifelike Neural Native Speaker Audio Engine (Vite-bundled MP3s for Vercel + Web Speech fallback for custom text)
import { AUDIO_MANIFEST } from '../data/audioManifest';

export type EnglishAccent = 'en-US' | 'en-GB';

let cachedVoices: SpeechSynthesisVoice[] = [];
let initialized = false;
let pendingSpeakTimeout: number | null = null;
let sharedAudio: HTMLAudioElement | null = null;
let audioUnlocked = false;
let currentPlaySeq = 0;
let activeEndCallback: (() => void) | null = null;

const PREFERRED_VOICES: Record<EnglishAccent, string[]> = {
  'en-US': [
    'Google US English',
    'Microsoft Aria Online (Natural)',
    'Microsoft Jenny Online (Natural)',
    'Microsoft Guy Online (Natural)',
    'Microsoft Ana Online (Natural)',
    'Samantha',
    'Ava',
    'Allison',
    'Alex',
  ],
  'en-GB': [
    'Google UK English Female',
    'Google UK English Male',
    'Microsoft Libby Online (Natural)',
    'Microsoft Sonia Online (Natural)',
    'Microsoft Ryan Online (Natural)',
    'Daniel',
    'Kate',
    'Serena',
  ],
};

const ROBOTIC_VOICE_BLOCKLIST = [
  'espeak',
  'festival',
  'fred',
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'deranged',
  'good news',
  'hysterical',
  'pipe organ',
  'trinoids',
  'whisper',
  'zarvox',
];

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

function unlockSharedAudio(): void {
  if (audioUnlocked || typeof window === 'undefined') return;
  const el = getSharedAudio();
  if (!el) return;
  audioUnlocked = true;
  // Silent tiny WAV unlock on first user interaction so auto-read timers work on Vercel/Safari/Chrome
  try {
    el.muted = true;
    el.src =
      'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        el.pause();
        el.muted = false;
      }).catch(() => {
        el.muted = false;
      });
    } else {
      el.muted = false;
    }
  } catch {
    el.muted = false;
  }
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

export function initNativeSpeech(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const handleGesture = () => {
    unlockSharedAudio();
  };
  window.addEventListener('pointerdown', handleGesture, { once: true, passive: true });
  window.addEventListener('keydown', handleGesture, { once: true, passive: true });

  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      refreshVoices();
    });
  }
}

export function pickNativeEnglishVoice(accent: EnglishAccent = 'en-US'): SpeechSynthesisVoice | null {
  const voices = refreshVoices().filter(
    (v) => !ROBOTIC_VOICE_BLOCKLIST.some((bad) => v.name.toLowerCase().includes(bad))
  );
  if (voices.length === 0) return null;

  const preferredList = PREFERRED_VOICES[accent];
  for (const name of preferredList) {
    const exact = voices.find((v) => v.name.includes(name));
    if (exact) return exact;
  }

  const naturalOnline = voices.find(
    (v) =>
      v.lang.toLowerCase().startsWith(accent.toLowerCase()) &&
      (v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('neural'))
  );
  if (naturalOnline) return naturalOnline;

  const localeMatch = voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase());
  if (localeMatch) return localeMatch;

  const anyEnglish = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  return anyEnglish ?? null;
}

export function stopNativeSpeech(): void {
  currentPlaySeq += 1;

  if (pendingSpeakTimeout !== null) {
    window.clearTimeout(pendingSpeakTimeout);
    pendingSpeakTimeout = null;
  }

  if (sharedAudio) {
    try {
      sharedAudio.onplay = null;
      sharedAudio.onended = null;
      sharedAudio.onerror = null;
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // Ignore cleanup errors
    }
  }

  if (activeEndCallback) {
    const cb = activeEndCallback;
    activeEndCallback = null;
    cb();
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function speakViaBrowserFallback(
  text: string,
  accent: EnglishAccent,
  rate: number,
  seq: number,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return false;
  }

  initNativeSpeech();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent;
  utterance.rate = rate;
  utterance.pitch = 1.02;
  utterance.volume = 1.0;

  const voice = pickNativeEnglishVoice(accent);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }

  utterance.onstart = () => {
    if (seq === currentPlaySeq) onStart?.();
  };
  utterance.onend = () => {
    if (seq === currentPlaySeq) onEnd?.();
  };
  utterance.onerror = () => {
    if (seq === currentPlaySeq) onEnd?.();
  };

  pendingSpeakTimeout = window.setTimeout(() => {
    pendingSpeakTimeout = null;
    if (seq !== currentPlaySeq) return;
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      onEnd?.();
    }
  }, 40);

  return true;
}

export function speakNativeEnglish(
  text: string,
  options?: {
    accent?: EnglishAccent;
    rate?: number;
    muted?: boolean;
    onStart?: () => void;
    onEnd?: () => void;
  }
): boolean {
  const { accent = 'en-US', rate = 0.94, muted = false, onStart, onEnd } = options ?? {};
  const cleanText = text.trim();
  if (muted || typeof window === 'undefined' || !cleanText) {
    onEnd?.();
    return false;
  }

  stopNativeSpeech();
  const seq = currentPlaySeq;

  // Prefer Vite-bundled studio-quality neural TTS MP3
  const accentMap = AUDIO_MANIFEST[accent] ?? AUDIO_MANIFEST['en-US'];
  const staticUrl = accentMap[cleanText] ?? AUDIO_MANIFEST['en-US'][cleanText];

  if (staticUrl) {
    const audio = getSharedAudio();
    if (audio) {
      try {
        audio.muted = false;
        audio.volume = 1.0;
        activeEndCallback = onEnd ?? null;

        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          if (activeEndCallback === onEnd) {
            activeEndCallback = null;
          }
          if (seq === currentPlaySeq) {
            onEnd?.();
          }
        };

        audio.onplay = () => {
          if (seq === currentPlaySeq) onStart?.();
        };
        audio.onended = finish;
        audio.onerror = () => {
          if (seq !== currentPlaySeq) return;
          finish();
        };

        audio.src = staticUrl;
        onStart?.();

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err: unknown) => {
            if (seq !== currentPlaySeq) return;
            const errName = err instanceof Error ? err.name : '';
            // Never fall back to robotic OS speech if play was interrupted or autoplay-gated
            if (errName === 'AbortError' || errName === 'NotAllowedError') {
              finish();
              return;
            }
            finish();
          });
        }
        return true;
      } catch {
        onEnd?.();
        return false;
      }
    }
  }

  // Only use browser speech fallback for student-typed custom sentences (Activity 8 & 9 free writing)
  return speakViaBrowserFallback(cleanText, accent, rate, seq, onStart, onEnd);
}
