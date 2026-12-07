// Lifelike Neural Native Speaker Audio Engine (Static MP3 CDN for Vercel + Web Speech fallback for custom text)
import { AUDIO_MANIFEST } from '../data/audioManifest';

export type EnglishAccent = 'en-US' | 'en-GB';

let cachedVoices: SpeechSynthesisVoice[] = [];
let initialized = false;
let pendingSpeakTimeout: number | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeEndCallback: (() => void) | null = null;

const PREFERRED_VOICES: Record<EnglishAccent, string[]> = {
  'en-US': [
    'Google US English',
    'Microsoft Aria Online (Natural)',
    'Microsoft Jenny Online (Natural)',
    'Microsoft Guy Online (Natural)',
    'Samantha',
    'Alex',
    'Aaron',
  ],
  'en-GB': [
    'Google UK English Female',
    'Google UK English Male',
    'Microsoft Libby Online (Natural)',
    'Microsoft Sonia Online (Natural)',
    'Daniel',
    'Kate',
    'Serena',
  ],
};

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

export function initNativeSpeech(): void {
  if (initialized || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  initialized = true;
  refreshVoices();
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    refreshVoices();
  });
}

export function pickNativeEnglishVoice(accent: EnglishAccent = 'en-US'): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (voices.length === 0) return null;

  const preferredList = PREFERRED_VOICES[accent];
  for (const name of preferredList) {
    const exact = voices.find((v) => v.name.includes(name));
    if (exact) return exact;
  }

  const localeMatch = voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase());
  if (localeMatch) return localeMatch;

  const anyEnglish = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  return anyEnglish ?? null;
}

export function stopNativeSpeech(): void {
  if (pendingSpeakTimeout !== null) {
    window.clearTimeout(pendingSpeakTimeout);
    pendingSpeakTimeout = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio cleanup errors
    }
    activeAudio = null;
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

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  pendingSpeakTimeout = window.setTimeout(() => {
    pendingSpeakTimeout = null;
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

  // Prefer static studio-quality neural TTS MP3 from Vercel CDN / /public/audio/
  const accentMap = AUDIO_MANIFEST[accent] ?? AUDIO_MANIFEST['en-US'];
  const staticUrl = accentMap[cleanText] ?? AUDIO_MANIFEST['en-US'][cleanText];

  if (staticUrl) {
    try {
      const audio = new Audio(staticUrl);
      audio.preload = 'auto';
      activeAudio = audio;
      activeEndCallback = onEnd ?? null;

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        if (activeAudio === audio) {
          activeAudio = null;
        }
        if (activeEndCallback === onEnd) {
          activeEndCallback = null;
        }
        onEnd?.();
      };

      audio.onplay = () => onStart?.();
      audio.onended = finish;
      audio.onerror = () => {
        if (activeAudio === audio) activeAudio = null;
        activeEndCallback = null;
        // Fallback smoothly if an audio clip fails to load
        speakViaBrowserFallback(cleanText, accent, rate, onStart, onEnd);
      };

      onStart?.();
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (activeAudio === audio) activeAudio = null;
          activeEndCallback = null;
          speakViaBrowserFallback(cleanText, accent, rate, onStart, onEnd);
        });
      }
      return true;
    } catch {
      return speakViaBrowserFallback(cleanText, accent, rate, onStart, onEnd);
    }
  }

  // Fallback for student-typed custom sentences (e.g., Activity 8 & 9 custom writing)
  return speakViaBrowserFallback(cleanText, accent, rate, onStart, onEnd);
}
