import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Headphones, SlidersHorizontal, Volume2 } from 'lucide-react';
import type { Grade, QuizMode, QuizRecord, QuizScope, VoiceSettings } from '../types/quiz';
import { GRADES, HERO_IMAGE_URL, SUBJECTS, getGradeLabel } from '../data/subjects';
import { getQuestionCountFor } from '../data/questions';

interface HomeViewProps {
  selectedGrade: Grade;
  selectedMode: QuizMode;
  voiceSettings: VoiceSettings;
  history: QuizRecord[];
  onSelectGrade: (grade: Grade) => void;
  onSelectMode: (mode: QuizMode) => void;
  onToggleAutoRead: () => void;
  onOpenVoiceSettings: () => void;
  onStartQuiz: (grade: Grade, scope: QuizScope, count: number) => void;
}

export function HomeView({
  selectedGrade,
  selectedMode,
  voiceSettings,
  history,
  onSelectGrade,
  onSelectMode,
  onToggleAutoRead,
  onOpenVoiceSettings,
  onStartQuiz,
}: HomeViewProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const getLatestScore = (scope: QuizScope): QuizRecord | undefined => {
    return history.find((r) => r.grade === selectedGrade && r.scope === scope);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-12">
      {/* Hero Split Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white rounded-3xl border border-[#E6E0D3] p-7 sm:p-9">
          <div className="space-y-5">
            <p className="text-sm font-medium text-[#2D8A68]">
              國小一至六年級 · 五大科目 · 自動語音唸題
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-[1.2] text-[#2B2620] [text-wrap:balance]">
              小橡果學堂，陪你快樂寫考卷
            </h1>
            <p className="text-base text-[#5C5347] leading-relaxed max-w-prose">
              挑選你的年級與科目，森林小夥伴會自動用溫柔的語音幫你唸出題目與選項，寫完立刻計算分數並附上詳細圖解。
            </p>
          </div>

          <div className="pt-8 mt-6 border-t border-[#EFEAE0] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartQuiz(selectedGrade, 'chinese', 6)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2D8A68] text-white font-semibold text-sm hover:bg-[#237054] transition-colors cursor-pointer"
            >
              <span>開始 {getGradeLabel(selectedGrade)} 練習</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onStartQuiz(selectedGrade, 'mixed', 10)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F6F2E8] text-[#2B2620] font-semibold text-sm border border-[#E2DAC9] hover:bg-[#ECE6D8] transition-colors cursor-pointer"
            >
              <span>全科綜合 10 題</span>
            </button>
          </div>
        </div>

        {/* Hero Illustration Frame */}
        <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-[#E6E0D3] bg-[#FBF7EC] min-h-[260px] lg:min-h-[340px]">
          {!failedImages['hero'] ? (
            <img
              src={HERO_IMAGE_URL}
              alt="小松鼠與小熊在陽光教室木桌前開心寫練習本的可愛繪本插圖"
              referrerPolicy="no-referrer"
              onError={() => markImageFailed('hero')}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#6E655A]">
              <BookOpen className="w-12 h-12 text-[#2D8A68] mb-3" />
              <p className="font-display text-lg font-bold text-[#2B2620]">小橡果繪本教室</p>
            </div>
          )}
        </div>
      </section>

      {/* Step 1: Grade Selector + Mode & Voice Bar */}
      <section aria-labelledby="grade-heading" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 id="grade-heading" className="font-display text-2xl font-bold text-[#2B2620]">
              01. 選擇年級與測驗方式
            </h2>
            <p className="text-sm text-[#6E655A] mt-1">
              依照國小一到六年級課綱設計題目難度，隨時都能自由切換
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            <button
              type="button"
              onClick={onToggleAutoRead}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-medium transition-colors whitespace-nowrap cursor-pointer ${
                voiceSettings.autoRead
                  ? 'bg-[#ECF6F1] border-[#B6DCCB] text-[#1D5E46]'
                  : 'bg-white border-[#E3DDD0] text-[#6E655A] hover:bg-[#F5F1E6]'
              }`}
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>自動語音唸題：{voiceSettings.autoRead ? '已開啟' : '已關閉'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenVoiceSettings}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E3DDD0] bg-white text-[#4A4238] hover:bg-[#F5F1E6] font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span>調整語速</span>
            </button>
          </div>
        </div>

        {/* Grade Segmented Buttons */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {GRADES.map((g) => {
            const isSelected = selectedGrade === g.value;
            return (
              <button
                key={g.value}
                type="button"
                onClick={() => onSelectGrade(g.value)}
                aria-pressed={isSelected}
                className={`py-3.5 px-3 rounded-2xl border text-center transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[#2D8A68] text-white border-[#2D8A68] shadow-sm -translate-y-0.5'
                    : 'bg-white text-[#2B2620] border-[#E6E0D3] hover:border-[#B6DCCB] hover:bg-[#F7FBF9]'
                }`}
              >
                <div className="font-display text-base sm:text-lg font-bold whitespace-nowrap">
                  {g.label}
                </div>
                <div
                  className={`text-xs mt-0.5 ${
                    isSelected ? 'text-[#DCF3E8]' : 'text-[#7C7266]'
                  }`}
                >
                  {g.stage}
                </div>
              </button>
            );
          })}
        </div>

        {/* Mode Toggle Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-[#E6E0D3]">
          <div className="flex items-center gap-2.5 text-sm text-[#4A4238]">
            <Headphones className="w-4 h-4 text-[#2D8A68] shrink-0" />
            <span>
              目前設定：<strong className="text-[#2B2620]">{getGradeLabel(selectedGrade)}</strong>
              <span className="mx-1.5 text-[#BDB4A4]">·</span>
              {selectedMode === 'practice'
                ? '練習模式（每題作答後立即顯示解析）'
                : '模擬考模式（全部作答完畢再統一交卷算分）'}
            </span>
          </div>

          <div
            className="inline-flex p-1 rounded-xl bg-[#F3EFE4] shrink-0 self-start sm:self-auto"
            role="group"
            aria-label="作答模式切換"
          >
            <button
              type="button"
              onClick={() => onSelectMode('practice')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedMode === 'practice'
                  ? 'bg-white text-[#2B2620] shadow-xs'
                  : 'text-[#6E655A] hover:text-[#2B2620]'
              }`}
            >
              練習模式
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('exam')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedMode === 'exam'
                  ? 'bg-white text-[#2B2620] shadow-xs'
                  : 'text-[#6E655A] hover:text-[#2B2620]'
              }`}
            >
              模擬考模式
            </button>
          </div>
        </div>
      </section>

      {/* Step 2: Subject Gallery (3x2 Balanced Grid) */}
      <section aria-labelledby="subject-heading" className="space-y-5">
        <div>
          <h2 id="subject-heading" className="font-display text-2xl font-bold text-[#2B2620]">
            02. 挑選練習科目
          </h2>
          <p className="text-sm text-[#6E655A] mt-1">
            點選想練習的科目卡片，立即展開 {getGradeLabel(selectedGrade)} 語音互動測驗
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SUBJECTS.map((subj) => {
            const count = getQuestionCountFor(selectedGrade, subj.id);
            const latest = getLatestScore(subj.id);
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => onStartQuiz(selectedGrade, subj.id, count)}
                className="group text-left bg-white rounded-3xl border border-[#E6E0D3] overflow-hidden flex flex-col transition-all duration-150 hover:border-[#B9B09D] hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D8A68] cursor-pointer"
              >
                <div className="aspect-[4/3] w-full bg-[#FBF7EC] overflow-hidden border-b border-[#EFEAE0]">
                  {!failedImages[subj.id] ? (
                    <img
                      src={subj.imageUrl}
                      alt={`${subj.name}科可愛繪本插圖：${subj.mascotName}`}
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(subj.id)}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center ${subj.softSurface}`}>
                      <span className={`font-display text-5xl font-bold ${subj.accentText}`}>
                        {subj.shortName}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-[#2B2620]">
                        {subj.name}
                      </h3>
                      <span className="text-xs font-medium text-[#7C7266] tabular-nums">
                        {subj.mascotName} · {count} 題
                      </span>
                    </div>
                    <p className="text-sm text-[#5C5347] leading-relaxed">
                      {subj.gradeFocus[selectedGrade]}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F2EDE2] flex items-center justify-between text-sm">
                    {latest ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D8A68] tabular-nums">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        上次 {latest.score} 分
                      </span>
                    ) : (
                      <span className="text-xs text-[#8C8274]">尚未測驗</span>
                    )}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#2D8A68] group-hover:translate-x-0.5 transition-transform">
                      開始作答
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {/* 6th Card: Mixed 5-Subject Challenge (bespoke inline SVG storybook illustration) */}
          <button
            type="button"
            onClick={() => onStartQuiz(selectedGrade, 'mixed', 10)}
            className="group text-left bg-white rounded-3xl border border-[#E6E0D3] overflow-hidden flex flex-col transition-all duration-150 hover:border-[#B6DCCB] hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D8A68] cursor-pointer"
          >
            <div className="aspect-[4/3] w-full bg-[#F5F9F5] border-b border-[#E7EFE9] flex items-center justify-center p-6">
              <svg viewBox="0 0 280 200" className="w-full h-full max-w-[240px]" aria-hidden="true">
                {/* Soft sunlit backdrop hill */}
                <ellipse cx="140" cy="170" rx="115" ry="22" fill="#DCECE1" />
                {/* Open storybook notebook */}
                <path
                  d="M52 145 L136 154 L136 74 L58 66 Z"
                  fill="#FFFDF8"
                  stroke="#5E4D3C"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M228 145 L144 154 L144 74 L222 66 Z"
                  fill="#FFFDF8"
                  stroke="#5E4D3C"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <line x1="140" y1="74" x2="140" y2="155" stroke="#5E4D3C" strokeWidth="2.5" />
                {/* Left page lines */}
                <line x1="72" y1="92" x2="120" y2="96" stroke="#C85A32" strokeWidth="3" strokeLinecap="round" />
                <line x1="72" y1="108" x2="116" y2="112" stroke="#D18B1F" strokeWidth="3" strokeLinecap="round" />
                <line x1="72" y1="124" x2="112" y2="128" stroke="#3B6EA5" strokeWidth="3" strokeLinecap="round" />
                {/* Right page star emblem */}
                <polygon
                  points="185,84 191,98 206,99 194,109 198,124 185,116 172,124 176,109 164,99 179,98"
                  fill="#F4C152"
                  stroke="#9A630D"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {/* Five floating subject tokens */}
                <circle cx="72" cy="40" r="15" fill="#FDF4F0" stroke="#C85A32" strokeWidth="2" />
                <text x="72" y="45" textAnchor="middle" className="fill-[#A84422] text-[13px] font-bold">國</text>
                <circle cx="106" cy="26" r="15" fill="#F2F7FC" stroke="#3B6EA5" strokeWidth="2" />
                <text x="106" y="31" textAnchor="middle" className="fill-[#2B5685] text-[13px] font-bold">英</text>
                <circle cx="140" cy="20" r="15" fill="#FDF8EE" stroke="#D18B1F" strokeWidth="2" />
                <text x="140" y="25" textAnchor="middle" className="fill-[#9A630D] text-[13px] font-bold">數</text>
                <circle cx="174" cy="26" r="15" fill="#F1F9F5" stroke="#2D8A68" strokeWidth="2" />
                <text x="174" y="31" textAnchor="middle" className="fill-[#1F6B4F] text-[13px] font-bold">自</text>
                <circle cx="208" cy="40" r="15" fill="#F7F4FB" stroke="#7A5C99" strokeWidth="2" />
                <text x="208" y="45" textAnchor="middle" className="fill-[#5C417A] text-[13px] font-bold">社</text>
              </svg>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-[#2B2620]">
                    全科綜合挑戰
                  </h3>
                  <span className="text-xs font-medium text-[#7C7266] tabular-nums">
                    五大科混合 · 10 題
                  </span>
                </div>
                <p className="text-sm text-[#5C5347] leading-relaxed">
                  從國文、英文、數學、自然、社會各抽 2 題，檢驗綜合實力！
                </p>
              </div>

              <div className="pt-3 border-t border-[#F2EDE2] flex items-center justify-between text-sm">
                {getLatestScore('mixed') ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D8A68] tabular-nums">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    上次 {getLatestScore('mixed')!.score} 分
                  </span>
                ) : (
                  <span className="text-xs text-[#8C8274]">綜合評量推薦</span>
                )}
                <span className="inline-flex items-center gap-1 font-semibold text-[#2D8A68] group-hover:translate-x-0.5 transition-transform">
                  開始挑戰
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </button>
        </div>
      </section>
    </main>
  );
}
