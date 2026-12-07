import type { VisualAid } from '../types/quiz';

interface Props {
  aid: VisualAid;
}

export function QuestionVisualAid({ aid }: Props) {
  switch (aid.type) {
    case 'apples': {
      const renderApple = (key: string, fill: string) => (
        <svg key={key} viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <path d="M18 10 C18 6, 21 4, 24 5" stroke="#6B4F35" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M18 9 C22 7, 25 9, 23 12 C21 13, 18 11, 18 9 Z" fill="#4D9A6A" />
          <path
            d="M18 12 C12 10, 6 15, 7 22 C8 29, 13 32, 18 30 C23 32, 28 29, 29 22 C30 15, 24 10, 18 12 Z"
            fill={fill}
            stroke="#7C3022"
            strokeWidth="1.5"
          />
          <circle cx="13" cy="18" r="2" fill="#FFF4F0" opacity="0.7" />
        </svg>
      );

      return (
        <div className="flex flex-wrap items-center justify-center gap-4 py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {Array.from({ length: aid.leftCount }).map((_, i) => renderApple(`l-${i}`, '#E35B44'))}
          </div>
          <span className="font-display text-2xl font-bold text-[#9A630D] px-2">{aid.operator}</span>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {Array.from({ length: aid.rightCount }).map((_, i) => renderApple(`r-${i}`, '#F07A59'))}
          </div>
        </div>
      );
    }

    case 'clock': {
      const minuteAngle = (aid.minutes / 60) * 360;
      const hourAngle = ((aid.hours % 12) + aid.minutes / 60) * 30;
      return (
        <div className="flex justify-center py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          <svg viewBox="0 0 160 160" className="w-36 h-36" role="img" aria-label={`時鐘顯示 ${aid.hours} 點 ${aid.minutes} 分`}>
            <circle cx="80" cy="80" r="70" fill="#FFFDF8" stroke="#8E7559" strokeWidth="5" />
            <circle cx="80" cy="80" r="63" fill="none" stroke="#E8DFCF" strokeWidth="1.5" />
            {Array.from({ length: 12 }).map((_, i) => {
              const num = i + 1;
              const rad = ((num * 30 - 90) * Math.PI) / 180;
              const x = 80 + Math.cos(rad) * 49;
              const y = 80 + Math.sin(rad) * 49;
              return (
                <text
                  key={num}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-[#4A3F35] text-[13px] font-bold"
                >
                  {num}
                </text>
              );
            })}
            {/* Hour hand (short, warm red-brown) */}
            <line
              x1="80"
              y1="80"
              x2="80"
              y2="46"
              stroke="#C85A32"
              strokeWidth="5.5"
              strokeLinecap="round"
              transform={`rotate(${hourAngle} 80 80)`}
            />
            {/* Minute hand (long, forest green) */}
            <line
              x1="80"
              y1="80"
              x2="80"
              y2="29"
              stroke="#2D8A68"
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`rotate(${minuteAngle} 80 80)`}
            />
            <circle cx="80" cy="80" r="5" fill="#4A3F35" />
          </svg>
        </div>
      );
    }

    case 'fraction': {
      const cx = 80;
      const cy = 80;
      const r = 64;
      const slices = Array.from({ length: aid.denominator }).map((_, i) => {
        const startDeg = (i * 360) / aid.denominator - 90;
        const endDeg = ((i + 1) * 360) / aid.denominator - 90;
        const startRad = (startDeg * Math.PI) / 180;
        const endRad = (endDeg * Math.PI) / 180;
        const x1 = cx + r * Math.cos(startRad);
        const y1 = cy + r * Math.sin(startRad);
        const x2 = cx + r * Math.cos(endRad);
        const y2 = cy + r * Math.sin(endRad);
        const largeArc = 360 / aid.denominator > 180 ? 1 : 0;
        const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
        const filled = i < aid.numerator;
        return (
          <path
            key={i}
            d={d}
            fill={filled ? '#F2B459' : '#FFFDF8'}
            stroke="#7C6447"
            strokeWidth="2"
          />
        );
      });
      return (
        <div className="flex items-center justify-center gap-6 py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          <svg viewBox="0 0 160 160" className="w-32 h-32" role="img" aria-label={`平分成 ${aid.denominator} 份，塗色 ${aid.numerator} 份`}>
            {slices}
          </svg>
          <div className="text-sm text-[#5C5347] space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 rounded-sm bg-[#F2B459] border border-[#7C6447]" />
              <span>塗色部分：{aid.numerator} 片</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 rounded-sm bg-[#FFFDF8] border border-[#7C6447]" />
              <span>全部平分：{aid.denominator} 片</span>
            </div>
          </div>
        </div>
      );
    }

    case 'rectangle':
      return (
        <div className="flex justify-center py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          <svg viewBox="0 0 260 140" className="w-60 h-32" role="img" aria-label={`長方形：長 ${aid.widthLabel}、寬 ${aid.heightLabel}`}>
            <rect x="42" y="34" width="150" height="82" rx="4" fill="#E8F4EE" stroke="#2D8A68" strokeWidth="2.5" />
            <text x="117" y="23" textAnchor="middle" className="fill-[#2B2620] text-[14px] font-bold">
              {aid.widthLabel}
            </text>
            <text x="206" y="79" textAnchor="start" className="fill-[#2B2620] text-[14px] font-bold">
              {aid.heightLabel}
            </text>
          </svg>
        </div>
      );

    case 'triangle':
      return (
        <div className="flex justify-center py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          <svg viewBox="0 0 250 145" className="w-60 h-32" role="img" aria-label={`三角形：${aid.baseLabel}、${aid.heightLabel}`}>
            <polygon points="120,20 45,115 205,115" fill="#FDF1DB" stroke="#B67617" strokeWidth="2.5" />
            <line x1="120" y1="20" x2="120" y2="115" stroke="#C85A32" strokeWidth="2" strokeDasharray="5 4" />
            <rect x="120" y="103" width="12" height="12" fill="none" stroke="#C85A32" strokeWidth="1.5" />
            <text x="125" y="135" textAnchor="middle" className="fill-[#2B2620] text-[13px] font-bold">
              {aid.baseLabel}
            </text>
            <text x="130" y="72" textAnchor="start" className="fill-[#A84422] text-[13px] font-bold">
              {aid.heightLabel}
            </text>
          </svg>
        </div>
      );

    case 'coins':
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          {aid.items.flatMap((group, gIdx) =>
            Array.from({ length: group.count }).map((_, i) => {
              const isGold = group.value >= 50;
              const isSilver = group.value === 10;
              return (
                <div
                  key={`${gIdx}-${i}`}
                  className={`flex items-center justify-center rounded-full border-2 font-numeric font-bold shadow-xs ${
                    isGold
                      ? 'w-14 h-14 bg-[#F6DE8D] border-[#B88924] text-[#6B4A09] text-base'
                      : isSilver
                      ? 'w-12 h-12 bg-[#E9ECEF] border-[#8D99AE] text-[#3B4252] text-sm'
                      : 'w-10 h-10 bg-[#EAC3A3] border-[#A86B3E] text-[#61391B] text-xs'
                  }`}
                >
                  {group.value}元
                </div>
              );
            })
          )}
        </div>
      );

    case 'compass': {
      const dirs: { key: 'N' | 'E' | 'S' | 'W'; label: string; x: number; y: number }[] = [
        { key: 'N', label: '北', x: 80, y: 20 },
        { key: 'E', label: '？', x: 142, y: 84 },
        { key: 'S', label: '南', x: 80, y: 146 },
        { key: 'W', label: '西', x: 18, y: 84 },
      ];
      return (
        <div className="flex justify-center py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          <svg viewBox="0 0 160 160" className="w-36 h-36" role="img" aria-label="羅盤方位圖">
            <circle cx="80" cy="80" r="46" fill="#FFFDF8" stroke="#968166" strokeWidth="2.5" />
            <polygon points="80,38 72,80 88,80" fill="#D15A3B" />
            <polygon points="80,122 72,80 88,80" fill="#9BB5C9" />
            <line x1="38" y1="80" x2="122" y2="80" stroke="#B6A792" strokeWidth="1.5" />
            <circle cx="80" cy="80" r="5" fill="#4A3F35" />
            {dirs.map((d) => (
              <text
                key={d.key}
                x={d.x}
                y={d.y}
                textAnchor="middle"
                dominantBaseline="central"
                className={
                  d.key === aid.highlight
                    ? 'fill-[#C85A32] text-[18px] font-black'
                    : 'fill-[#4A3F35] text-[15px] font-bold'
                }
              >
                {d.label}
              </text>
            ))}
          </svg>
        </div>
      );
    }

    case 'magnet':
      return (
        <div className="flex items-center justify-center gap-4 py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          <div className="flex rounded-lg overflow-hidden border border-[#6E6254] font-numeric font-bold text-sm">
            <span className="px-4 py-2 bg-[#4A7FB5] text-white">S</span>
            <span className="px-4 py-2 bg-[#D65143] text-white">{aid.leftPole}</span>
          </div>
          <span className="font-display font-bold text-lg text-[#9A630D]">?</span>
          <div className="flex rounded-lg overflow-hidden border border-[#6E6254] font-numeric font-bold text-sm">
            <span className="px-4 py-2 bg-[#D65143] text-white">{aid.rightPole}</span>
            <span className="px-4 py-2 bg-[#4A7FB5] text-white">S</span>
          </div>
        </div>
      );

    case 'plant':
      return (
        <div className="flex justify-center py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          <svg viewBox="0 0 220 150" className="w-56 h-36" role="img" aria-label="植物構造示意圖">
            {/* Soil */}
            <rect x="20" y="102" width="180" height="38" rx="8" fill="#DFC9A8" />
            {/* Roots */}
            <g stroke={aid.highlightPart === 'root' ? '#C85A32' : '#8A6745'} strokeWidth={aid.highlightPart === 'root' ? '3.5' : '2.2'} fill="none" strokeLinecap="round">
              <path d="M110 102 C108 116, 95 124, 82 132" />
              <path d="M110 102 C110 118, 110 126, 110 136" />
              <path d="M110 102 C114 116, 126 124, 140 131" />
            </g>
            {/* Stem */}
            <line x1="110" y1="44" x2="110" y2="104" stroke="#4D8E5E" strokeWidth="5" strokeLinecap="round" />
            {/* Leaves */}
            <path
              d="M110 78 C85 75, 74 62, 82 55 C94 53, 106 66, 110 78 Z"
              fill={aid.highlightPart === 'leaf' ? '#2D8A68' : '#73B37E'}
              stroke={aid.highlightPart === 'leaf' ? '#17523C' : '#3C7549'}
              strokeWidth={aid.highlightPart === 'leaf' ? '2.5' : '1.5'}
            />
            <path
              d="M110 70 C135 67, 146 54, 138 47 C126 45, 114 58, 110 70 Z"
              fill={aid.highlightPart === 'leaf' ? '#2D8A68' : '#73B37E'}
              stroke={aid.highlightPart === 'leaf' ? '#17523C' : '#3C7549'}
              strokeWidth={aid.highlightPart === 'leaf' ? '2.5' : '1.5'}
            />
            {/* Flower */}
            <circle cx="110" cy="36" r="14" fill="#F6C85F" stroke="#B67B1D" strokeWidth="1.5" />
            <circle cx="110" cy="36" r="6" fill="#9A5B25" />
            {/* Highlight callout */}
            {aid.highlightPart === 'root' && (
              <text x="158" y="126" className="fill-[#A84422] text-[13px] font-bold">
                ← ？部位
              </text>
            )}
            {aid.highlightPart === 'leaf' && (
              <text x="150" y="54" className="fill-[#1F6B4F] text-[13px] font-bold">
                ← ？部位
              </text>
            )}
          </svg>
        </div>
      );

    case 'circuit':
      return (
        <div className="flex justify-center py-4 px-5 rounded-2xl bg-[#FBF9F3] border border-[#E7E2D4]">
          <svg viewBox="0 0 240 130" className="w-60 h-32" role="img" aria-label="簡單電池燈泡通路圖">
            {/* Wire loop */}
            <rect x="46" y="34" width="148" height="68" rx="14" fill="none" stroke="#4A3F35" strokeWidth="3" />
            {/* Battery at bottom */}
            <rect x="92" y="88" width="56" height="24" rx="4" fill="#3B6EA5" stroke="#244B75" strokeWidth="2" />
            <rect x="148" y="94" width="6" height="12" rx="1" fill="#C9A23F" />
            <text x="106" y="104" className="fill-white text-[12px] font-bold">-</text>
            <text x="134" y="104" className="fill-white text-[12px] font-bold">+</text>
            {/* Light bulb at top */}
            <circle cx="120" cy="34" r="17" fill="#FFF3B0" stroke="#C79221" strokeWidth="2.5" />
            <path d="M114 34 Q120 24 126 34" fill="none" stroke="#B67617" strokeWidth="2" />
            <line x1="120" y1="8" x2="120" y2="13" stroke="#E0A122" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="98" y1="18" x2="102" y2="22" stroke="#E0A122" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="142" y1="18" x2="138" y2="22" stroke="#E0A122" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      );
  }
}
