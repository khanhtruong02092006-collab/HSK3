import { VocabItem } from '../types/vocab';

export type ToneNumber = 0 | 1 | 2 | 3 | 4;

const TONE_MAP: Record<string, { base: string; tone: ToneNumber }> = {
  ā: { base: 'a', tone: 1 },
  á: { base: 'a', tone: 2 },
  ǎ: { base: 'a', tone: 3 },
  à: { base: 'a', tone: 4 },
  ē: { base: 'e', tone: 1 },
  é: { base: 'e', tone: 2 },
  ě: { base: 'e', tone: 3 },
  è: { base: 'e', tone: 4 },
  ī: { base: 'i', tone: 1 },
  í: { base: 'i', tone: 2 },
  ǐ: { base: 'i', tone: 3 },
  ì: { base: 'i', tone: 4 },
  ō: { base: 'o', tone: 1 },
  ó: { base: 'o', tone: 2 },
  ǒ: { base: 'o', tone: 3 },
  ò: { base: 'o', tone: 4 },
  ū: { base: 'u', tone: 1 },
  ú: { base: 'u', tone: 2 },
  ǔ: { base: 'u', tone: 3 },
  ù: { base: 'u', tone: 4 },
  ǖ: { base: 'ü', tone: 1 },
  ǘ: { base: 'ü', tone: 2 },
  ǚ: { base: 'ü', tone: 3 },
  ǜ: { base: 'ü', tone: 4 },
  Ā: { base: 'A', tone: 1 },
  Á: { base: 'A', tone: 2 },
  Ǎ: { base: 'A', tone: 3 },
  À: { base: 'A', tone: 4 },
  Ē: { base: 'E', tone: 1 },
  É: { base: 'E', tone: 2 },
  Ě: { base: 'E', tone: 3 },
  È: { base: 'E', tone: 4 },
  Ī: { base: 'I', tone: 1 },
  Í: { base: 'I', tone: 2 },
  Ǐ: { base: 'I', tone: 3 },
  Ì: { base: 'I', tone: 4 },
  Ō: { base: 'O', tone: 1 },
  Ó: { base: 'O', tone: 2 },
  Ǒ: { base: 'O', tone: 3 },
  Ò: { base: 'O', tone: 4 },
  Ū: { base: 'U', tone: 1 },
  Ú: { base: 'U', tone: 2 },
  Ǔ: { base: 'U', tone: 3 },
  Ù: { base: 'U', tone: 4 },
  Ǖ: { base: 'Ü', tone: 1 },
  Ǘ: { base: 'Ü', tone: 2 },
  Ǚ: { base: 'Ü', tone: 3 },
  Ǜ: { base: 'Ü', tone: 4 },
};

// Complete table of valid Mandarin pinyin syllables (lowercase, umlaut as ü)
const VALID_SYLLABLES = new Set<string>([
  'a','ai','an','ang','ao',
  'ba','bai','ban','bang','bao','bei','ben','beng','bi','bian','biao','bie','bin','bing','bo','bu',
  'ca','cai','can','cang','cao','ce','cen','ceng','cha','chai','chan','chang','chao','che','chen','cheng','chi','chong','chou','chu','chua','chuai','chuan','chuang','chui','chun','chuo','ci','cong','cou','cu','cuan','cui','cun','cuo',
  'da','dai','dan','dang','dao','de','dei','den','deng','di','dia','dian','diao','die','ding','diu','dong','dou','du','duan','dui','dun','duo',
  'e','ei','en','eng','er',
  'fa','fan','fang','fei','fen','feng','fo','fou','fu',
  'ga','gai','gan','gang','gao','ge','gei','gen','geng','gong','gou','gu','gua','guai','guan','guang','gui','gun','guo',
  'ha','hai','han','hang','hao','he','hei','hen','heng','hong','hou','hu','hua','huai','huan','huang','hui','hun','huo',
  'ji','jia','jian','jiang','jiao','jie','jin','jing','jiong','jiu','ju','juan','jue','jun',
  'ka','kai','kan','kang','kao','ke','kei','ken','keng','kong','kou','ku','kua','kuai','kuan','kuang','kui','kun','kuo',
  'la','lai','lan','lang','lao','le','lei','leng','li','lia','lian','liang','liao','lie','lin','ling','liu','lo','long','lou','lu','lü','luan','lüe','lun','luo',
  'ma','mai','man','mang','mao','me','mei','men','meng','mi','mian','miao','mie','min','ming','miu','mo','mou','mu',
  'na','nai','nan','nang','nao','ne','nei','nen','neng','ni','nian','niang','niao','nie','nin','ning','niu','nong','nou','nu','nü','nuan','nüe','nuo',
  'o','ou',
  'pa','pai','pan','pang','pao','pei','pen','peng','pi','pian','piao','pie','pin','ping','po','pou','pu',
  'qi','qia','qian','qiang','qiao','qie','qin','qing','qiong','qiu','qu','quan','que','qun',
  'ran','rang','rao','re','ren','reng','ri','rong','rou','ru','rua','ruan','rui','run','ruo','r',
  'sa','sai','san','sang','sao','se','sen','seng','sha','shai','shan','shang','shao','she','shei','shen','sheng','shi','shou','shu','shua','shuai','shuan','shuang','shui','shun','shuo','si','song','sou','su','suan','sui','sun','suo',
  'ta','tai','tan','tang','tao','te','tei','teng','ti','tian','tiao','tie','ting','tong','tou','tu','tuan','tui','tun','tuo',
  'wa','wai','wan','wang','wei','wen','weng','wo','wu',
  'xi','xia','xian','xiang','xiao','xie','xin','xing','xiong','xiu','xu','xuan','xue','xun',
  'ya','yan','yang','yao','ye','yi','yin','ying','yo','yong','you','yu','yuan','yue','yun',
  'za','zai','zan','zang','zao','ze','zei','zen','zeng','zha','zhai','zhan','zhang','zhao','zhe','zhei','zhen','zheng','zhi','zhong','zhou','zhu','zhua','zhuai','zhuan','zhuang','zhui','zhun','zhuo','zi','zong','zou','zu','zuan','zui','zun','zuo',
]);

export function detectTone(syllable: string): ToneNumber {
  for (const ch of syllable) {
    const info = TONE_MAP[ch];
    if (info) return info.tone;
  }
  return 0;
}

export function stripPinyinTones(text: string, umlautAs: 'ü' | 'u' | 'v' = 'u'): string {
  let out = '';
  for (const ch of text) {
    const info = TONE_MAP[ch];
    const base = info ? info.base : ch;
    if (base === 'ü' || base === 'Ü') {
      out += umlautAs === 'ü' ? base : umlautAs;
    } else {
      out += base;
    }
  }
  return out;
}

/** Normalize Vietnamese & Pinyin text for forgiving search */
export function normalizeForSearch(text: string): string {
  const noPinyin = stripPinyinTones(text, 'u').toLowerCase();
  return noPinyin
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'.,!?…\s]+/g, ' ')
    .trim();
}

function segmentSingleToken(token: string): string[] {
  const plain = stripPinyinTones(token, 'ü').toLowerCase();
  const n = plain.length;
  // DP: find segmentation with fewest syllables (preferring longer valid syllables, e.g., xian over xi+an)
  const dp: (string[] | null)[] = new Array(n + 1).fill(null);
  dp[0] = [];

  for (let i = 0; i < n; i++) {
    const prev = dp[i];
    if (!prev) continue;
    for (let len = Math.min(6, n - i); len >= 1; len--) {
      const subPlain = plain.slice(i, i + len);
      if (VALID_SYLLABLES.has(subPlain)) {
        const subOrig = token.slice(i, i + len);
        // A valid Mandarin syllable can contain at most 1 tone-marked character
        let toneCount = 0;
        for (const ch of subOrig) {
          if (TONE_MAP[ch]) toneCount++;
        }
        if (toneCount > 1) continue;

        const candidate = [...prev, subOrig];
        const existing = dp[i + len];
        if (!existing || candidate.length < existing.length) {
          dp[i + len] = candidate;
        }
      }
    }
  }

  return dp[n] ?? [token];
}

export function splitPinyinSyllables(pinyin: string, explicit?: string[]): string[] {
  if (explicit && explicit.length > 0) return explicit;
  const result: string[] = [];
  // Split on spaces, apostrophes, and ellipsis while keeping ellipsis tokens if present
  const parts = pinyin.split(/(\.\.\.|…|\s+|['’])/).filter((p) => p && !/^(\s+|['’])$/.test(p));
  for (const part of parts) {
    if (part === '...' || part === '…') {
      result.push(part);
    } else {
      result.push(...segmentSingleToken(part));
    }
  }
  return result;
}

export const TONE_COLOR_CLASSES: Record<ToneNumber, string> = {
  1: 'text-rose-600 dark:text-rose-400',
  2: 'text-emerald-600 dark:text-emerald-400',
  3: 'text-blue-600 dark:text-blue-400',
  4: 'text-purple-600 dark:text-purple-400',
  0: 'text-slate-500 dark:text-slate-400',
};

export const TONE_BADGE_INFO: { tone: ToneNumber; label: string; example: string; dotClass: string; textClass: string }[] = [
  { tone: 1, label: 'Thanh 1 (ngang)', example: 'mā', dotClass: 'bg-rose-500', textClass: 'text-rose-600 dark:text-rose-400' },
  { tone: 2, label: 'Thanh 2 (sắc)', example: 'má', dotClass: 'bg-emerald-500', textClass: 'text-emerald-600 dark:text-emerald-400' },
  { tone: 3, label: 'Thanh 3 (hỏi)', example: 'mǎ', dotClass: 'bg-blue-500', textClass: 'text-blue-600 dark:text-blue-400' },
  { tone: 4, label: 'Thanh 4 (huyền)', example: 'mà', dotClass: 'bg-purple-500', textClass: 'text-purple-600 dark:text-purple-400' },
  { tone: 0, label: 'Thanh nhẹ', example: 'ma', dotClass: 'bg-slate-400', textClass: 'text-slate-500 dark:text-slate-400' },
];

export interface ToneSegment {
  text: string;
  tone: ToneNumber;
  isPunctuation?: boolean;
}

/** Pair Hanzi characters with their corresponding syllable tone */
export function getHanziToneSegments(hanzi: string, pinyin: string, explicitSyllables?: string[]): ToneSegment[] {
  const syllables = splitPinyinSyllables(pinyin, explicitSyllables);
  const tones = syllables
    .filter((s) => s !== '...' && s !== '…')
    .map((s) => detectTone(s));

  const segments: ToneSegment[] = [];
  let toneIdx = 0;

  for (const ch of hanzi) {
    if (/[.…\s]/.test(ch)) {
      segments.push({ text: ch, tone: 0, isPunctuation: true });
    } else {
      const tone = toneIdx < tones.length ? tones[toneIdx] : 0;
      toneIdx++;
      segments.push({ text: ch, tone });
    }
  }
  return segments;
}

export function getPinyinToneSegments(pinyin: string, explicitSyllables?: string[]): ToneSegment[] {
  const syllables = splitPinyinSyllables(pinyin, explicitSyllables);
  return syllables.map((s) => {
    if (s === '...' || s === '…') {
      return { text: s, tone: 0, isPunctuation: true };
    }
    return { text: s, tone: detectTone(s) };
  });
}

/** Normalize user typing input for flexible matching (Hanzi, toned Pinyin, plain Pinyin, numbered Pinyin) */
function cleanPinyinForCompare(str: string, stripTones: boolean): string {
  let s = str.trim().toLowerCase();
  s = s.replace(/[’'.,!?…\-\s]+/g, '');
  if (stripTones) {
    s = stripPinyinTones(s, 'u').replace(/v/g, 'u').replace(/[1-5]/g, '');
  } else {
    s = s.replace(/v/g, 'ü');
  }
  return s;
}

function numberedToPlain(str: string): string {
  return str.trim().toLowerCase().replace(/[’'.,!?…\-\s]+/g, '').replace(/v/g, 'u');
}

function buildNumberedPinyin(pinyin: string, explicitSyllables?: string[]): string {
  const syls = splitPinyinSyllables(pinyin, explicitSyllables).filter((s) => s !== '...' && s !== '…');
  return syls
    .map((s) => {
      const tone = detectTone(s);
      const plain = stripPinyinTones(s, 'u').toLowerCase();
      return tone > 0 ? `${plain}${tone}` : plain;
    })
    .join('');
}

export function matchTypingAnswer(
  rawInput: string,
  item: VocabItem
): { correct: boolean; matchedBy: 'hanzi' | 'pinyin-tone' | 'pinyin-plain' | null } {
  const trimmed = rawInput.trim();
  if (!trimmed) return { correct: false, matchedBy: null };

  // 1. Check Hanzi match (ignoring dots/spaces for 不但...而且)
  const cleanHanziInput = trimmed.replace(/[.…\s，,]+/g, '');
  const cleanHanziTarget = item.hanzi.replace(/[.…\s，,]+/g, '');
  if (cleanHanziInput === cleanHanziTarget) {
    return { correct: true, matchedBy: 'hanzi' };
  }

  // 2. Check exact toned Pinyin match (also allow tone sandhi variants for 一/不)
  const userToned = cleanPinyinForCompare(trimmed, false);
  const targetToned = cleanPinyinForCompare(item.pinyin, false);
  if (userToned === targetToned) {
    return { correct: true, matchedBy: 'pinyin-tone' };
  }

  // Check numbered pinyin match (e.g. zhou1mo4)
  if (/[1-5]/.test(trimmed)) {
    const userNum = numberedToPlain(trimmed);
    const targetNum = buildNumberedPinyin(item.pinyin, item.syllables);
    if (userNum === targetNum) {
      return { correct: true, matchedBy: 'pinyin-tone' };
    }
  }

  // 3. Check plain Pinyin (without tones, allowing v/u/ü)
  // If user typed tone marks, make sure they didn't type WRONG tones (except 一/不 sandhi)
  const hasToneMarks = Array.from(trimmed).some((ch) => Boolean(TONE_MAP[ch]));
  const hasNumbers = /[1-5]/.test(trimmed);

  const userPlain = cleanPinyinForCompare(trimmed, true);
  const targetPlain = cleanPinyinForCompare(item.pinyin, true);

  if (userPlain === targetPlain) {
    if (!hasToneMarks && !hasNumbers) {
      return { correct: true, matchedBy: 'pinyin-plain' };
    }
    // Allow base tone for 一 (yī) or 不 (bù) when textbook writes tone sandhi (yí/yì/bú)
    const sandhiRelaxedUser = userToned.replace(/y[īíǐì]/g, 'yi').replace(/b[ūúǔù]/g, 'bu');
    const sandhiRelaxedTarget = targetToned.replace(/y[īíǐì]/g, 'yi').replace(/b[ūúǔù]/g, 'bu');
    if (sandhiRelaxedUser === sandhiRelaxedTarget) {
      return { correct: true, matchedBy: 'pinyin-tone' };
    }
  }

  return { correct: false, matchedBy: null };
}
