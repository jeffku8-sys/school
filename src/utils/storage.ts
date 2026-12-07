import type { QuizRecord, VoiceSettings } from '../types/quiz';

const VOICE_SETTINGS_KEY = 'acorn_school_voice_settings_v1';
const HISTORY_KEY = 'acorn_school_quiz_history_v1';

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  autoRead: true,
  readOptions: true,
  readExplanation: false,
  rate: 0.95,
  soundEffects: true,
  zhVoiceURI: '',
  enVoiceURI: '',
};

export function loadVoiceSettings(): VoiceSettings {
  try {
    const raw = localStorage.getItem(VOICE_SETTINGS_KEY);
    if (!raw) return DEFAULT_VOICE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<VoiceSettings>;
    return {
      ...DEFAULT_VOICE_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_VOICE_SETTINGS;
  }
}

export function saveVoiceSettings(settings: VoiceSettings): void {
  try {
    localStorage.setItem(VOICE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadQuizHistory(): QuizRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as QuizRecord[];
  } catch {
    return [];
  }
}

export function saveQuizRecord(record: QuizRecord): QuizRecord[] {
  const existing = loadQuizHistory();
  const updated = [record, ...existing].slice(0, 60);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function clearQuizHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage errors
  }
}
