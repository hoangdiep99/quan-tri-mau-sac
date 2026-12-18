import { CURATED_MONITORS, DISPLAY_SPECS_ALL_BRANDS, MonitorSpec } from '../data/monitors';
import { smartSearch, suggestSimilar, autocomplete, SmartSearchResult } from './smartSearch';

export type { SmartSearchResult };

export interface WebDisplaySpecResult {
  title: string;
  link: string;
  snippet: string;
  modelCode?: string;
  extractedSpecs: {
    size?: string;
    resolution?: string;
    panel?: string;
    backlight?: string;
    colorDepth?: string;
    brightness?: string;
    contrast?: string;
    refreshRate?: string;
    srgb?: string;
  };
  inferredAdvice: {
    correction: string;
    note: string;
  };
}

export interface GoogleCseConfig {
  apiKey: string;
  cx: string;
}

const STORAGE_KEY_CSE = 'colorlab_google_cse_config';
const STORAGE_KEY_CUSTOM_MONITORS = 'colorlab_custom_monitors_v2';

export function getSavedCseConfig(): GoogleCseConfig {
  const envKey = import.meta.env.VITE_GOOGLE_CSE_API_KEY || '';
  const envCx = import.meta.env.VITE_GOOGLE_CSE_CX || '';
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CSE);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        apiKey: parsed.apiKey || envKey,
        cx: parsed.cx || envCx,
      };
    }
  } catch {
    // ignore
  }
  return { apiKey: envKey, cx: envCx };
}

export function saveCseConfig(config: GoogleCseConfig): void {
  localStorage.setItem(STORAGE_KEY_CSE, JSON.stringify(config));
}

export function getCustomMonitors(): MonitorSpec[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_MONITORS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

export function addCustomMonitor(monitor: MonitorSpec): void {
  const current = getCustomMonitors();
  const updated = [monitor, ...current.filter((m) => m.id !== monitor.id)];
  localStorage.setItem(STORAGE_KEY_CUSTOM_MONITORS, JSON.stringify(updated));
}

export function addCustomMonitorsBatch(monitors: MonitorSpec[]): number {
  if (monitors.length === 0) return 0;
  const current = getCustomMonitors();
  const existingIds = new Set([...current.map((m) => m.id), ...CURATED_MONITORS.map((m) => m.id)]);
  const fresh = monitors.filter((m) => !existingIds.has(m.id));
  if (fresh.length > 0) {
    localStorage.setItem(STORAGE_KEY_CUSTOM_MONITORS, JSON.stringify([...fresh, ...current]));
  }
  return fresh.length;
}

export function getAllLocalMonitors(): MonitorSpec[] {
  return [...getCustomMonitors(), ...CURATED_MONITORS];
}

export function getBrandCounts(): Array<{ brand: string; count: number }> {
  const all = getAllLocalMonitors();
  const map = new Map<string, number>();
  for (const b of DISPLAY_SPECS_ALL_BRANDS) {
    map.set(b, 0);
  }
  for (const m of all) {
    const key =
      DISPLAY_SPECS_ALL_BRANDS.find((b) => b.toLowerCase() === m.brand.toLowerCase()) || m.brand;
    map.set(key, (map.get(key) || 0) + 1);
  }
  return Array.from(map.entries())
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => a.brand.localeCompare(b.brand));
}

let cachedAll: MonitorSpec[] | null = null;
let cachedAllKey = '';

function getStableAll(): MonitorSpec[] {
  const key = localStorage.getItem(STORAGE_KEY_CUSTOM_MONITORS) || '';
  if (!cachedAll || key !== cachedAllKey) {
    cachedAll = getAllLocalMonitors();
    cachedAllKey = key;
  }
  return cachedAll;
}

export function smartSearchMonitors(query: string, brandFilter = 'ALL'): SmartSearchResult[] {
  return smartSearch(getStableAll(), query, brandFilter);
}

export function searchLocalMonitors(query: string, brandFilter = 'ALL'): MonitorSpec[] {
  return smartSearchMonitors(query, brandFilter).map((r) => r.monitor);
}

export function suggestSimilarMonitors(query: string, limit = 6): MonitorSpec[] {
  return suggestSimilar(getStableAll(), query, limit);
}

export function autocompleteMonitors(query: string, limit = 8): SmartSearchResult[] {
  return autocomplete(getStableAll(), query, limit);
}

function inferSpecsFromText(title: string, snippet: string): WebDisplaySpecResult['extractedSpecs'] {
  const combined = `${title} ${snippet}`;
  const sizeMatch = combined.match(/(\d{2}(?:\.\d)?)\s*(?:in|inch|")/i);
  const resMatch = combined.match(/(\d{3,4}\s*[x×]\s*\d{3,4}\s*(?:pixels)?)/i);
  const panelMatch = combined.match(
    /\b(QD-OLED|W-OLED|Tandem WOLED|OLED|IPS Black|Nano IPS|AH-IPS|Fast IPS|Rapid IPS|IPS|VA|AMVA|TN|Mini-LED)\b/i
  );
  const backlightMatch = combined.match(/\b(W-LED|Mini-LED|Quantum Dot|PFS|GB-r-LED|OLED)\b/i);
  const depthMatch = combined.match(
    /\b(10\s*bits?\s*\(8\s*bits?\s*\+\s*FRC\)|10-bit|8-bit\s*\+\s*FRC|8\s*bits?|10\s*bits?)\b/i
  );
  const brightMatch = combined.match(/(\d{3,4}\s*cd\/m[²2]|\d{3,4}\s*nits)/i);
  const hzMatch = combined.match(/(\d{2,3}\s*Hz)/i);
  const srgbMatch = combined.match(/(\d{2,3}%\s*sRGB)/i);

  return {
    size: sizeMatch ? `${sizeMatch[1]}"` : undefined,
    resolution: resMatch ? resMatch[1] : undefined,
    panel: panelMatch ? panelMatch[1] : undefined,
    backlight: backlightMatch ? backlightMatch[1] : undefined,
    colorDepth: depthMatch ? depthMatch[1] : undefined,
    brightness: brightMatch ? brightMatch[1] : undefined,
    refreshRate: hzMatch ? hzMatch[1] : undefined,
    srgb: srgbMatch ? srgbMatch[1] : undefined,
  };
}

function inferCalibrationAdvice(panel?: string, backlight?: string) {
  const p = `${panel || ''} ${backlight || ''}`.toLowerCase();
  if (p.includes('oled')) {
    return {
      correction: 'RGB OLED / QD-OLED Spectral Correction + Bật White Drift Compensation',
      note: 'Tấm nền tự phát sáng OLED cần bật bù trôi sáng (White Drift Compensation) trong DisplayCAL.',
    };
  }
  if (p.includes('nano ips') || p.includes('ips black') || p.includes('pfs') || p.includes('quantum')) {
    return {
      correction: 'LCD PFS Phosphor / Quantum Dot Wide Gamut LED',
      note: 'Màn hình dải màu rộng (Wide Gamut) cần nạp đúng file phổ quang học PFS/QD cho mắt đo i1 Display Pro.',
    };
  }
  if (p.includes('mini-led')) {
    return {
      correction: 'Mini-LED PFS / Quantum Dot + Tắt Local Dimming khi đo SDR LUT',
      note: 'Kiểm tra chế độ Local Dimming trước khi đo các patch xám.',
    };
  }
  return {
    correction: 'LCD White LED family (hoặc PFS Phosphor nếu màn phủ >90% DCI-P3)',
    note: 'Đưa màn hình về Native / Custom RGB, cân về chuẩn D65 (6500K), Gamma 2.2 và độ sáng 120–160 cd/m².',
  };
}

export async function searchDisplaySpecificationsViaGoogle(
  query: string,
  config: GoogleCseConfig
): Promise<WebDisplaySpecResult[]> {
  if (!config.apiKey || !config.cx || !query.trim()) {
    return [];
  }

  const q = `site:displayspecifications.com/en/model ${query.trim()}`;
  const url = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(
    config.apiKey
  )}&cx=${encodeURIComponent(config.cx)}&q=${encodeURIComponent(q)}&num=5`;

  const res = await fetch(url);
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(
      errData?.error?.message || `Google Custom Search API trả về lỗi HTTP ${res.status}`
    );
  }

  const data = await res.json();
  const items: Array<{
    title?: string;
    link?: string;
    snippet?: string;
    pagemap?: { metatags?: Array<Record<string, string>> };
  }> = data.items || [];

  return items.map((item) => {
    const title = (item.title || '').replace(/\s*-\s*Specifications.*$/i, '').trim();
    const metaDesc = item.pagemap?.metatags?.[0]?.['og:description'] || '';
    const fullSnippet = [metaDesc, item.snippet || ''].filter(Boolean).join(' • ');
    const extracted = inferSpecsFromText(title, fullSnippet);
    const inferredAdvice = inferCalibrationAdvice(extracted.panel, extracted.backlight);

    return {
      title: title || query,
      link: item.link || getDisplaySpecsDirectSearchUrl(query),
      snippet: item.snippet || metaDesc || 'Xem bảng thông số tấm nền chi tiết trên DisplaySpecifications.com',
      extractedSpecs: extracted,
      inferredAdvice,
    };
  });
}

export function getDisplaySpecsDirectSearchUrl(query: string): string {
  const q = encodeURIComponent(`site:displayspecifications.com/en/model ${query.trim()}`);
  return `https://www.google.com/search?q=${q}`;
}

export function getDisplaySpecsBrandUrl(brand: string): string {
  const q = encodeURIComponent(`site:displayspecifications.com/en/brand ${brand}`);
  return `https://www.google.com/search?q=${q}`;
}

export function getDisplaySpecsHomeUrl(): string {
  return 'https://www.displayspecifications.com/en';
}
