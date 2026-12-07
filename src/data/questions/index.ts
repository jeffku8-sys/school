import type { Grade, Question, QuizScope, SubjectId } from '../../types/quiz';
import { CHINESE_QUESTIONS } from './chinese';
import { ENGLISH_QUESTIONS } from './english';
import { MATH_QUESTIONS } from './math';
import { SCIENCE_QUESTIONS } from './science';
import { SOCIAL_QUESTIONS } from './social';

export const ALL_QUESTIONS: Question[] = [
  ...CHINESE_QUESTIONS,
  ...ENGLISH_QUESTIONS,
  ...MATH_QUESTIONS,
  ...SCIENCE_QUESTIONS,
  ...SOCIAL_QUESTIONS,
];

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getQuestionCountFor(grade: Grade, scope: QuizScope): number {
  if (scope === 'mixed') {
    return ALL_QUESTIONS.filter((q) => q.grade === grade).length;
  }
  return ALL_QUESTIONS.filter((q) => q.grade === grade && q.subject === scope).length;
}

export function buildQuizQuestions(
  grade: Grade,
  scope: QuizScope,
  requestedCount: number
): Question[] {
  if (scope === 'mixed') {
    // Pick balanced questions across all 5 subjects for the chosen grade
    const subjects: SubjectId[] = ['chinese', 'english', 'math', 'science', 'social'];
    const buckets = subjects.map((subj) =>
      shuffle(ALL_QUESTIONS.filter((q) => q.grade === grade && q.subject === subj))
    );
    const selected: Question[] = [];
    let round = 0;
    while (selected.length < requestedCount) {
      let addedInRound = false;
      for (const bucket of buckets) {
        if (bucket[round] && selected.length < requestedCount) {
          selected.push(bucket[round]);
          addedInRound = true;
        }
      }
      if (!addedInRound) break;
      round += 1;
    }
    return shuffle(selected);
  }

  const pool = ALL_QUESTIONS.filter((q) => q.grade === grade && q.subject === scope);
  return shuffle(pool).slice(0, Math.min(requestedCount, pool.length));
}
