import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  SlidersHorizontal,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { Grade, Question, QuizMode, QuizScope, VoiceSettings } from '../types/quiz';
import { SUBJECT_MAP, getGradeLabel, getScopeLabel } from '../data/subjects';
import {
  buildQuestionSpeechSegments,
  isSpeechSupported,
  playCorrectChime,
  playGentleWrongTone,
  speakSegments,
  stopSpeaking,
} from '../utils/speech';
import { QuestionVisualAid } from './QuestionVisualAid';

interface QuizViewProps {
  grade: Grade;
  scope: QuizScope;
  mode: QuizMode;
  questions: Question[];
  voiceSettings: VoiceSettings;
  onUpdateVoiceSettings: (next: VoiceSettings) => void;
  onOpenVoiceSettings: () => void;
  onFinish: (answers: Record<string, number>, durationSec: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuizView({
  grade,
  scope,
  mode,
  questions,
  voiceSettings,
  onUpdateVoiceSettings,
  onOpenVoiceSettings,
  onFinish,
}: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingTarget, setSpeakingTarget] = useState<'question' | 'explanation' | number | null>(null);
  const [showUnansweredNotice, setShowUnansweredNotice] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const startTimeRef = useRef<number>(Date.now());
  const voiceSettingsRef = useRef(voiceSettings);
  voiceSettingsRef.current = voiceSettings;

  const currentQuestion = questions[currentIndex];
  const currentSubjectMeta = SUBJECT_MAP[currentQuestion.subject];
  const selectedOption = answers[currentQuestion.id];
  const isAnswered = selectedOption !== undefined;
  const isPracticeLocked = mode === 'practice' && isAnswered;
  const answeredCount = Object.keys(answers).length;

  useEffect(() => {
    setImgFailed(false);
  }, [currentQuestion.subject]);

  // Timer
  useEffect(() => {
    startTimeRef.current = Date.now();
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Stop speech when unmounting
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const readCurrentQuestion = useCallback(
    (includeOptionsOverride?: boolean) => {
      if (!isSpeechSupported()) return;
      const settings = voiceSettingsRef.current;
      const includeOptions =
        includeOptionsOverride !== undefined ? includeOptionsOverride : settings.readOptions;
      const segments = buildQuestionSpeechSegments(
        currentQuestion,
        includeOptions,
        currentIndex + 1
      );
      speakSegments(segments, settings, {
        onStart: () => {
          setIsSpeaking(true);
          setSpeakingTarget('question');
        },
        onEnd: () => {
          setIsSpeaking(false);
          setSpeakingTarget(null);
        },
      });
    },
    [currentQuestion, currentIndex]
  );

  // Auto-read whenever the question changes
  useEffect(() => {
    stopSpeaking();
    setIsSpeaking(false);
    setSpeakingTarget(null);
    setShowUnansweredNotice(false);

    if (voiceSettingsRef.current.autoRead && isSpeechSupported()) {
      const timer = window.setTimeout(() => {
        readCurrentQuestion();
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [currentIndex, currentQuestion.id, readCurrentQuestion]);

  const handleToggleQuestionSpeech = () => {
    if (isSpeaking && speakingTarget === 'question') {
      stopSpeaking();
      setIsSpeaking(false);
      setSpeakingTarget(null);
    } else {
      readCurrentQuestion();
    }
  };

  const handleReadSingleOption = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isSpeechSupported()) return;
    if (isSpeaking && speakingTarget === idx) {
      stopSpeaking();
      setIsSpeaking(false);
      setSpeakingTarget(null);
      return;
    }
    const optLang = currentQuestion.optionLang ?? 'zh-TW';
    speakSegments(
      [
        { text: `選項 ${OPTION_LETTERS[idx]}`, lang: 'zh-TW' },
        { text: currentQuestion.options[idx], lang: optLang },
      ],
      voiceSettings,
      {
        onStart: () => {
          setIsSpeaking(true);
          setSpeakingTarget(idx);
        },
        onEnd: () => {
          setIsSpeaking(false);
          setSpeakingTarget(null);
        },
      }
    );
  };

  const handleReadExplanation = useCallback(() => {
    if (!isSpeechSupported()) return;
    if (isSpeaking && speakingTarget === 'explanation') {
      stopSpeaking();
      setIsSpeaking(false);
      setSpeakingTarget(null);
      return;
    }
    speakSegments(
      [{ text: `老師小解析：${currentQuestion.explanation}`, lang: 'zh-TW' }],
      voiceSettingsRef.current,
      {
        onStart: () => {
          setIsSpeaking(true);
          setSpeakingTarget('explanation');
        },
        onEnd: () => {
          setIsSpeaking(false);
          setSpeakingTarget(null);
        },
      }
    );
  }, [currentQuestion.explanation, isSpeaking, speakingTarget]);

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (isPracticeLocked) return;

      stopSpeaking();
      setIsSpeaking(false);
      setSpeakingTarget(null);
      setShowUnansweredNotice(false);

      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));

      if (mode === 'practice') {
        const isRight = optionIndex === currentQuestion.correctIndex;
        if (isRight) {
          playCorrectChime(voiceSettingsRef.current.soundEffects);
        } else {
          playGentleWrongTone(voiceSettingsRef.current.soundEffects);
        }

        if (voiceSettingsRef.current.readExplanation && isSpeechSupported()) {
          window.setTimeout(() => {
            speakSegments(
              [
                {
                  text: isRight ? '答對了！好棒喔！' : '沒關係，我們來看看解析。',
                  lang: 'zh-TW',
                },
                { text: currentQuestion.explanation, lang: 'zh-TW' },
              ],
              voiceSettingsRef.current,
              {
                onStart: () => {
                  setIsSpeaking(true);
                  setSpeakingTarget('explanation');
                },
                onEnd: () => {
                  setIsSpeaking(false);
                  setSpeakingTarget(null);
                },
              }
            );
          }, 260);
        }
      }
    },
    [currentQuestion, isPracticeLocked, mode]
  );

  const handleSubmit = useCallback(() => {
    const unanswered = questions.length - Object.keys(answers).length;
    if (unanswered > 0 && !showUnansweredNotice) {
      setShowUnansweredNotice(true);
      return;
    }
    stopSpeaking();
    const totalSec = Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000));
    onFinish(answers, totalSec);
  }, [answers, onFinish, questions.length, showUnansweredNotice]);

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      handleSubmit();
    }
  }, [currentIndex, handleSubmit, questions.length]);

  // Keyboard shortcuts (1-4 to pick option, R to replay voice, Enter for next)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key >= '1' && e.key <= '4') {
        handleSelectOption(Number(e.key) - 1);
      } else if (e.key.toLowerCase() === 'r') {
        readCurrentQuestion();
      } else if (e.key === 'Enter' && isAnswered) {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handleSelectOption, isAnswered, readCurrentQuestion]);

  // Friendly mascot message
  const getMascotMessage = (): string => {
    if (mode === 'practice' && isAnswered) {
      if (selectedOption === currentQuestion.correctIndex) {
        return '太厲害了！完全答對，繼續保持專心喔！';
      }
      return '差一點點沒關係，看看下面的解析就學會了！';
    }
    if (isSpeaking) {
      return '我正幫你唸題目喔，可以一邊聽一邊想想看！';
    }
    if (currentIndex === questions.length - 1) {
      return '來到最後一題了，加油完成這次測驗！';
    }
    return `仔細聽題目，點選你認為最正確的答案吧！`;
  };

  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-10">
      {/* Top Unboxed Metadata & Progress */}
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#5C5347]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#2B2620]">{getGradeLabel(grade)}</span>
            <span aria-hidden="true" className="text-[#C2B8A6]">·</span>
            <span className="font-semibold text-[#2B2620]">{getScopeLabel(scope)}</span>
            {scope === 'mixed' && (
              <>
                <span aria-hidden="true" className="text-[#C2B8A6]">·</span>
                <span>本題：{currentSubjectMeta.name}</span>
              </>
            )}
            <span aria-hidden="true" className="text-[#C2B8A6]">·</span>
            <span>{currentQuestion.topic}</span>
          </div>

          <div className="flex items-center gap-4 tabular-nums">
            <span>
              第 <strong className="text-[#2B2620]">{currentIndex + 1}</strong> / {questions.length} 題
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#5C5347]">
              <Clock className="w-4 h-4 text-[#8C8274]" />
              {formatTimer(elapsedSec)}
            </span>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[#E8E2D4] overflow-hidden" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
          <div
            className="h-full rounded-full bg-[#2D8A68] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Two-Zone Educational Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Main Question Stage */}
        <section className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-3xl border border-[#E6E0D3] p-6 sm:p-8 space-y-6">
            {/* Voice Read-Aloud Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-semibold text-[#7C7266] tabular-nums">
                題目 {currentIndex + 1}
              </span>

              <button
                type="button"
                onClick={handleToggleQuestionSpeech}
                disabled={!isSpeechSupported()}
                className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                  isSpeaking && speakingTarget === 'question'
                    ? 'bg-[#2D8A68] text-white border-[#2D8A68]'
                    : 'bg-[#F4FAF7] text-[#1D5E46] border-[#BBE0D0] hover:bg-[#E6F4ED]'
                }`}
              >
                {isSpeaking && speakingTarget === 'question' ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>停止唸題</span>
                    <span className="inline-flex items-center gap-0.5 h-3.5 ml-0.5" aria-hidden="true">
                      <span className="w-0.5 h-full bg-white rounded-full animate-voice-bar" />
                      <span className="w-0.5 h-full bg-white rounded-full animate-voice-bar [animation-delay:0.18s]" />
                      <span className="w-0.5 h-full bg-white rounded-full animate-voice-bar [animation-delay:0.35s]" />
                    </span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>語音唸出題目</span>
                  </>
                )}
              </button>
            </div>

            {/* Question Text */}
            <h1 className="font-display text-xl sm:text-2xl font-bold leading-relaxed text-[#2B2620]">
              {currentQuestion.question}
            </h1>

            {/* Optional Illustrated SVG Visual Aid */}
            {currentQuestion.visualAid && <QuestionVisualAid aid={currentQuestion.visualAid} />}

            {/* 4 Options */}
            <div className="space-y-3" role="radiogroup" aria-label="作答選項">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                const showResult = mode === 'practice' && isAnswered;

                let cardStyle =
                  'bg-[#FCFBF7] border-[#E5DFD0] text-[#2B2620] hover:bg-[#F5F2E8] hover:border-[#C8BFA9]';
                let badgeStyle = 'bg-[#EFEAE0] text-[#5C5347]';

                if (showResult) {
                  if (isCorrect) {
                    cardStyle = 'bg-[#EFF9F4] border-[#2D8A68] text-[#174A37]';
                    badgeStyle = 'bg-[#2D8A68] text-white';
                  } else if (isSelected && !isCorrect) {
                    cardStyle = 'bg-[#FDF2EE] border-[#C85A32] text-[#7D2F14]';
                    badgeStyle = 'bg-[#C85A32] text-white';
                  } else {
                    cardStyle = 'bg-[#FAF9F5] border-[#EDE8DB] text-[#8C8274] opacity-80';
                    badgeStyle = 'bg-[#EFEAE0] text-[#8C8274]';
                  }
                } else if (isSelected) {
                  cardStyle = 'bg-[#EFF9F4] border-[#2D8A68] text-[#174A37]';
                  badgeStyle = 'bg-[#2D8A68] text-white';
                }

                return (
                  <div
                    key={idx}
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={0}
                    onClick={() => handleSelectOption(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectOption(idx);
                      }
                    }}
                    className={`w-full min-h-[60px] px-4 py-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D8A68] ${
                      isPracticeLocked ? 'cursor-default' : 'cursor-pointer'
                    } ${cardStyle}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-numeric font-bold text-sm shrink-0 ${badgeStyle}`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-base sm:text-lg font-medium leading-snug break-words">
                        {opt}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {showResult && isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D6B4F] whitespace-nowrap">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          {isSelected ? '答對了' : '正確答案'}
                        </span>
                      )}
                      {showResult && isSelected && !isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B0421E] whitespace-nowrap">
                          <XCircle className="w-4 h-4 shrink-0" />
                          再想想
                        </span>
                      )}

                      {isSpeechSupported() && (
                        <button
                          type="button"
                          onClick={(e) => handleReadSingleOption(idx, e)}
                          aria-label={`朗讀選項 ${OPTION_LETTERS[idx]}`}
                          title="點一下聽這個選項"
                          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                            isSpeaking && speakingTarget === idx
                              ? 'bg-[#2D8A68] text-white'
                              : 'text-[#7C7266] hover:bg-black/5 hover:text-[#2B2620]'
                          }`}
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Instant Teacher Explanation in Practice Mode */}
            {mode === 'practice' && isAnswered && (
              <div
                className={`p-5 rounded-2xl border space-y-2 ${
                  selectedOption === currentQuestion.correctIndex
                    ? 'bg-[#F3FAF6] border-[#C2E3D4]'
                    : 'bg-[#FEF7F3] border-[#F0CFC2]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="font-display font-bold text-base text-[#2B2620]">
                    {selectedOption === currentQuestion.correctIndex
                      ? '答對了！老師小補充'
                      : `正確答案是 (${OPTION_LETTERS[currentQuestion.correctIndex]}) ${currentQuestion.options[currentQuestion.correctIndex]}`}
                  </div>
                  {isSpeechSupported() && (
                    <button
                      type="button"
                      onClick={handleReadExplanation}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DFD8C8] text-[#4A4238] hover:bg-[#F5F1E6] cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#2D8A68]" />
                      {isSpeaking && speakingTarget === 'explanation' ? '停止' : '唸出解析'}
                    </button>
                  )}
                </div>
                <p className="text-sm sm:text-base text-[#4A4238] leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}

            {/* Unanswered warning for exam submit */}
            {showUnansweredNotice && (
              <div className="p-4 rounded-2xl bg-[#FDF8EE] border border-[#EED8B2] flex flex-wrap items-center justify-between gap-3 text-sm text-[#7B4F0A]">
                <span>
                  還有 <strong>{questions.length - answeredCount}</strong> 題還沒寫完，確定現在就要交卷算分數嗎？
                </span>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    const totalSec = Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000));
                    onFinish(answers, totalSec);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-[#C85A32] text-white font-semibold hover:bg-[#A84422] transition-colors cursor-pointer"
                >
                  確定交卷
                </button>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="pt-4 border-t border-[#EFEAE0] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border border-[#E0D9C8] bg-white text-[#4A4238] hover:bg-[#F5F1E6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                上一題
              </button>

              <span className="hidden sm:inline text-xs text-[#8C8274]">
                快捷鍵：1–4 選答案 · R 重聽題目
              </span>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-sm font-semibold bg-[#2D8A68] text-white hover:bg-[#237054] transition-colors cursor-pointer"
                >
                  下一題
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-sm font-semibold bg-[#2D8A68] text-white hover:bg-[#237054] transition-colors cursor-pointer"
                >
                  交卷計算分數
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right Zone: Companion Illustration + Quick Voice + Question Map */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Mascot Companion Card */}
          <div className="bg-white rounded-3xl border border-[#E6E0D3] overflow-hidden">
            <div className="aspect-[4/3] bg-[#FBF7EC] border-b border-[#EFEAE0]">
              {!imgFailed ? (
                <img
                  src={currentSubjectMeta.imageUrl}
                  alt={`${currentSubjectMeta.mascotName}陪伴練習插圖`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-display text-4xl font-bold text-[#2D8A68]">
                  {currentSubjectMeta.name}
                </div>
              )}
            </div>
            <div className="p-4 space-y-1">
              <div className="text-xs font-semibold text-[#7C7266]">
                {currentSubjectMeta.mascotName}小老師
              </div>
              <p className="text-sm text-[#2B2620] leading-relaxed">{getMascotMessage()}</p>
            </div>
          </div>

          {/* Quick Voice Controls */}
          <div className="bg-white rounded-3xl border border-[#E6E0D3] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#2B2620]">語音小幫手</h2>
              <button
                type="button"
                onClick={onOpenVoiceSettings}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2D8A68] hover:underline cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                進階設定
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#4A4238]">換題自動唸題</span>
                <input
                  type="checkbox"
                  checked={voiceSettings.autoRead}
                  onChange={(e) =>
                    onUpdateVoiceSettings({ ...voiceSettings, autoRead: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#2D8A68] cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#4A4238]">一起唸出選項</span>
                <input
                  type="checkbox"
                  checked={voiceSettings.readOptions}
                  onChange={(e) =>
                    onUpdateVoiceSettings({ ...voiceSettings, readOptions: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#2D8A68] cursor-pointer"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs text-[#7C7266]">朗讀語速</div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: '慢', value: 0.78 },
                  { label: '中', value: 0.95 },
                  { label: '快', value: 1.15 },
                ].map((spd) => {
                  const active = Math.abs(voiceSettings.rate - spd.value) < 0.05;
                  return (
                    <button
                      key={spd.value}
                      type="button"
                      onClick={() => onUpdateVoiceSettings({ ...voiceSettings, rate: spd.value })}
                      className={`py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2D8A68] text-white border-[#2D8A68]'
                          : 'bg-[#FAF8F2] text-[#4A4238] border-[#E5DFD0] hover:bg-[#EFEAE0]'
                      }`}
                    >
                      {spd.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Question Number Navigator */}
          <div className="bg-white rounded-3xl border border-[#E6E0D3] p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#6E655A] tabular-nums">
              <span className="font-display text-sm font-bold text-[#2B2620]">題號總覽</span>
              <span>
                已作答 {answeredCount} / {questions.length}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const isCurrent = idx === currentIndex;
                let btnClass = 'bg-[#FAF8F2] border-[#E5DFD0] text-[#5C5347] hover:bg-[#EFEAE0]';

                if (mode === 'practice' && ans !== undefined) {
                  btnClass =
                    ans === q.correctIndex
                      ? 'bg-[#ECF6F1] border-[#96D0B8] text-[#1D5E46]'
                      : 'bg-[#FDF2EE] border-[#E8B8A7] text-[#A84422]';
                } else if (ans !== undefined) {
                  btnClass = 'bg-[#ECF6F1] border-[#96D0B8] text-[#1D5E46]';
                }

                if (isCurrent) {
                  btnClass += ' ring-2 ring-[#2D8A68] ring-offset-1 font-bold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 rounded-xl border text-sm font-numeric transition-colors cursor-pointer ${btnClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
