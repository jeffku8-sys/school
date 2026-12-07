import { useEffect, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import type { VoiceSettings } from '../types/quiz';
import { getAvailableVoices, isSpeechSupported, speakSegments, stopSpeaking } from '../utils/speech';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  settings: VoiceSettings;
  onChange: (next: VoiceSettings) => void;
  onClose: () => void;
}

const SPEED_OPTIONS = [
  { label: '慢速（低年級推薦）', value: 0.78 },
  { label: '適中語速', value: 0.95 },
  { label: '稍快語速', value: 1.15 },
];

export function VoiceSettingsModal({
  isOpen,
  settings,
  onChange,
  onClose,
}: VoiceSettingsModalProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (!isOpen || !isSpeechSupported()) return;
    const load = () => setVoices(getAvailableVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const zhVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('zh'));
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const supported = isSpeechSupported();

  const handleTest = () => {
    if (testing) {
      stopSpeaking();
      setTesting(false);
      return;
    }
    speakSegments(
      [
        { text: '小朋友你好！歡迎來到小橡果學堂，我們一起快樂練習寫考卷吧！', lang: 'zh-TW' },
        { text: 'Good job! You can do it!', lang: 'en-US' },
      ],
      settings,
      {
        onStart: () => setTesting(true),
        onEnd: () => setTesting(false),
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2620]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-settings-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#FFFDF8] border border-[#E5DFD0] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDE8DB]">
          <h2 id="voice-settings-title" className="font-display text-xl font-bold text-[#2B2620]">
            語音唸題與音效設定
          </h2>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            aria-label="關閉設定視窗"
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#6E655A] hover:bg-[#F2EDE0] hover:text-[#2B2620] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {!supported && (
            <div className="p-4 rounded-xl bg-[#FDF4F0] border border-[#E9C6B8] text-sm text-[#92391C]">
              目前的瀏覽器不支援語音朗讀功能（Web Speech API），建議改用 Chrome、Edge 或 Safari 開啟以體驗自動唸題。
            </div>
          )}

          {/* Toggles */}
          <div className="space-y-3">
            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-white border border-[#EAE4D6] cursor-pointer">
              <div>
                <div className="font-semibold text-sm text-[#2B2620]">換題時自動唸出題目</div>
                <div className="text-xs text-[#6E655A] mt-0.5">進入新題目時，語音老師會立刻開始朗讀</div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoRead}
                onChange={(e) => onChange({ ...settings, autoRead: e.target.checked })}
                className="w-5 h-5 accent-[#2D8A68] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-white border border-[#EAE4D6] cursor-pointer">
              <div>
                <div className="font-semibold text-sm text-[#2B2620]">連同 A、B、C、D 選項一起唸</div>
                <div className="text-xs text-[#6E655A] mt-0.5">適合低年級小朋友用聽的練習作答</div>
              </div>
              <input
                type="checkbox"
                checked={settings.readOptions}
                onChange={(e) => onChange({ ...settings, readOptions: e.target.checked })}
                className="w-5 h-5 accent-[#2D8A68] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-white border border-[#EAE4D6] cursor-pointer">
              <div>
                <div className="font-semibold text-sm text-[#2B2620]">作答後自動唸出解析</div>
                <div className="text-xs text-[#6E655A] mt-0.5">練習模式答完題後，自動朗讀老師講解</div>
              </div>
              <input
                type="checkbox"
                checked={settings.readExplanation}
                onChange={(e) => onChange({ ...settings, readExplanation: e.target.checked })}
                className="w-5 h-5 accent-[#2D8A68] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-white border border-[#EAE4D6] cursor-pointer">
              <div>
                <div className="font-semibold text-sm text-[#2B2620]">答題提示音效</div>
                <div className="text-xs text-[#6E655A] mt-0.5">答對與完成測驗時播放輕快木琴提示音</div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEffects}
                onChange={(e) => onChange({ ...settings, soundEffects: e.target.checked })}
                className="w-5 h-5 accent-[#2D8A68] cursor-pointer"
              />
            </label>
          </div>

          {/* Speech Speed */}
          <div>
            <div className="text-sm font-semibold text-[#2B2620] mb-2">朗讀速度</div>
            <div className="grid grid-cols-3 gap-2">
              {SPEED_OPTIONS.map((opt) => {
                const active = Math.abs(settings.rate - opt.value) < 0.05;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ ...settings, rate: opt.value })}
                    className={`px-3 py-2.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2D8A68] text-white border-[#2D8A68]'
                        : 'bg-white text-[#4A4238] border-[#E3DDD0] hover:bg-[#F5F1E6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice selectors */}
          {zhVoices.length > 0 && (
            <div>
              <label htmlFor="zh-voice-select" className="block text-sm font-semibold text-[#2B2620] mb-1.5">
                中文朗讀聲音
              </label>
              <select
                id="zh-voice-select"
                value={settings.zhVoiceURI}
                onChange={(e) => onChange({ ...settings, zhVoiceURI: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-[#DFD8C8] text-[#2B2620] focus:outline-2 focus:outline-[#2D8A68]"
              >
                <option value="">自動選擇最適合的台灣國語聲音</option>
                {zhVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}

          {enVoices.length > 0 && (
            <div>
              <label htmlFor="en-voice-select" className="block text-sm font-semibold text-[#2B2620] mb-1.5">
                英文朗讀聲音（英文科專用）
              </label>
              <select
                id="en-voice-select"
                value={settings.enVoiceURI}
                onChange={(e) => onChange({ ...settings, enVoiceURI: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-[#DFD8C8] text-[#2B2620] focus:outline-2 focus:outline-[#2D8A68]"
              >
                <option value="">自動選擇美式英語聲音</option>
                {enVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-4 bg-[#F6F2E8] border-t border-[#EAE4D6]">
          <button
            type="button"
            disabled={!supported}
            onClick={handleTest}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl border border-[#D4CCB8] bg-white text-[#2B2620] hover:bg-[#EFEADB] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#2D8A68]" />
            {testing ? '停止試聽' : '試聽雙語語音'}
          </button>

          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#2D8A68] text-white hover:bg-[#237054] transition-colors cursor-pointer"
          >
            完成設定
          </button>
        </div>
      </div>
    </div>
  );
}
