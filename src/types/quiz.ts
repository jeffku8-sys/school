export type Grade = 1 | 2 | 3 | 4 | 5 | 6;

export type SubjectId = 'chinese' | 'english' | 'math' | 'science' | 'social';

export type QuizScope = SubjectId | 'mixed';

export type QuizMode = 'practice' | 'exam';

export interface SpeechSegment {
  text: string;
  lang: 'zh-TW' | 'en-US';
}

export type VisualAid =
  | { type: 'apples'; leftCount: number; rightCount: number; operator: '+' | '-' }
  | { type: 'clock'; hours: number; minutes: number }
  | { type: 'fraction'; numerator: number; denominator: number }
  | { type: 'rectangle'; widthLabel: string; heightLabel: string }
  | { type: 'triangle'; baseLabel: string; heightLabel: string }
  | { type: 'coins'; items: { value: number; count: number }[] }
  | { type: 'compass'; highlight: 'N' | 'E' | 'S' | 'W' }
  | { type: 'magnet'; leftPole: 'N' | 'S'; rightPole: 'N' | 'S'; mode: 'attract' | 'repel' }
  | { type: 'plant'; highlightPart: 'root' | 'stem' | 'leaf' | 'flower' }
  | { type: 'circuit'; closed: boolean };

export interface Question {
  id: string;
  grade: Grade;
  subject: SubjectId;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  /** Optional custom speech segments for crisp bilingual (zh-TW + en-US) read-aloud */
  speechSegments?: SpeechSegment[];
  /** Language to use when reading options aloud */
  optionLang?: 'zh-TW' | 'en-US';
  /** Optional illustrated SVG diagram shown inside the question card */
  visualAid?: VisualAid;
}

export interface VoiceSettings {
  autoRead: boolean;
  readOptions: boolean;
  readExplanation: boolean;
  rate: number; // 0.75 | 0.95 | 1.15
  soundEffects: boolean;
  zhVoiceURI: string;
  enVoiceURI: string;
}

export interface QuizSessionConfig {
  grade: Grade;
  scope: QuizScope;
  mode: QuizMode;
  questionCount: number;
  customQuestions?: Question[];
}

export interface QuizRecord {
  id: string;
  timestamp: number;
  grade: Grade;
  scope: QuizScope;
  mode: QuizMode;
  score: number;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  stars: number;
}
