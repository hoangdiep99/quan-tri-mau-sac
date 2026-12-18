import type { MonitorSpec } from '../data/monitorSchema';

/**
 * Bộ máy tìm kiếm thông minh cho mã màn hình.
 * Hỗ trợ các kiểu gõ:
 *  - "dell u 2417", "Dell-U2417H", "u2417", "2417", "DELL U2417HJ"
 *  - Gõ thiếu/thừa ký tự, sai chính tả nhẹ: "u2471h", "pa278vc", "27up85"
 *  - Tiếng Việt có/không dấu: "màn hình dell 24 inch", "man hinh asus 27"
 *  - Viết tắt hãng: "lg", "ss" (Samsung), "gb" (Gigabyte), "vs" (ViewSonic), "mac" (Apple)
 *  - Từ khóa công nghệ: "4k", "2k", "qhd", "oled", "ips black", "5k", "144hz"
 */

export interface SmartSearchResult {
  monitor: MonitorSpec;
  score: number;
  matchType: 'exact' | 'model' | 'alias' | 'partial' | 'token' | 'fuzzy';
}

const BRAND_ALIASES: Record<string, string[]> = {
  dell: ['dell', 'del', 'ultrasharp', 'alienware', 'aw'],
  asus: ['asus', 'asu', 'proart', 'rog', 'tuf'],
  lg: ['lg', 'ultrafine', 'ultragear'],
  benq: ['benq', 'ben q', 'bq'],
  apple: ['apple', 'mac', 'macbook', 'imac', 'iphone'],
  samsung: ['samsung', 'ss', 'sam sung', 'odyssey', 'viewfinity'],
  gigabyte: ['gigabyte', 'giga', 'gb', 'aorus'],
  viewsonic: ['viewsonic', 'view sonic', 'vs'],
  msi: ['msi'],
  aoc: ['aoc', 'agon'],
  hp: ['hp', 'dreamcolor'],
  lenovo: ['lenovo', 'thinkvision', 'legion'],
  philips: ['philips', 'philip', 'evnia'],
  acer: ['acer', 'predator', 'nitro', 'conceptd'],
  eizo: ['eizo', 'coloredge', 'flexscan'],
  xiaomi: ['xiaomi', 'mi', 'xiao mi'],
};

const STOPWORDS = new Set([
  'man', 'hinh', 'manhinh', 'monitor', 'display', 'screen', 'cua', 'loai', 'dong', 'model',
  'ma', 'tim', 'kiem', 'check', 'thong', 'so', 'cho', 'toi', 'minh', 'la', 'va', 'the', 'specs',
  'specifications', 'inch', 'in', 'ich', 'inches',
]);

const TECH_SYNONYMS: Record<string, string[]> = {
  '4k': ['3840', 'uhd', '4k'],
  uhd: ['3840', 'uhd'],
  '2k': ['2560', 'qhd', '2k'],
  qhd: ['2560', 'qhd'],
  fhd: ['1920', 'full hd', 'fhd'],
  fullhd: ['1920'],
  '5k': ['5120'],
  '6k': ['6016'],
  oled: ['oled'],
  qdoled: ['qd-oled'],
  woled: ['woled', 'w-oled'],
  miniled: ['mini-led'],
  ipsblack: ['ips black'],
  nanoips: ['nano ips'],
  '10bit': ['10-bit'],
  '8bit': ['8-bit'],
};

/** Bỏ dấu tiếng Việt + lowercase */
export function removeDiacritics(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/** Chuỗi chỉ còn chữ + số: "Dell U2417H-J" -> "dellu2417hj" */
export function compact(s: string): string {
  return removeDiacritics(s).replace(/[^a-z0-9]/g, '');
}

function levenshtein(a: string, b: string): number {
  // Damerau-Levenshtein (OSA): đảo 2 ký tự liền kề (2417 <-> 2471) chỉ tính 1 lỗi
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/** Khoảng cách nhỏ nhất giữa q và mọi chuỗi con cùng độ dài trong target (fuzzy substring) */
function fuzzySubstringDistance(q: string, target: string): number {
  if (q.length > target.length) return levenshtein(q, target);
  let best = Infinity;
  for (let len = Math.max(1, q.length - 1); len <= q.length + 1; len++) {
    for (let i = 0; i + len <= target.length; i++) {
      const d = levenshtein(q, target.slice(i, i + len));
      if (d < best) best = d;
      if (best === 0) return 0;
    }
  }
  return best;
}

interface ParsedQuery {
  raw: string;
  brandKey: string | null;
  core: string; // phần mã model đã ghép liền, không còn tên hãng/series
  coreWithSeries: string; // giữ lại từ series (macbook, proart...) để khớp tên sản phẩm
  tokens: string[];
  sizeHint: number | null;
}

/** Phân tích câu truy vấn: tách hãng, kích thước, ghép mã model bị gõ rời ("u 2417" -> "u2417") */
export function parseQuery(input: string): ParsedQuery {
  const raw = removeDiacritics(input).trim();
  let words = raw.split(/[\s,;/_]+/).filter(Boolean);

  let brandKey: string | null = null;
  const remaining: string[] = [];
  const withSeries: string[] = [];
  let sizeHint: number | null = null;

  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/[^a-z0-9.\-"]/g, '');
    if (!w) continue;

    // Kích thước: 27", 27inch, 23.8
    const sizeM = w.match(/^(\d{2}(?:\.\d)?)(?:"|inch|in)$/);
    if (sizeM) {
      sizeHint = parseFloat(sizeM[1]);
      continue;
    }
    if (/^\d{2}(\.\d)?$/.test(w) && (words[i + 1] === 'inch' || words[i + 1] === 'in')) {
      sizeHint = parseFloat(w);
      continue;
    }

    if (STOPWORDS.has(w)) continue;

    if (!brandKey) {
      const found = Object.entries(BRAND_ALIASES).find(([, list]) => list.includes(w));
      if (found && !/\d/.test(w)) {
        brandKey = found[0];
        // Từ series (macbook, proart, ultrasharp...) vẫn giữ để khớp tên sản phẩm
        if (w !== found[0] && w.length >= 3) withSeries.push(w);
        continue;
      }
    }
    remaining.push(w);
    withSeries.push(w);
  }

  // Ghép các mảnh mã model: chữ đơn lẻ + số ("u" "2417" -> "u2417"), "pa" "278" "cv"
  const core = compact(remaining.join(''));
  const coreWithSeries = compact(withSeries.join(''));

  return {
    raw,
    brandKey,
    core,
    coreWithSeries,
    tokens: withSeries.map(compact).filter(Boolean),
    sizeHint,
  };
}

interface IndexedMonitor {
  monitor: MonitorSpec;
  brandC: string;
  modelC: string;
  aliasesC: string[];
  haystack: string; // văn bản dài có dấu cách
  haystackC: string; // văn bản ghép liền
}

let cachedSource: MonitorSpec[] | null = null;
let cachedIndex: IndexedMonitor[] = [];

function buildIndex(list: MonitorSpec[]): IndexedMonitor[] {
  if (cachedSource === list) return cachedIndex;
  cachedIndex = list.map((m) => {
    const modelParts = m.model.split(/\s*\/\s*|\s*\(\s*|\)/).filter(Boolean);
    const aliasesC = Array.from(
      new Set([...m.aliases, ...modelParts].map(compact).filter((a) => a.length >= 2))
    );
    const haystack = removeDiacritics(
      [
        m.brand, m.series, m.model, m.fullName, m.panelType, m.panelManufacturer, m.panelModel,
        m.backlight, m.resolution, m.resolutionLabel, m.colorDepth, `${m.refreshRate}hz`,
        `${m.size}`, ...m.aliases,
      ].join(' ')
    );
    return {
      monitor: m,
      brandC: compact(m.brand),
      modelC: compact(m.model),
      aliasesC,
      haystack,
      haystackC: compact(haystack),
    };
  });
  cachedSource = list;
  return cachedIndex;
}

function brandMatches(idx: IndexedMonitor, brandKey: string): boolean {
  if (idx.brandC === brandKey) return true;
  // Series alias như "ultrasharp" -> dell, "rog" -> asus
  return idx.haystack.includes(brandKey);
}

export function smartSearch(
  list: MonitorSpec[],
  input: string,
  brandFilter = 'ALL'
): SmartSearchResult[] {
  const index = buildIndex(list);
  const filtered =
    brandFilter === 'ALL'
      ? index
      : index.filter((i) => i.brandC === compact(brandFilter));

  const q = parseQuery(input);

  if (!q.core && !q.coreWithSeries && q.sizeHint === null && !q.brandKey) {
    return filtered.map((i) => ({ monitor: i.monitor, score: 0, matchType: 'token' as const }));
  }

  const results: SmartSearchResult[] = [];

  for (const idx of filtered) {
    if (q.brandKey && !brandMatches(idx, q.brandKey)) continue;
    if (q.sizeHint !== null && Math.abs(idx.monitor.size - q.sizeHint) > 0.8) continue;

    // Chỉ gõ hãng / kích thước
    if (!q.core && !q.coreWithSeries) {
      results.push({ monitor: idx.monitor, score: 50, matchType: 'token' });
      continue;
    }

    const a = scoreCore(idx, q.core, q.tokens);
    const b =
      q.coreWithSeries && q.coreWithSeries !== q.core
        ? scoreCore(idx, q.coreWithSeries, q.tokens)
        : { score: 0, matchType: 'token' as const };
    if (b.score > 0) b.score += 100; // khớp đầy đủ cả tên series (vd "macbook pro") được ưu tiên
    let { score, matchType } = a.score >= b.score ? a : b;

    if (score > 0) {
      if (q.brandKey) score += 30;
      results.push({ monitor: idx.monitor, score, matchType });
    }
  }

  return results.sort((a, b) => b.score - a.score || b.monitor.year - a.monitor.year);
}

function scoreCore(
  idx: IndexedMonitor,
  core: string,
  qTokens: string[]
): { score: number; matchType: SmartSearchResult['matchType'] } {
  if (!core) return { score: 0, matchType: 'token' };
  {
    let score = 0;
    let matchType: SmartSearchResult['matchType'] = 'token';

    const keys = [idx.modelC, ...idx.aliasesC];

    if (keys.includes(core)) {
      score = 1000;
      matchType = 'exact';
    } else if (idx.modelC.startsWith(core) || idx.aliasesC.some((a) => a.startsWith(core))) {
      // "u2417" khớp "u2417h", "27up85" khớp "27up850nw"
      score = 900 - Math.abs(idx.modelC.length - core.length);
      matchType = 'model';
    } else if (core.length >= 3 && keys.some((k) => k.includes(core))) {
      // "2417" khớp "u2417h"
      score = 750;
      matchType = 'alias';
    } else if (core.length >= 3 && keys.some((k) => k.length >= 4 && core.includes(k))) {
      // Người dùng gõ dư: "u2417hj2016" chứa "u2417h"
      score = 700;
      matchType = 'partial';
    } else if (core.length >= 2 && idx.haystackC.includes(core)) {
      score = 500;
      matchType = 'partial';
    } else {
      // Khớp từng từ (vd "ips black 27", "4k oled")
      const tokens = qTokens.flatMap((t) => TECH_SYNONYMS[t] ?? [t]);
      const groups = qTokens.map((t) => (TECH_SYNONYMS[t] ?? [t]).map(compact));
      const allTokensHit =
        groups.length > 0 &&
        groups.every((alts) => alts.some((a) => idx.haystackC.includes(a)));
      if (allTokensHit) {
        score = 400 + tokens.length;
        matchType = 'token';
      } else if (core.length >= 4) {
        // Fuzzy: bắt lỗi gõ sai/đảo ký tự "u2471h" -> "u2417h", "pa278vc" -> "pa278cv"
        const maxDist = core.length >= 7 ? 2 : 1;
        let best = Infinity;
        for (const k of keys) {
          best = Math.min(best, fuzzySubstringDistance(core, k));
          if (best === 0) break;
        }
        if (best <= maxDist) {
          score = 300 - best * 60 - Math.min(20, Math.abs(idx.modelC.length - core.length) * 3);
          matchType = 'fuzzy';
        }
      }
    }

    return { score, matchType };
  }
}

/** Gợi ý "Có phải bạn muốn tìm..." khi không có kết quả: lấy các mã gần giống nhất */
export function suggestSimilar(list: MonitorSpec[], input: string, limit = 6): MonitorSpec[] {
  const index = buildIndex(list);
  const q = parseQuery(input);
  const core = q.core;
  if (!core) return [];

  const digits = core.replace(/\D/g, '');
  const scored = index
    .filter((i) => !q.brandKey || brandMatches(i, q.brandKey))
    .map((i) => {
      const keys = [i.modelC, ...i.aliasesC];
      let d = Infinity;
      for (const k of keys) d = Math.min(d, fuzzySubstringDistance(core, k));
      // Ưu tiên trùng cụm số (vd 2417 ~ 2419, 2414)
      const kd = i.modelC.replace(/\D/g, '');
      const digitBonus = digits.length >= 3 && kd.startsWith(digits.slice(0, 2)) ? -1 : 0;
      return { m: i.monitor, d: d + digitBonus };
    })
    .sort((a, b) => a.d - b.d);

  return scored.slice(0, limit).map((s) => s.m);
}

/** Gợi ý tự động hoàn thành khi đang gõ */
export function autocomplete(list: MonitorSpec[], input: string, limit = 8): SmartSearchResult[] {
  if (!input.trim()) return [];
  return smartSearch(list, input).slice(0, limit);
}

/** Tô sáng phần khớp trong tên model */
export function describeMatch(type: SmartSearchResult['matchType']): string {
  switch (type) {
    case 'exact':
      return 'Khớp chính xác';
    case 'model':
      return 'Khớp mã';
    case 'alias':
      return 'Khớp biến thể';
    case 'partial':
      return 'Khớp một phần';
    case 'fuzzy':
      return 'Gần đúng (sửa lỗi gõ)';
    default:
      return 'Khớp từ khóa';
  }
}
