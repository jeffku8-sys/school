import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Home,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { Grade, Question, QuizMode, QuizScope, VoiceSettings } from '../types/quiz';
import { HERO_IMAGE_URL, SUBJECT_MAP, getGradeLabel, getScopeLabel } from '../data/subjects';
import { isSpeechSupported, playCelebrationFanfare, speakSegments, stopSpeaking } from '../utils/speech';

interface ResultViewProps {
  grade: Grade;
  scope: QuizScope;
  mode: QuizMode;
  questions: Question[];
  answers: Record<string, number>;
  durationSec: number;
  voiceSettings: VoiceSettings;
  onRetrySame: () => void;
  onRetryWrongOnly: (wrongQuestions: Question[]) => void;
  onBackHome: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function getGradeEncouragement(score: number): {
  title: string;
  subtitle: string;
  stars: number;
  ribbonColor: string;
} {
  if (score === 100) {
    return {
      title: '滿分小博士！',
      subtitle: '每一題都答得又快又準，森林小夥伴全體為你拍拍手！',
      stars: 5,
      ribbonColor: '#D18B1F',
    };
  }
  if (score >= 85) {
    return {
      title: '表現超級棒！',
      subtitle: '答對了絕大多數的題目，把錯題再看一眼就能拿滿分囉！',
      stars: 4,
      ribbonColor: '#2D8A68',
    };
  }
  if (score >= 65) {
    return {
      title: '穩步進步中！',
      subtitle: '基礎很不錯喔，跟著小老師的解析複習幾題會更厲害！',
      stars: 3,
      ribbonColor: '#3B6EA5',
    };
  }
  return {
    title: '勇敢挑戰的小勇士！',
    subtitle: '練習本來就是為了把不會的變會，點開解析一起重新挑戰吧！',
    stars: 2,
    ribbonColor: '#C85A32',
  };
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} 秒`;
  return `${m} 分 ${s} 秒`;
}

export function ResultView({
  grade,
  scope,
  mode,
  questions,
  answers,
  durationSec,
  voiceSettings,
  onRetrySame,
  onRetryWrongOnly,
  onBackHome,
}: ResultViewProps) {
  const [filter, setFilter] = useState<'all' | 'wrong'>('all');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const correctCount = questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const score = Math.round((correctCount / Math.max(1, questions.length)) * 100);
  const wrongQuestions = questions.filter((q) => answers[q.id] !== q.correctIndex);
  const feedback = getGradeEncouragement(score);

  const bannerImg = scope === 'mixed' ? HERO_IMAGE_URL : SUBJECT_MAP[scope].imageUrl;

  useEffect(() => {
    playCelebrationFanfare(voiceSettings.soundEffects);
    if (voiceSettings.autoRead && isSpeechSupported()) {
      const timer = window.setTimeout(() => {
        speakSegments(
          [
            {
              text: `測驗完成！這次你得了 ${score} 分，答對 ${correctCount} 題。${feedback.title}`,
              lang: 'zh-TW',
            },
          ],
          voiceSettings
        );
      }, 450);
      return () => {
        window.clearTimeout(timer);
        stopSpeaking();
      };
    }
    return () => stopSpeaking();
  }, [correctCount, feedback.title, score, voiceSettings]);

  const handleSpeakReview = (q: Question) => {
    if (!isSpeechSupported()) return;
    if (speakingId === q.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const correctOpt = q.options[q.correctIndex];
    speakSegments(
      [
        ...(q.speechSegments ? q.speechSegments : [{ text: q.question, lang: 'zh-TW' as const }]),
        { text: `正確答案是選項 ${OPTION_LETTERS[q.correctIndex]}，`, lang: 'zh-TW' },
        { text: correctOpt, lang: q.optionLang ?? 'zh-TW' },
        { text: `解析：${q.explanation}`, lang: 'zh-TW' },
      ],
      voiceSettings,
      {
        onStart: () => setSpeakingId(q.id),
        onEnd: () => setSpeakingId(null),
      }
    );
  };

  const visibleQuestions = filter === 'wrong' ? wrongQuestions : questions;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-10">
      {/* Illustrated Report Card */}
      <section className="bg-white rounded-3xl border border-[#E6E0D3] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="text-sm text-[#6E655A]">
              <span>{getGradeLabel(grade)}</span>
              <span className="mx-2 text-[#C8BFA9]">·</span>
              <span>{getScopeLabel(scope)}</span>
              <span className="mx-2 text-[#C8BFA9]">·</span>
              <span>{mode === 'practice' ? '練習模式' : '模擬考模式'}</span>
            </div>

            <div className="flex items-center gap-5">
              {/* Custom SVG Storybook Medal */}
              <svg viewBox="0 0 88 100" className="w-20 h-24 shrink-0" aria-hidden="true">
                <path d="M28 58 L20 94 L37 84 L44 96 L44 60 Z" fill="#E39B43" />
                <path d="M60 58 L68 94 L51 84 L44 96 L44 60 Z" fill="#C85A32" />
                <circle cx="44" cy="40" r="32" fill="#F9E59A" stroke={feedback.ribbonColor} strokeWidth="4" />
                <circle cx="44" cy="40" r="24" fill="#FFFDF6" stroke="#E5C05B" strokeWidth="1.8" />
                <text
                  x="44"
                  y="42"
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-[#2B2620] text-[22px] font-black"
                >
                  {score}
                </text>
              </svg>

              <div className="space-y-1.5">
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2B2620]">
                  {feedback.title}
                </h1>
                <div className="flex items-center gap-1" aria-label={`獲得 ${feedback.stars} 顆星星`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < feedback.stars
                          ? 'fill-[#EAB308] text-[#C28A0A]'
                          : 'fill-[#EFEAE0] text-[#D8D0BE]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <p className="text-base text-[#5C5347] leading-relaxed">{feedback.subtitle}</p>
          </div>

          {/* Numeric Summary Row (Unboxed clean metrics) */}
          <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[#EFEAE0] tabular-nums">
            <div>
              <div className="text-xs text-[#7C7266]">總得分</div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#2D8A68] mt-0.5">
                {score} <span className="text-sm font-medium text-[#6E655A]">分</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[#7C7266]">答對題數</div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#2B2620] mt-0.5">
                {correctCount} <span className="text-sm font-medium text-[#6E655A]">/ {questions.length}</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[#7C7266]">作答時間</div>
              <div className="font-display text-xl sm:text-2xl font-bold text-[#2B2620] mt-1">
                {formatDuration(durationSec)}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {wrongQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onRetryWrongOnly(wrongQuestions);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C85A32] text-white text-sm font-semibold hover:bg-[#A84422] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                錯題再練一次（{wrongQuestions.length} 題）
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onRetrySame();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D8A68] text-white text-sm font-semibold hover:bg-[#237054] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              再練習一次
            </button>

            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onBackHome();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F6F2E8] text-[#2B2620] text-sm font-semibold border border-[#E0D9C8] hover:bg-[#ECE6D8] transition-colors cursor-pointer"
            >
              <Home className="w-4 h-4" />
              換個科目或年級
            </button>
          </div>
        </div>

        {/* Right Illustration */}
        <div className="lg:col-span-5 bg-[#FBF7EC] border-t lg:border-t-0 lg:border-l border-[#EFEAE0] min-h-[220px]">
          {!imgFailed ? (
            <img
              src={bannerImg}
              alt="完成測驗插圖"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 font-display text-2xl font-bold text-[#2D8A68]">
              {score} 分！
            </div>
          )}
        </div>
      </section>

      {/* Question-by-Question Review Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#2B2620]">逐題訂正與解析</h2>
            <p className="text-sm text-[#6E655A] mt-0.5">
              每一題都能點擊喇叭，讓語音老師重新唸出題目與解析
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#EFEAE0] self-start">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-[#2B2620] shadow-xs'
                  : 'text-[#6E655A] hover:text-[#2B2620]'
              }`}
            >
              全部題目（{questions.length}）
            </button>
            <button
              type="button"
              onClick={() => setFilter('wrong')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filter === 'wrong'
                  ? 'bg-white text-[#2B2620] shadow-xs'
                  : 'text-[#6E655A] hover:text-[#2B2620]'
              }`}
            >
              只看錯題（{wrongQuestions.length}）
            </button>
          </div>
        </div>

        {visibleQuestions.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E6E0D3] p-10 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-[#2D8A68] mx-auto" />
            <p className="font-display text-lg font-bold text-[#2B2620]">太厲害了，沒有任何錯題！</p>
            <p className="text-sm text-[#6E655A]">你可以切換到「全部題目」複習，或挑戰下一個科目。</p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleQuestions.map((q) => {
              const originalIndex = questions.findIndex((item) => item.id === q.id);
              const chosen = answers[q.id];
              const isCorrect = chosen === q.correctIndex;
              const subjMeta = SUBJECT_MAP[q.subject];

              return (
                <article
                  key={q.id}
                  className="bg-white rounded-2xl border border-[#E6E0D3] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span className="text-[#7C7266] tabular-nums">第 {originalIndex + 1} 題</span>
                      <span aria-hidden="true" className="text-[#C8BFA9]">·</span>
                      <span className={subjMeta.accentText}>{subjMeta.name}</span>
                      <span aria-hidden="true" className="text-[#C8BFA9]">·</span>
                      <span className="text-[#6E655A]">{q.topic}</span>
                      <span aria-hidden="true" className="text-[#C8BFA9]">·</span>
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-[#1D6B4F]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          答對
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#B0421E]">
                          <XCircle className="w-3.5 h-3.5" />
                          {chosen === undefined ? '未作答' : '答錯'}
                        </span>
                      )}
                    </div>

                    {isSpeechSupported() && (
                      <button
                        type="button"
                        onClick={() => handleSpeakReview(q)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          speakingId === q.id
                            ? 'bg-[#2D8A68] text-white border-[#2D8A68]'
                            : 'bg-[#FAF8F2] text-[#4A4238] border-[#E3DDD0] hover:bg-[#EFEAE0]'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        {speakingId === q.id ? '停止唸讀' : '聽題目與解析'}
                      </button>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#2B2620] leading-relaxed">
                    {q.question}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                    <div
                      className={`p-3 rounded-xl border ${
                        isCorrect
                          ? 'bg-[#F1FAF5] border-[#BBE0D0] text-[#174A37]'
                          : 'bg-[#FDF3EF] border-[#ECC5B6] text-[#8B3214]'
                      }`}
                    >
                      <span className="text-xs opacity-80 block mb-0.5">你的答案</span>
                      <span className="font-semibold">
                        {chosen !== undefined
                          ? `(${OPTION_LETTERS[chosen]}) ${q.options[chosen]}`
                          : '未作答'}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl border bg-[#F1FAF5] border-[#BBE0D0] text-[#174A37]">
                      <span className="text-xs opacity-80 block mb-0.5">正確答案</span>
                      <span className="font-semibold">
                        ({OPTION_LETTERS[q.correctIndex]}) {q.options[q.correctIndex]}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#4A4238] leading-relaxed pt-2 border-t border-[#F2EDE2]">
                    <strong className="text-[#2B2620]">老師解析：</strong>
                    {q.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
