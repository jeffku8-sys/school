interface HeaderProps {
  activePage: 'home' | 'quiz' | 'result' | 'history';
  onGoHome: () => void;
  onStartMixed: () => void;
  onOpenHistory: () => void;
  onOpenVoiceSettings: () => void;
  onQuickStart: () => void;
}

export function Header({
  activePage,
  onGoHome,
  onStartMixed,
  onOpenHistory,
  onOpenVoiceSettings,
  onQuickStart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F9F7F1]/95 backdrop-blur-sm border-b border-[#E5DFD0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D8A68] rounded-lg"
        >
          <svg viewBox="0 0 32 32" className="w-7 h-7 shrink-0" aria-hidden="true">
            <path d="M16 4 C16 6.5, 17.5 8, 17.5 8" stroke="#6E4F33" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path
              d="M6 14 C6 9, 10.5 7, 16 7 C21.5 7, 26 9, 26 14 Z"
              fill="#8D613B"
              stroke="#5A3C22"
              strokeWidth="1.6"
            />
            <path
              d="M8.5 14 H23.5 C23.5 22, 20.5 27.5, 16 28.5 C11.5 27.5, 8.5 22, 8.5 14 Z"
              fill="#E5A95E"
              stroke="#5A3C22"
              strokeWidth="1.6"
            />
            <path d="M12.5 19.5 C13.5 21, 18.5 21, 19.5 19.5" stroke="#5A3C22" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <circle cx="12.5" cy="17.2" r="1.1" fill="#5A3C22" />
            <circle cx="19.5" cy="17.2" r="1.1" fill="#5A3C22" />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-[#2B2620]">
            小橡果學堂
          </span>
        </button>

        {/* Zone 2: Clean Single-line Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5347]" aria-label="主要導覽">
          <button
            type="button"
            onClick={onGoHome}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activePage === 'home'
                ? 'text-[#2B2620] font-semibold border-[#2D8A68]'
                : 'border-transparent hover:text-[#2B2620]'
            }`}
          >
            科目練習
          </button>
          <button
            type="button"
            onClick={onStartMixed}
            className="py-1 border-b-2 border-transparent hover:text-[#2B2620] transition-colors whitespace-nowrap shrink-0"
          >
            全科挑戰
          </button>
          <button
            type="button"
            onClick={onOpenHistory}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activePage === 'history'
                ? 'text-[#2B2620] font-semibold border-[#2D8A68]'
                : 'border-transparent hover:text-[#2B2620]'
            }`}
          >
            學習紀錄
          </button>
          <button
            type="button"
            onClick={onOpenVoiceSettings}
            className="py-1 border-b-2 border-transparent hover:text-[#2B2620] transition-colors whitespace-nowrap shrink-0"
          >
            語音設定
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {activePage === 'quiz' ? (
            <button
              type="button"
              onClick={onGoHome}
              className="px-4 py-2 text-sm font-medium rounded-xl border border-[#D8D0BE] bg-white text-[#2B2620] hover:bg-[#F3EFE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              返回選課
            </button>
          ) : (
            <button
              type="button"
              onClick={onQuickStart}
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-[#2D8A68] text-white hover:bg-[#237054] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              快速抽考
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
