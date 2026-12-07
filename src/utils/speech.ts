import type { Question, SpeechSegment, VoiceSettings } from '../types/quiz';

let currentRunId = 0;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function findBestVoice(
  lang: 'zh-TW' | 'en-US',
  preferredURI?: string
): SpeechSynthesisVoice | null {
  const voices = getAvailableVoices();
  if (voices.length === 0) return null;

  if (preferredURI) {
    const chosen = voices.find((v) => v.voiceURI === preferredURI);
    if (chosen) return chosen;
  }

  if (lang === 'zh-TW') {
    const exactTw = voices.find(
      (v) => v.lang.toLowerCase() === 'zh-tw' || v.lang.toLowerCase() === 'zh_tw'
    );
    if (exactTw) return exactTw;
    const hant = voices.find(
      (v) => v.lang.toLowerCase().includes('hant') || v.name.includes('Taiwan') || v.name.includes('台灣')
    );
    if (hant) return hant;
    const anyZh = voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (anyZh) return anyZh;
  } else {
    const exactUs = voices.find((v) => v.lang.toLowerCase() === 'en-us');
    if (exactUs) return exactUs;
    const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (anyEn) return anyEn;
  }

  return null;
}

export function sanitizeForSpeech(text: string, lang: 'zh-TW' | 'en-US'): string {
  if (lang === 'en-US') {
    return text.replace(/_{2,}/g, ' blank ').trim();
  }
  return text
    .replace(/（\s*）/g, '，空格，')
    .replace(/\(\s*\)/g, '，空格，')
    .replace(/_{2,}/g, '，空格，')
    .replace(/「|」|《|》/g, '')
    .replace(/÷/g, '除以')
    .replace(/×/g, '乘以')
    .replace(/\+/g, '加')
    .replace(/\s+-\s+/g, '減')
    .replace(/:/g, '比')
    .trim();
}

export function stopSpeaking(): void {
  currentRunId += 1;
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakSegments(
  segments: SpeechSegment[],
  settings: VoiceSettings,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): void {
  if (!isSpeechSupported() || segments.length === 0) {
    callbacks?.onEnd?.();
    return;
  }

  stopSpeaking();
  const runId = currentRunId;

  const cleaned = segments
    .map((seg) => ({
      lang: seg.lang,
      text: sanitizeForSpeech(seg.text, seg.lang),
    }))
    .filter((seg) => seg.text.length > 0);

  if (cleaned.length === 0) {
    callbacks?.onEnd?.();
    return;
  }

  callbacks?.onStart?.();

  let index = 0;
  const speakNext = () => {
    if (runId !== currentRunId) return;
    if (index >= cleaned.length) {
      callbacks?.onEnd?.();
      return;
    }

    const seg = cleaned[index];
    index += 1;

    const utterance = new SpeechSynthesisUtterance(seg.text);
    utterance.lang = seg.lang;
    utterance.rate = settings.rate;
    utterance.pitch = seg.lang === 'zh-TW' ? 1.05 : 1.0;

    const preferredURI = seg.lang === 'zh-TW' ? settings.zhVoiceURI : settings.enVoiceURI;
    const voice = findBestVoice(seg.lang, preferredURI);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      if (runId !== currentRunId) return;
      speakNext();
    };

    utterance.onerror = () => {
      if (runId !== currentRunId) return;
      callbacks?.onError?.();
      callbacks?.onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  };

  // Tiny delay after cancel() avoids Safari/Chrome swallowing the first utterance
  window.setTimeout(() => {
    if (runId === currentRunId) {
      speakNext();
    }
  }, 60);
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function buildQuestionSpeechSegments(
  question: Question,
  includeOptions: boolean,
  questionNumber?: number
): SpeechSegment[] {
  const segments: SpeechSegment[] = [];

  if (questionNumber !== undefined) {
    segments.push({ text: `第 ${questionNumber} 題。`, lang: 'zh-TW' });
  }

  if (question.speechSegments && question.speechSegments.length > 0) {
    segments.push(...question.speechSegments);
  } else {
    segments.push({ text: question.question, lang: 'zh-TW' });
  }

  if (includeOptions) {
    const optLang = question.optionLang ?? 'zh-TW';
    question.options.forEach((opt, idx) => {
      segments.push({ text: `選項 ${OPTION_LETTERS[idx]}`, lang: 'zh-TW' });
      segments.push({ text: opt, lang: optLang });
    });
  }

  return segments;
}

// Gentle Web Audio API feedback tones (no external audio files required)
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.12,
  type: OscillatorType = 'sine'
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCorrectChime(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0, 0.16, 0.11, 'triangle'); // C5
  playTone(659.25, 0.09, 0.18, 0.12, 'triangle'); // E5
  playTone(783.99, 0.18, 0.28, 0.12, 'triangle'); // G5
}

export function playGentleWrongTone(enabled: boolean): void {
  if (!enabled) return;
  playTone(330, 0, 0.16, 0.09, 'sine'); // E4
  playTone(261.63, 0.12, 0.24, 0.09, 'sine'); // C4
}

export function playCelebrationFanfare(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0, 0.14, 0.1, 'triangle');
  playTone(659.25, 0.1, 0.14, 0.1, 'triangle');
  playTone(783.99, 0.2, 0.14, 0.11, 'triangle');
  playTone(1046.5, 0.32, 0.42, 0.12, 'triangle');
}
