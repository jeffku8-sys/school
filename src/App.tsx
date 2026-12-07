import { useState } from 'react';
import type { Grade, Question, QuizMode, QuizRecord, QuizScope, VoiceSettings } from './types/quiz';
import { buildQuizQuestions, getQuestionCountFor } from './data/questions';
import {
  clearQuizHistory,
  loadQuizHistory,
  loadVoiceSettings,
  saveQuizRecord,
  saveVoiceSettings,
} from './utils/storage';
import { stopSpeaking } from './utils/speech';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { HistoryView } from './components/HistoryView';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';

type AppPage = 'home' | 'quiz' | 'result' | 'history';

interface ActiveSession {
  id: number;
  grade: Grade;
  scope: QuizScope;
  mode: QuizMode;
  questions: Question[];
}

interface CompletedResult {
  grade: Grade;
  scope: QuizScope;
  mode: QuizMode;
  questions: Question[];
  answers: Record<string, number>;
  durationSec: number;
}

function calculateStars(score: number): number {
  if (score === 100) return 5;
  if (score >= 85) return 4;
  if (score >= 65) return 3;
  return 2;
}

export default function App() {
  const [page, setPage] = useState<AppPage>('home');
  const [selectedGrade, setSelectedGrade] = useState<Grade>(3);
  const [selectedMode, setSelectedMode] = useState<QuizMode>('practice');
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => loadVoiceSettings());
  const [history, setHistory] = useState<QuizRecord[]>(() => loadQuizHistory());
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  const [session, setSession] = useState<ActiveSession | null>(null);
  const [lastResult, setLastResult] = useState<CompletedResult | null>(null);

  const handleUpdateVoiceSettings = (next: VoiceSettings) => {
    setVoiceSettings(next);
    saveVoiceSettings(next);
  };

  const startQuiz = (
    grade: Grade,
    scope: QuizScope,
    requestedCount?: number,
    customQuestions?: Question[]
  ) => {
    stopSpeaking();
    const count =
      requestedCount ?? (scope === 'mixed' ? 10 : getQuestionCountFor(grade, scope));
    const questions =
      customQuestions && customQuestions.length > 0
        ? customQuestions
        : buildQuizQuestions(grade, scope, count);

    setSelectedGrade(grade);
    setSession({
      id: Date.now(),
      grade,
      scope,
      mode: selectedMode,
      questions,
    });
    setPage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishQuiz = (answers: Record<string, number>, durationSec: number) => {
    if (!session) return;
    const correctCount = session.questions.reduce(
      (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
      0
    );
    const score = Math.round((correctCount / Math.max(1, session.questions.length)) * 100);

    const record: QuizRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      grade: session.grade,
      scope: session.scope,
      mode: session.mode,
      score,
      correctCount,
      totalCount: session.questions.length,
      durationSec,
      stars: calculateStars(score),
    };

    const updatedHistory = saveQuizRecord(record);
    setHistory(updatedHistory);

    setLastResult({
      grade: session.grade,
      scope: session.scope,
      mode: session.mode,
      questions: session.questions,
      answers,
      durationSec,
    });
    setPage('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    stopSpeaking();
    setPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenHistory = () => {
    stopSpeaking();
    setPage('history');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickStart = () => {
    startQuiz(selectedGrade, 'mixed', 10);
  };

  const handleClearHistory = () => {
    clearQuizHistory();
    setHistory([]);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activePage={page}
        onGoHome={handleGoHome}
        onStartMixed={() => startQuiz(selectedGrade, 'mixed', 10)}
        onOpenHistory={handleOpenHistory}
        onOpenVoiceSettings={() => setVoiceModalOpen(true)}
        onQuickStart={handleQuickStart}
      />

      <div className="flex-1">
        {page === 'home' && (
          <HomeView
            selectedGrade={selectedGrade}
            selectedMode={selectedMode}
            voiceSettings={voiceSettings}
            history={history}
            onSelectGrade={setSelectedGrade}
            onSelectMode={setSelectedMode}
            onToggleAutoRead={() =>
              handleUpdateVoiceSettings({
                ...voiceSettings,
                autoRead: !voiceSettings.autoRead,
              })
            }
            onOpenVoiceSettings={() => setVoiceModalOpen(true)}
            onStartQuiz={(g, sc, cnt) => startQuiz(g, sc, cnt)}
          />
        )}

        {page === 'quiz' && session && (
          <QuizView
            key={session.id}
            grade={session.grade}
            scope={session.scope}
            mode={session.mode}
            questions={session.questions}
            voiceSettings={voiceSettings}
            onUpdateVoiceSettings={handleUpdateVoiceSettings}
            onOpenVoiceSettings={() => setVoiceModalOpen(true)}
            onFinish={handleFinishQuiz}
          />
        )}

        {page === 'result' && lastResult && (
          <ResultView
            grade={lastResult.grade}
            scope={lastResult.scope}
            mode={lastResult.mode}
            questions={lastResult.questions}
            answers={lastResult.answers}
            durationSec={lastResult.durationSec}
            voiceSettings={voiceSettings}
            onRetrySame={() => startQuiz(lastResult.grade, lastResult.scope)}
            onRetryWrongOnly={(wrongQs) =>
              startQuiz(lastResult.grade, lastResult.scope, wrongQs.length, wrongQs)
            }
            onBackHome={handleGoHome}
          />
        )}

        {page === 'history' && (
          <HistoryView
            records={history}
            onStartFromRecord={(g, sc) => startQuiz(g, sc)}
            onClearHistory={handleClearHistory}
            onBackHome={handleGoHome}
          />
        )}
      </div>

      {/* Mobile bottom quick-nav links when on small screens (keeps header minimal & <= 15% sticky height) */}
      <footer className="border-t border-[#E6E0D3] bg-[#F5F2E8]/80 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7C7266]">
          <p>小橡果學堂 · 國小一至六年級國語、英語、數學、自然、社會互動練習</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleGoHome}
              className="hover:text-[#2B2620] transition-colors cursor-pointer"
            >
              科目首頁
            </button>
            <button
              type="button"
              onClick={handleOpenHistory}
              className="hover:text-[#2B2620] transition-colors cursor-pointer"
            >
              學習紀錄
            </button>
            <button
              type="button"
              onClick={() => setVoiceModalOpen(true)}
              className="hover:text-[#2B2620] transition-colors cursor-pointer"
            >
              語音設定
            </button>
          </div>
        </div>
      </footer>

      <VoiceSettingsModal
        isOpen={voiceModalOpen}
        settings={voiceSettings}
        onChange={handleUpdateVoiceSettings}
        onClose={() => setVoiceModalOpen(false)}
      />
    </div>
  );
}
