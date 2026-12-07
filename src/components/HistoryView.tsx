import { useState } from 'react';
import { ArrowRight, BookOpen, Star, Trash2 } from 'lucide-react';
import type { Grade, QuizRecord, QuizScope } from '../types/quiz';
import { GRADES, getGradeLabel, getScopeLabel } from '../data/subjects';

interface HistoryViewProps {
  records: QuizRecord[];
  onStartFromRecord: (grade: Grade, scope: QuizScope) => void;
  onClearHistory: () => void;
  onBackHome: () => void;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${month}/${day} ${hh}:${mm}`;
}

export function HistoryView({
  records,
  onStartFromRecord,
  onClearHistory,
  onBackHome,
}: HistoryViewProps) {
  const [gradeFilter, setGradeFilter] = useState<Grade | 'all'>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered =
    gradeFilter === 'all' ? records : records.filter((r) => r.grade === gradeFilter);

  const totalStars = records.reduce((sum, r) => sum + r.stars, 0);
  const avgScore =
    records.length > 0
      ? Math.round(records.reduce((sum, r) => sum + r.score, 0) / records.length)
      : 0;
  const bestScore =
    records.length > 0 ? Math.max(...records.map((r) => r.score)) : 0;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2B2620]">我的學習紀錄本</h1>
          <p className="text-sm text-[#6E655A] mt-1">
            每次完成練習的分數和星星都會自動保存在這裡
          </p>
        </div>

        {records.length > 0 && (
          <div>
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#8B3214] border border-[#EBC6B8] bg-white hover:bg-[#FDF4F0] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                清除全部紀錄
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#8B3214] font-medium">確定要清空嗎？</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#C85A32] text-white hover:bg-[#A84422] cursor-pointer"
                >
                  確定清空
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DFD8C8] text-[#4A4238] hover:bg-[#F5F1E6] cursor-pointer"
                >
                  取消
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Summary Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white rounded-2xl border border-[#E6E0D3] p-5">
          <div className="text-xs text-[#7C7266]">累積測驗次數</div>
          <div className="font-display text-2xl font-bold text-[#2B2620] mt-1">
            {records.length} 次
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E6E0D3] p-5">
          <div className="text-xs text-[#7C7266]">平均分數</div>
          <div className="font-display text-2xl font-bold text-[#2D8A68] mt-1">
            {avgScore} 分
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E6E0D3] p-5">
          <div className="text-xs text-[#7C7266]">最高紀錄</div>
          <div className="font-display text-2xl font-bold text-[#2B2620] mt-1">
            {bestScore} 分
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E6E0D3] p-5">
          <div className="text-xs text-[#7C7266]">收集星星數</div>
          <div className="font-display text-2xl font-bold text-[#C28A0A] mt-1 inline-flex items-center gap-1.5">
            <Star className="w-5 h-5 fill-[#EAB308] text-[#C28A0A]" />
            {totalStars}
          </div>
        </div>
      </section>

      {/* Grade Filter */}
      {records.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setGradeFilter('all')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
              gradeFilter === 'all'
                ? 'bg-[#2D8A68] text-white border-[#2D8A68]'
                : 'bg-white text-[#5C5347] border-[#E3DDD0] hover:bg-[#F5F1E6]'
            }`}
          >
            全部年級
          </button>
          {GRADES.map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => setGradeFilter(g.value)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                gradeFilter === g.value
                  ? 'bg-[#2D8A68] text-white border-[#2D8A68]'
                  : 'bg-white text-[#5C5347] border-[#E3DDD0] hover:bg-[#F5F1E6]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      )}

      {/* Records List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E6E0D3] p-12 text-center space-y-4">
          <BookOpen className="w-10 h-10 text-[#2D8A68] mx-auto" />
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#2B2620]">
              {records.length === 0 ? '還沒有任何測驗紀錄喔！' : '這個年級還沒有測驗紀錄'}
            </h2>
            <p className="text-sm text-[#6E655A]">
              回到首頁挑選一個喜歡的科目，完成第一張考卷收集星星吧！
            </p>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D8A68] text-white text-sm font-semibold hover:bg-[#237054] transition-colors cursor-pointer"
          >
            前往選課練習
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E6E0D3] divide-y divide-[#EFEAE0] overflow-hidden">
          {filtered.map((rec) => (
            <div
              key={rec.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FCFBF7] transition-colors"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-bold text-[#2B2620]">
                    {getGradeLabel(rec.grade)} · {getScopeLabel(rec.scope)}
                  </span>
                  <span className="text-xs text-[#7C7266]">
                    {rec.mode === 'practice' ? '練習模式' : '模擬考模式'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E655A] tabular-nums">
                  <span>{formatDate(rec.timestamp)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    答對 {rec.correctCount} / {rec.totalCount} 題
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>用時 {rec.durationSec} 秒</span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-5">
                <div className="flex items-center gap-3 tabular-nums">
                  <div className="flex items-center gap-0.5" aria-label={`${rec.stars} 顆星`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rec.stars
                            ? 'fill-[#EAB308] text-[#C28A0A]'
                            : 'fill-[#EFEAE0] text-[#D8D0BE]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-display text-xl font-bold text-[#2D8A68] w-14 text-right">
                    {rec.score} 分
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onStartFromRecord(rec.grade, rec.scope)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#DED7C6] bg-white text-[#2B2620] hover:bg-[#F3EFE4] transition-colors whitespace-nowrap cursor-pointer"
                >
                  再練一次
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
