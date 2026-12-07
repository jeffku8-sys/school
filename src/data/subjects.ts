import type { Grade, QuizScope, SubjectId } from '../types/quiz';

export const HERO_IMAGE_URL = '/src/assets/images/hero_acorn_classroom_1796632032989.jpg';

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  mascotName: string;
  tagline: string;
  imageUrl: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  softSurface: string;
  gradeFocus: Record<Grade, string>;
}

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'chinese',
    name: '國文',
    shortName: '國',
    mascotName: '柴犬小豆',
    tagline: '字音字形、成語故事與閱讀理解',
    imageUrl: '/src/assets/images/subject_chinese_1796632033593.jpg',
    accentBg: 'bg-[#C85A32]',
    accentText: 'text-[#A84422]',
    accentBorder: 'border-[#E9C6B8]',
    softSurface: 'bg-[#FDF4F0]',
    gradeFocus: {
      1: '注音符號、量詞與基本筆畫',
      2: '形近字、相反詞與短句造詞',
      3: '成語入門、標點符號與部首',
      4: '修辭技巧、唐詩賞析與近義詞',
      5: '文言短句、成語活用與段落主旨',
      6: '古詩詞意境、句型轉換與深度閱讀',
    },
  },
  {
    id: 'english',
    name: '英文',
    shortName: '英',
    mascotName: '貓頭鷹波比',
    tagline: '單字發音、生活會話與基礎文法',
    imageUrl: '/src/assets/images/subject_english_1796632034714.jpg',
    accentBg: 'bg-[#3B6EA5]',
    accentText: 'text-[#2B5685]',
    accentBorder: 'border-[#C5D8EC]',
    softSurface: 'bg-[#F2F7FC]',
    gradeFocus: {
      1: '字母辨識、顏色、數字與問候語',
      2: '動物、水果、家人稱謂與簡單問句',
      3: '教室物品、天氣與 Be 動詞句型',
      4: '日常作息、時間表達與現在進行式',
      5: '季節食物、交通工具與一般動詞',
      6: '過去式、比較級與生活情境閱讀',
    },
  },
  {
    id: 'math',
    name: '數學',
    shortName: '數',
    mascotName: '白兔米果',
    tagline: '計算練習、圖形認識與生活應用',
    imageUrl: '/src/assets/images/subject_math_1796632033938.jpg',
    accentBg: 'bg-[#D18B1F]',
    accentText: 'text-[#9A630D]',
    accentBorder: 'border-[#EED8B2]',
    softSurface: 'bg-[#FDF8EE]',
    gradeFocus: {
      1: '20 以內加減、整點時鐘與認識形狀',
      2: '九九乘法、錢幣換算與長度概念',
      3: '三位數運算、分數入門與正方形周長',
      4: '角度與四則運算、長方形面積與小數',
      5: '因數倍數、異分母分數與三角形面積',
      6: '圓面積與圓周長、比與比值、速率應用',
    },
  },
  {
    id: 'science',
    name: '自然',
    shortName: '自',
    mascotName: '青蛙瓜瓜',
    tagline: '動植物觀察、力學電路與地球科學',
    imageUrl: '/src/assets/images/subject_science_1796632035849.jpg',
    accentBg: 'bg-[#2D8A68]',
    accentText: 'text-[#1F6B4F]',
    accentBorder: 'border-[#BCE0D1]',
    softSurface: 'bg-[#F1F9F5]',
    gradeFocus: {
      1: '四季變化、五官探索與常見植物',
      2: '磁鐵特性、影子遊戲與昆蟲成長',
      3: '水的三態、植物構造與溶解現象',
      4: '月亮盈虧、簡單電路與光線反射',
      5: '太陽運行、熱的傳播與空氣燃燒',
      6: '天氣與颱風、槓桿滑輪與生態保育',
    },
  },
  {
    id: 'social',
    name: '社會',
    shortName: '社',
    mascotName: '小熊布丁',
    tagline: '生活倫理、臺灣地理歷史與公民素養',
    imageUrl: '/src/assets/images/subject_social_1796632036244.jpg',
    accentBg: 'bg-[#7A5C99]',
    accentText: 'text-[#5C417A]',
    accentBorder: 'border-[#D7CBE6]',
    softSurface: 'bg-[#F7F4FB]',
    gradeFocus: {
      1: '家庭成員、校園禮儀與交通安全',
      2: '傳統節慶、社區服務與資源回收',
      3: '家鄉方位地圖、在地特色與生活分工',
      4: '家鄉產業、交通演變與傳統建築',
      5: '臺灣地形氣候、史前與歷史演進',
      6: '法治與公民權利、經濟理財與世界文化',
    },
  },
];

export const SUBJECT_MAP: Record<SubjectId, SubjectMeta> = SUBJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SubjectId, SubjectMeta>
);

export const GRADES: { value: Grade; label: string; stage: string }[] = [
  { value: 1, label: '一年級', stage: '低年級' },
  { value: 2, label: '二年級', stage: '低年級' },
  { value: 3, label: '三年級', stage: '中年級' },
  { value: 4, label: '四年級', stage: '中年級' },
  { value: 5, label: '五年級', stage: '高年級' },
  { value: 6, label: '六年級', stage: '高年級' },
];

export function getScopeLabel(scope: QuizScope): string {
  if (scope === 'mixed') return '全科綜合挑戰';
  return SUBJECT_MAP[scope].name;
}

export function getGradeLabel(grade: Grade): string {
  return GRADES.find((g) => g.value === grade)?.label ?? `${grade}年級`;
}
