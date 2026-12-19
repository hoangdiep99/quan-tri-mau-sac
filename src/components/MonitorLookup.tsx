import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Monitor,
  ExternalLink,
  Sliders,
  Sparkles,
  Settings,
  Plus,
  CheckCircle2,
  Info,
  Layers,
  Sun,
  Gauge,
  Cpu,
  Globe,
  X,
  Loader2,
  Rss,
  Grid,
  FileCode2,
  ClipboardPaste,
  ChevronDown,
  ChevronUp,
  Scale,
  Link2,
  Check,
  Wrench,
} from 'lucide-react';
import { buildMonitor, MonitorSpec } from '../data/monitors';
import { MonitorCompareBar, MonitorCompareModal } from './MonitorCompareModal';
import {
  DEFAULT_RSS_ITEMS,
  getSavedRssItems,
  parseDisplaySpecsRssXml,
  parsePastedDisplaySpecsPage,
  RssNewsItem,
  saveRssItems,
} from '../data/rssFeedData';
import {
  addCustomMonitor,
  addCustomMonitorsBatch,
  getBrandCounts,
  getDisplaySpecsBrandUrl,
  getDisplaySpecsDirectSearchUrl,
  getDisplaySpecsHomeUrl,
  getSavedCseConfig,
  GoogleCseConfig,
  saveCseConfig,
  searchDisplaySpecificationsViaGoogle,
  searchLocalMonitors,
  smartSearchMonitors,
  suggestSimilarMonitors,
  autocompleteMonitors,
  WebDisplaySpecResult,
} from '../services/displaySpecsSearch';
import { describeMatch, parseQuery } from '../services/smartSearch';

interface MonitorLookupProps {
  externalQuery: string;
}

const POPULAR_BRANDS = [
  'ALL',
  'Dell',
  'ASUS',
  'LG',
  'BenQ',
  'Apple',
  'MSI',
  'Gigabyte',
  'AOC',
  'ViewSonic',
  'Samsung',
  'EIZO',
  'HP',
  'Lenovo',
  'Philips',
  'Acer',
  'Xiaomi',
  'HKC',
  'Kuycon',
  'InnoCN',
];

export const MonitorLookup: React.FC<MonitorLookupProps> = ({
  externalQuery,
}) => {
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('ALL');
  const [selectedMonitor, setSelectedMonitor] = useState<MonitorSpec | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [showAllBrandsDir, setShowAllBrandsDir] = useState(false);
  const [showFullSpecTable, setShowFullSpecTable] = useState(true);
  const [showToolsDropdown, setShowToolsDropdown] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Side-by-side comparison state (max 3)
  const [compareList, setCompareList] = useState<MonitorSpec[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const toggleCompare = (m: MonitorSpec) => {
    setCompareList((prev) => {
      if (prev.some((x) => x.id === m.id)) {
        return prev.filter((x) => x.id !== m.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), m];
      }
      return [...prev, m];
    });
  };

  // RSS & Smart Import states
  const [rssItems, setRssItems] = useState<RssNewsItem[]>(() => getSavedRssItems());
  const [showRssFeed, setShowRssFeed] = useState(false);
  const [showSmartImportModal, setShowSmartImportModal] = useState(false);
  const [importTab, setImportTab] = useState<'paste-page' | 'rss-xml' | 'manual'>('paste-page');
  const [pasteInput, setPasteInput] = useState('');
  const [importNotice, setImportNotice] = useState<string | null>(null);

  // Google CSE live search state
  const [cseConfig, setCseConfig] = useState<GoogleCseConfig>(() => getSavedCseConfig());
  const [showApiModal, setShowApiModal] = useState(false);
  const [webLoading, setWebLoading] = useState(false);
  const [webError, setWebError] = useState<string | null>(null);
  const [webResults, setWebResults] = useState<WebDisplaySpecResult[]>([]);

  // Manual form state
  const [newBrand, setNewBrand] = useState('');
  const [newSeries, setNewSeries] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newSize, setNewSize] = useState('27');
  const [newResW, setNewResW] = useState('2560');
  const [newResH, setNewResH] = useState('1440');
  const [newPanel, setNewPanel] = useState('IPS');
  const [newPanelMfg, setNewPanelMfg] = useState('LG Display');
  const [newPanelModel, setNewPanelModel] = useState('');
  const [newBacklight, setNewBacklight] = useState('W-LED (PFS Phosphor)');
  const [newDepth, setNewDepth] = useState<'8-bit' | '10-bit (8-bit + FRC)' | 'True 10-bit'>(
    '10-bit (8-bit + FRC)'
  );
  const [newSrgb, setNewSrgb] = useState('100');
  const [newP3, setNewP3] = useState('95');
  const [newAdobe, setNewAdobe] = useState('88');
  const [newBrightness, setNewBrightness] = useState('350');
  const [newContrast, setNewContrast] = useState('1000:1');

  useEffect(() => {
    if (externalQuery) {
      setQuery(externalQuery);
      setBrand('ALL');
    }
  }, [externalQuery]);

  const brandDirectory = useMemo(() => {
    void refreshTick;
    return getBrandCounts();
  }, [refreshTick]);

  const totalModelsCount = useMemo(() => {
    void refreshTick;
    return searchLocalMonitors('', 'ALL').length;
  }, [refreshTick]);

  const smartResults = useMemo(() => {
    void refreshTick;
    return smartSearchMonitors(query, brand);
  }, [query, brand, refreshTick]);

  const results = useMemo(() => smartResults.map((r) => r.monitor), [smartResults]);

  const matchTypeById = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of smartResults) map.set(r.monitor.id, r.matchType);
    return map;
  }, [smartResults]);

  const similarSuggestions = useMemo(() => {
    void refreshTick;
    return results.length === 0 && query.trim() ? suggestSimilarMonitors(query, 6) : [];
  }, [results.length, query, refreshTick]);

  const [inputFocused, setInputFocused] = useState(false);
  const [activeSuggest, setActiveSuggest] = useState(-1);

  const autoItems = useMemo(() => {
    void refreshTick;
    return query.trim() ? autocompleteMonitors(query, 8) : [];
  }, [query, refreshTick]);

  const parsedHint = useMemo(() => (query.trim() ? parseQuery(query) : null), [query]);

  const pickSuggestion = (m: MonitorSpec) => {
    setQuery(m.model);
    setBrand('ALL');
    setSelectedMonitor(m);
    setInputFocused(false);
    setActiveSuggest(-1);
  };

  // Read ?model= or ?q= from URL on first load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modelParam = params.get('model');
    const qParam = params.get('q');
    if (modelParam) {
      const all = searchLocalMonitors('', 'ALL');
      const found = all.find((m) => m.id === modelParam);
      if (found) {
        setQuery(found.model);
        setSelectedMonitor(found);
        setTimeout(() => {
          document.getElementById('tra-cuu-man-hinh')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
        return;
      }
      setQuery(modelParam.replace(/-/g, ' '));
    } else if (qParam) {
      setQuery(qParam);
    }
  }, []);

  const selectAndSyncUrl = (m: MonitorSpec) => {
    setSelectedMonitor(m);
    const url = new URL(window.location.href);
    url.searchParams.set('model', m.id);
    window.history.replaceState({}, '', url.toString());
  };

  const handleCopyShareLink = (m: MonitorSpec) => {
    const url = new URL(window.location.href);
    url.searchParams.set('model', m.id);
    url.hash = 'tra-cuu-man-hinh';
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2400);
  };

  useEffect(() => {
    if (results.length > 0) {
      if (!selectedMonitor || !results.some((r) => r.id === selectedMonitor.id)) {
        setSelectedMonitor(results[0]);
      }
    } else {
      setSelectedMonitor(null);
    }
  }, [results, selectedMonitor]);

  const handleWebLookup = async (targetQuery?: string) => {
    const q = (targetQuery ?? query).trim();
    if (!q) return;
    if (!cseConfig.apiKey || !cseConfig.cx) {
      setWebError(
        'Chưa gắn Google Custom Search API Key. Bạn có thể bấm "Mở DisplaySpecifications" để xem trang gốc rồi Copy-Paste vào nút "Nhập nhanh từ DisplaySpecs / RSS", hoặc cấu hình API miễn phí (100 lượt/ngày).'
      );
      return;
    }

    setWebLoading(true);
    setWebError(null);
    try {
      const items = await searchDisplaySpecificationsViaGoogle(q, cseConfig);
      setWebResults(items);
      if (items.length === 0) {
        setWebError(`Không tìm thấy trang DisplaySpecifications.com nào khớp với mã "${q}".`);
      }
    } catch (err) {
      setWebError(err instanceof Error ? err.message : 'Lỗi kết nối tới Google Custom Search API');
    } finally {
      setWebLoading(false);
    }
  };

  const handleSaveApiConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveCseConfig(cseConfig);
    setShowApiModal(false);
    if (query.trim()) {
      handleWebLookup(query);
    }
  };

  const handleSmartPasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setImportNotice(null);
    if (!pasteInput.trim()) return;

    try {
      if (importTab === 'rss-xml' || pasteInput.trim().startsWith('<?xml') || pasteInput.includes('<rss')) {
        const { newsItems, extractedMonitors } = parseDisplaySpecsRssXml(pasteInput);
        setRssItems(newsItems);
        saveRssItems(newsItems);
        const addedCount = addCustomMonitorsBatch(extractedMonitors);
        setRefreshTick((t) => t + 1);
        setShowRssFeed(true);
        setImportNotice(
          `Đã đọc thành công ${newsItems.length} bản tin RSS và trích xuất thêm ${addedCount} mẫu màn hình mới vào kho tra cứu!`
        );
        setPasteInput('');
      } else {
        const parsedMonitor = parsePastedDisplaySpecsPage(pasteInput);
        addCustomMonitor(parsedMonitor);
        setRefreshTick((t) => t + 1);
        setBrand('ALL');
        setQuery(parsedMonitor.model);
        setSelectedMonitor(parsedMonitor);
        setShowSmartImportModal(false);
        setPasteInput('');
      }
    } catch (err) {
      setImportNotice(
        err instanceof Error ? err.message : 'Không thể phân tích dữ liệu, vui lòng kiểm tra lại nội dung dán.'
      );
    }
  };

  const handleManualAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrand.trim() || !newModel.trim()) return;
    const created = buildMonitor({
      brand: newBrand.trim(),
      series: newSeries.trim(),
      model: newModel.trim(),
      year: new Date().getFullYear(),
      size: Number(newSize) || 27,
      resW: Number(newResW) || 2560,
      resH: Number(newResH) || 1440,
      panelType: newPanel.trim() || 'IPS',
      panelManufacturer: newPanelMfg.trim() || 'OEM',
      panelModel: newPanelModel.trim() || undefined,
      backlight: newBacklight.trim() || 'W-LED',
      colorDepth: newDepth,
      brightness: Number(newBrightness) || 350,
      contrast: newContrast.trim() || '1000:1',
      refreshRate: 60,
      gamut: {
        srgb: Number(newSrgb) || 99,
        dciP3: Number(newP3) || undefined,
        adobeRgb: Number(newAdobe) || undefined,
      },
    });

    addCustomMonitor(created);
    setRefreshTick((t) => t + 1);
    setBrand('ALL');
    setQuery(created.model);
    setSelectedMonitor(created);
    setShowSmartImportModal(false);
  };

  const tierBadge = (tier: MonitorSpec['calibrationAdvice']['tier']) => {
    switch (tier) {
      case 'reference':
        return (
          <span className="rounded-full border border-fuchsia-500/40 bg-fuchsia-500/15 px-2.5 py-0.5 text-xs font-semibold text-fuchsia-300">
            Reference / Chế bản & Màu chuyên sâu
          </span>
        );
      case 'pro-creator':
        return (
          <span className="rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">
            Đồ họa & Nhiếp ảnh Chuyên nghiệp
          </span>
        );
      case 'gaming-wide':
        return (
          <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
            Gaming Dải màu rộng (Cần cân ICC)
          </span>
        );
      default:
        return (
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
            Chuẩn sRGB / Thiết kế Web & Văn phòng
          </span>
        );
    }
  };

  return (
    <section id="tra-cuu-man-hinh" className="scroll-mt-20 border-b border-zinc-800/80 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-cyan-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-400 border border-cyan-500/20">
              <Monitor className="h-3.5 w-3.5" />
              <span>
                KHO DỮ LIỆU {totalModelsCount}+ MÀN HÌNH TỪ 30+ HÃNG • CHUẨN DISPLAYSPECIFICATIONS
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Tra Cứu Thông Số Tấm Nền & Chẩn Đoán Cân Màu
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
              Kiểm tra chi tiết nhà sản xuất tấm nền (LG Display, Samsung Display, BOE, AUO, Innolux, CSOT), mã cell panel (VD: <code className="text-zinc-300">LM270WR9-SSA1</code>), kích thước vật lý, Pixel Pitch, Bit Depth / FRC và cấu hình cân màu DisplayCAL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAllBrandsDir(!showAllBrandsDir)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                showAllBrandsDir
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-cyan-500/50'
              }`}
            >
              <Grid className="h-3.5 w-3.5 text-cyan-400" />
              <span>Danh bạ 39 Hãng (A–Z)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRssFeed(!showRssFeed)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                showRssFeed
                  ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-amber-500/50'
              }`}
            >
              <Rss className="h-3.5 w-3.5 text-amber-400" />
              <span>Tin tấm nền RSS ({rssItems.length})</span>
            </button>

            {/* Compact Advanced Data Tools Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowToolsDropdown((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
              >
                <Wrench className="h-3.5 w-3.5 text-zinc-400" />
                <span>Bổ sung dữ liệu</span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>

              {showToolsDropdown && (
                <div className="absolute right-0 top-full z-30 mt-1.5 w-56 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950 p-1 shadow-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setShowToolsDropdown(false);
                      setImportNotice(null);
                      setShowSmartImportModal(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-zinc-200 hover:bg-zinc-900"
                  >
                    <Plus className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Dán trang DisplaySpecs / RSS</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowToolsDropdown(false);
                      setShowApiModal(true);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs text-zinc-200 hover:bg-zinc-900"
                  >
                    <span className="flex items-center gap-2">
                      <Settings className="h-3.5 w-3.5 text-zinc-400" />
                      <span>Cấu hình Google CSE API</span>
                    </span>
                    {cseConfig.apiKey && cseConfig.cx ? (
                      <span className="text-[10px] text-emerald-400">● Đã bật</span>
                    ) : null}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible A-Z Brands Directory (Modeled after DisplaySpecifications Homepage Image 1) */}
        {showAllBrandsDir && (
          <div className="mt-5 rounded-2xl border border-cyan-500/30 bg-zinc-900/80 p-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Danh Bạ Thương Hiệu Màn Hình (DisplaySpecifications Brands Index)
                </h3>
                <p className="text-xs text-zinc-400">
                  Bấm vào hãng có số lượng để lọc nhanh trong kho dữ liệu, hoặc mở trực tiếp danh mục hãng trên DisplaySpecifications.com:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllBrandsDir(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6 text-xs">
              {brandDirectory.map(({ brand: bName, count }) =>
                count > 0 ? (
                  <button
                    key={bName}
                    type="button"
                    onClick={() => {
                      setBrand(bName);
                      setQuery('');
                      setShowAllBrandsDir(false);
                    }}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left transition ${
                      brand.toLowerCase() === bName.toLowerCase()
                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-200 font-semibold'
                        : 'border-zinc-800 bg-zinc-950/70 text-zinc-200 hover:border-cyan-500/40'
                    }`}
                  >
                    <span>{bName}</span>
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-cyan-400">
                      {count}
                    </span>
                  </button>
                ) : (
                  <a
                    key={bName}
                    href={getDisplaySpecsBrandUrl(bName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-zinc-800/60 bg-zinc-950/40 px-2.5 py-1.5 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  >
                    <span>{bName}</span>
                    <ExternalLink className="h-3 w-3 text-zinc-600" />
                  </a>
                )
              )}
            </div>
          </div>
        )}

        {/* Collapsible RSS Display Tech News Ticker (From DisplaySpecifications RSS XML) */}
        {showRssFeed && (
          <div className="mt-5 rounded-2xl border border-amber-500/30 bg-zinc-900/80 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Rss className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  Điểm Tin Công Nghệ Tấm Nền Mới Ra Mắt (Nguồn RSS DisplaySpecifications)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setImportTab('rss-xml');
                    setShowSmartImportModal(true);
                  }}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20"
                >
                  + Cập nhật XML RSS mới
                </button>
                {rssItems !== DEFAULT_RSS_ITEMS && (
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('colorlab_custom_rss_items');
                      setRssItems(DEFAULT_RSS_ITEMS);
                    }}
                    className="text-[11px] text-zinc-400 hover:text-white"
                  >
                    Khôi phục mặc định
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowRssFeed(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 max-h-[380px] overflow-y-auto pr-1">
              {rssItems.map((news) => (
                <div
                  key={news.id}
                  className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950/90 p-3.5 text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-500">
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono font-semibold text-amber-300">
                        {news.panelHighlight}
                      </span>
                      <span>{news.pubDate}</span>
                    </div>
                    <h4 className="mt-2 font-bold text-zinc-100 leading-snug">{news.title}</h4>
                    <p className="mt-1.5 text-zinc-400 line-clamp-3 leading-relaxed">
                      {news.summary}
                    </p>
                  </div>
                  <div className="mt-3 border-t border-zinc-800/80 pt-2.5">
                    <p className="text-[11px] text-cyan-300/90 leading-relaxed">
                      <strong>Góc nhìn CMS:</strong> {news.colorManagementNote}
                    </p>
                    <a
                      href={news.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-white"
                    >
                      <span>Đọc bài gốc trên DisplaySpecifications</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search & Popular Brand Filter */}
        <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveSuggest(-1);
                }}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setTimeout(() => setInputFocused(false), 150)}
                onKeyDown={(e) => {
                  if (!autoItems.length) return;
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveSuggest((i) => Math.min(autoItems.length - 1, i + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveSuggest((i) => Math.max(-1, i - 1));
                  } else if (e.key === 'Enter') {
                    const pick = autoItems[activeSuggest >= 0 ? activeSuggest : 0];
                    if (pick) pickSuggestion(pick.monitor);
                  } else if (e.key === 'Escape') {
                    setInputFocused(false);
                  }
                }}
                placeholder="Gõ thoải mái: dell u 2417, U2417H, 2417, asus pa278, lg 27up85, màn dell 27 inch, 4k oled, LM270WR9..."
                className="w-full rounded-xl border border-zinc-700/80 bg-zinc-950 py-2.5 pl-10 pr-9 text-sm text-white placeholder-zinc-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />

              {/* Autocomplete dropdown */}
              {inputFocused && autoItems.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950 shadow-2xl shadow-black/60">
                  <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-1.5 text-[10px] uppercase tracking-wider text-zinc-500">
                    <span>Gợi ý nhanh ({autoItems.length})</span>
                    <span className="normal-case">↑ ↓ chọn • Enter mở</span>
                  </div>
                  {autoItems.map((r, i) => (
                    <button
                      key={r.monitor.id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pickSuggestion(r.monitor)}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs transition ${
                        i === activeSuggest ? 'bg-cyan-500/15' : 'hover:bg-zinc-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] font-semibold uppercase text-cyan-400">
                          {r.monitor.brand}
                        </span>{' '}
                        <span className="font-semibold text-white">{r.monitor.model}</span>
                        <div className="truncate text-[11px] text-zinc-500">
                          {r.monitor.size}" • {r.monitor.panelType} • {r.monitor.resW}×{r.monitor.resH} •{' '}
                          {r.monitor.year}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] ${
                          r.matchType === 'fuzzy'
                            ? 'bg-amber-500/15 text-amber-300'
                            : r.matchType === 'exact' || r.matchType === 'model'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {describeMatch(r.matchType)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleWebLookup()}
                disabled={!query.trim() || webLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-40"
              >
                {webLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
                <span>Quét trực tuyến</span>
              </button>
              <a
                href={
                  query.trim()
                    ? getDisplaySpecsDirectSearchUrl(query)
                    : brand !== 'ALL'
                    ? getDisplaySpecsBrandUrl(brand)
                    : getDisplaySpecsHomeUrl()
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3.5 py-2.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-700 hover:text-white"
              >
                <span>Mở DisplaySpecifications</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Smart query interpretation */}
          {parsedHint && (parsedHint.brandKey || parsedHint.core || parsedHint.sizeHint) && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
              <span>Hiểu là:</span>
              {parsedHint.brandKey && (
                <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-cyan-300">
                  Hãng: {parsedHint.brandKey}
                </span>
              )}
              {parsedHint.core && (
                <span className="rounded bg-fuchsia-500/15 px-1.5 py-0.5 font-mono text-fuchsia-300">
                  Mã: {parsedHint.core}
                </span>
              )}
              {parsedHint.sizeHint && (
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-amber-300">
                  Kích thước: ~{parsedHint.sizeHint}"
                </span>
              )}
              <span className="text-zinc-600">• Không phân biệt hoa/thường, dấu cách, gạch ngang, có dấu/không dấu, tự sửa lỗi gõ nhẹ</span>
            </div>
          )}

          {/* Popular Brand pills */}
          <div className="mt-3.5 flex items-center gap-1.5 overflow-x-auto pb-1">
            {POPULAR_BRANDS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBrand(b)}
                className={`shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition ${
                  brand.toLowerCase() === b.toLowerCase()
                    ? 'bg-cyan-500 text-zinc-950 font-semibold'
                    : 'bg-zinc-950/70 text-zinc-400 border border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {b === 'ALL' ? `Tất cả (${totalModelsCount})` : b}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowAllBrandsDir(true)}
              className="shrink-0 rounded-lg border border-dashed border-cyan-500/40 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
            >
              + Xem đủ 39 hãng...
            </button>
          </div>
        </div>

        {/* Main Master-Detail Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left list of matching models */}
          <div className="lg:col-span-4 flex flex-col gap-2.5 max-h-[880px] overflow-y-auto pr-1">
            <div className="flex items-center justify-between px-1 text-xs text-zinc-400">
              <span>
                Kết quả khớp: <strong className="text-white">{results.length}</strong> màn hình
              </span>
              {brand !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setBrand('ALL')}
                  className="text-cyan-400 hover:underline"
                >
                  Xóa lọc hãng ({brand})
                </button>
              )}
            </div>

            {results.map((item) => {
              const active = selectedMonitor?.id === item.id;
              const inCompare = compareList.some((x) => x.id === item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => selectAndSyncUrl(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') selectAndSyncUrl(item);
                  }}
                  className={`cursor-pointer w-full rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-cyan-500/70 bg-cyan-500/10 shadow-lg shadow-cyan-500/5'
                      : 'border-zinc-800/90 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                          {item.brand}
                        </span>
                        {item.series && (
                          <span className="text-[11px] text-zinc-500">• {item.series}</span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-white">{item.model}</h3>
                      {query.trim() && matchTypeById.get(item.id) === 'fuzzy' && (
                        <span className="mt-0.5 inline-block rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-300">
                          Gần đúng (đã sửa lỗi gõ)
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-[11px] text-zinc-200">
                        {item.size}"
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCompare(item);
                        }}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition ${
                          inCompare
                            ? 'bg-cyan-500 text-zinc-950 font-bold'
                            : 'border border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-cyan-500/50 hover:text-cyan-300'
                        }`}
                      >
                        {inCompare ? '✓ So sánh' : '+ So sánh'}
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-zinc-400">
                    <span className="rounded bg-zinc-950/80 px-1.5 py-0.5 border border-zinc-800 text-zinc-200">
                      {item.panelType}
                    </span>
                    <span className="rounded bg-zinc-950/80 px-1.5 py-0.5 border border-zinc-800">
                      {item.resW}×{item.resH}
                    </span>
                    <span className="rounded bg-zinc-950/80 px-1.5 py-0.5 border border-zinc-800 text-emerald-400">
                      {item.gamut.srgb}% sRGB
                    </span>
                    {item.gamut.dciP3 && (
                      <span className="rounded bg-zinc-950/80 px-1.5 py-0.5 border border-zinc-800 text-fuchsia-300">
                        {item.gamut.dciP3}% P3
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {results.length === 0 && (
              <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-6 text-center">
                {similarSuggestions.length > 0 && (
                  <div className="mb-5 text-left">
                    <p className="text-xs font-semibold text-amber-300">
                      Có phải bạn muốn tìm:
                    </p>
                    <div className="mt-2 flex flex-col gap-1.5">
                      {similarSuggestions.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => pickSuggestion(m)}
                          className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-2 text-left text-xs hover:border-cyan-500/50"
                        >
                          <span>
                            <span className="font-mono text-[10px] uppercase text-cyan-400">{m.brand}</span>{' '}
                            <strong className="text-white">{m.model}</strong>
                          </span>
                          <span className="text-[11px] text-zinc-500">
                            {m.size}" • {m.year}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <Monitor className="mx-auto h-8 w-8 text-zinc-600" />
                <p className="mt-2 text-sm font-semibold text-zinc-200">
                  Mã "{query}" chưa có trong kho lưu trữ cục bộ
                </p>
                <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                  Bạn có thể mở trang gốc của <strong>{query}</strong> trên DisplaySpecifications.com, nhấn <code className="text-cyan-300">Ctrl+A, Ctrl+C</code> rồi dán vào công cụ bóc tách tự động:
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <a
                    href={getDisplaySpecsDirectSearchUrl(query)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-cyan-400"
                  >
                    <span>1. Mở "{query}" trên DisplaySpecifications</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setImportTab('paste-page');
                      setShowSmartImportModal(true);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" />
                    <span>2. Dán thông số vừa Copy để lưu vào Web</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Detailed Specification Card (DisplaySpecifications Style + CMS Diagnostic) */}
          <div className="lg:col-span-8">
            {selectedMonitor ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:p-7 shadow-xl">
                {/* Breadcrumb & Top Title (Like Screenshot 2) */}
                <div className="flex flex-col gap-3 border-b border-zinc-800 pb-5 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mb-1">
                      <span>Home</span>
                      <span>›</span>
                      <button
                        type="button"
                        onClick={() => setBrand(selectedMonitor.brand)}
                        className="font-semibold text-cyan-400 hover:underline"
                      >
                        {selectedMonitor.brand}
                      </button>
                      {selectedMonitor.series && (
                        <>
                          <span>›</span>
                          <span>{selectedMonitor.series}</span>
                        </>
                      )}
                      <span>›</span>
                      <span className="text-zinc-200 font-mono">{selectedMonitor.model}</span>
                    </div>

                    <h3 className="text-xl font-bold text-white sm:text-2xl">
                      {selectedMonitor.fullName} — Specifications
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {tierBadge(selectedMonitor.calibrationAdvice.tier)}
                      <span className="rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 font-mono text-[11px] text-zinc-300">
                        Panel: {selectedMonitor.panelManufacturer}
                        {selectedMonitor.panelModel !== 'OEM Custom Cell'
                          ? ` (${selectedMonitor.panelModel})`
                          : ''}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleCompare(selectedMonitor)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                        compareList.some((x) => x.id === selectedMonitor.id)
                          ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300 font-semibold'
                          : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-300'
                      }`}
                    >
                      <Scale className="h-3.5 w-3.5" />
                      <span>
                        {compareList.some((x) => x.id === selectedMonitor.id)
                          ? 'Đã thêm so sánh'
                          : 'So sánh'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyShareLink(selectedMonitor)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-300">Đã copy link!</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5" />
                          <span>Copy link màn này</span>
                        </>
                      )}
                    </button>

                    <a
                      href={getDisplaySpecsDirectSearchUrl(selectedMonitor.displaySpecsQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
                    >
                      <span>DisplaySpecs</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {/* DisplaySpecifications Top Summary Digest (Matching Image 2) */}
                <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 text-xs sm:text-sm space-y-1">
                  <p>
                    <strong className="text-white">Display:</strong>{' '}
                    <span className="text-zinc-300">
                      {selectedMonitor.size} in, {selectedMonitor.panelType},{' '}
                      {selectedMonitor.backlight}, {selectedMonitor.resolution}
                    </span>
                  </p>
                  <p>
                    <strong className="text-white">Viewing angles (H/V):</strong>{' '}
                    <span className="text-zinc-300">{selectedMonitor.viewingAngles}</span> •{' '}
                    <strong className="text-white">Brightness:</strong>{' '}
                    <span className="text-zinc-300">{selectedMonitor.brightness} cd/m²</span> •{' '}
                    <strong className="text-white">Static contrast:</strong>{' '}
                    <span className="text-zinc-300">{selectedMonitor.contrast}</span>
                  </p>
                  <p>
                    <strong className="text-white">Refresh rate:</strong>{' '}
                    <span className="text-zinc-300">
                      {selectedMonitor.refreshRange} ({selectedMonitor.refreshRate} Hz)
                    </span>{' '}
                    • <strong className="text-white">Bit depth:</strong>{' '}
                    <span className="text-cyan-300">{selectedMonitor.colorDepth}</span>
                  </p>
                  <p>
                    <strong className="text-white">Color Gamut:</strong>{' '}
                    <span className="text-emerald-400">sRGB: {selectedMonitor.gamut.srgb}%</span>
                    {selectedMonitor.gamut.adobeRgb
                      ? ` • Adobe RGB: ${selectedMonitor.gamut.adobeRgb}%`
                      : ''}
                    {selectedMonitor.gamut.dciP3
                      ? ` • DCI-P3: ${selectedMonitor.gamut.dciP3}%`
                      : ''}
                  </p>
                  {(selectedMonitor.dimensionsMm || selectedMonitor.weightKg) && (
                    <p>
                      {selectedMonitor.dimensionsMm && (
                        <>
                          <strong className="text-white">Dimensions:</strong>{' '}
                          <span className="text-zinc-300">{selectedMonitor.dimensionsMm}</span>{' '}
                        </>
                      )}
                      {selectedMonitor.weightKg && (
                        <>
                          • <strong className="text-white">Weight:</strong>{' '}
                          <span className="text-zinc-300">{selectedMonitor.weightKg} kg</span>
                        </>
                      )}
                    </p>
                  )}
                </div>

                {/* Quick Metric Cards */}
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                      <Layers className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Tấm nền & Hãng SX</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-white">
                      {selectedMonitor.panelType}
                    </p>
                    <p className="text-[11px] text-cyan-400">{selectedMonitor.panelManufacturer}</p>
                  </div>

                  <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                      <Sun className="h-3.5 w-3.5 text-amber-400" />
                      <span>Đèn nền (Backlight)</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-white">
                      {selectedMonitor.backlight}
                    </p>
                  </div>

                  <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                      <Cpu className="h-3.5 w-3.5 text-fuchsia-400" />
                      <span>Bit màu & FRC</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-white">
                      {selectedMonitor.colorDepth}
                    </p>
                    <p className="text-[11px] text-zinc-400">FRC: {selectedMonitor.frc ? 'Yes (Có)' : 'No (True Bit)'}</p>
                  </div>

                  <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                      <Gauge className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Mật độ & Điểm ảnh</span>
                    </div>
                    <p className="mt-1 font-mono text-xs font-semibold text-white">
                      {selectedMonitor.ppi} PPI ({selectedMonitor.ppcm} ppcm)
                    </p>
                    <p className="font-mono text-[11px] text-zinc-400">
                      Pitch: {selectedMonitor.pixelPitchMm} mm
                    </p>
                  </div>
                </div>

                {/* Color Gamut Visual Bars */}
                <div className="mt-5 rounded-xl border border-zinc-800/90 bg-zinc-950/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      Độ phủ Không gian màu (Color Space Coverage)
                    </span>
                    <a
                      href="#volume-vs-coordinates"
                      className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                    >
                      <Info className="h-3 w-3" />
                      <span>100% Độ phủ ≠ Chuẩn tọa độ màu</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-zinc-400">sRGB (Web / MXH)</span>
                        <span className="font-mono font-semibold text-emerald-400">
                          ≈ {selectedMonitor.gamut.srgb}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{ width: `${Math.min(100, selectedMonitor.gamut.srgb)}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-zinc-400">DCI-P3 (Apple / Điện ảnh)</span>
                        <span className="font-mono font-semibold text-fuchsia-400">
                          {selectedMonitor.gamut.dciP3 ? `≈ ${selectedMonitor.gamut.dciP3}%` : '—'}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-fuchsia-400"
                          style={{ width: `${Math.min(100, selectedMonitor.gamut.dciP3 || 74)}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-zinc-400">Adobe RGB (In ấn)</span>
                        <span className="font-mono font-semibold text-cyan-400">
                          {selectedMonitor.gamut.adobeRgb
                            ? `≈ ${selectedMonitor.gamut.adobeRgb}%`
                            : '~75%'}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-cyan-400"
                          style={{ width: `${Math.min(100, selectedMonitor.gamut.adobeRgb || 75)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Exclusive DisplayCAL & X-Rite Calibration Diagnostic */}
                <div className="mt-5 rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/35 via-zinc-950 to-blue-950/25 p-5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                    <Sliders className="h-4 w-4 text-cyan-400" />
                    <span>Chẩn đoán & Cấu hình Cân màu Khuyến nghị (DisplayCAL + X-Rite)</span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                    <div className="rounded-xl bg-zinc-950/80 p-3 border border-zinc-800">
                      <span className="text-zinc-400 block">File phổ quang học (Spectral Correction):</span>
                      <span className="mt-1 block font-mono font-semibold text-cyan-300">
                        {selectedMonitor.calibrationAdvice.displayCalCorrection}
                      </span>
                    </div>
                    <div className="rounded-xl bg-zinc-950/80 p-3 border border-zinc-800">
                      <span className="text-zinc-400 block">Mục tiêu hiệu chuẩn (Target OSD & LUT):</span>
                      <span className="mt-1 block font-mono font-semibold text-emerald-300">
                        {selectedMonitor.calibrationAdvice.recommendedPreset}
                      </span>
                    </div>
                  </div>

                  {selectedMonitor.calibrationAdvice.needsWhiteDriftComp && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                      <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                      <span>
                        <strong>Lưu ý bắt buộc:</strong> Cần tích chọn{' '}
                        <code className="rounded bg-black/40 px-1 py-0.5 text-amber-300">
                          White level drift compensation
                        </code>{' '}
                        trong DisplayCAL để chống trôi độ sáng động (ABL / Mini-LED dimming).
                      </span>
                    </div>
                  )}

                  <p className="mt-3.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    <strong className="text-white">Nhận định kỹ thuật: </strong>
                    {selectedMonitor.calibrationAdvice.colorVerdict}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-cyan-500/20 pt-4">
                    <span className="text-xs text-zinc-400">
                      Thiết bị đo tham chiếu: <strong className="text-zinc-200">i1 Display Pro / ColorChecker Display Pro</strong>
                    </span>
                    <a
                      href="#quy-trinh-can-mau"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Xem quy trình kỹ thuật 5 bước DisplayCAL</span>
                    </a>
                  </div>
                </div>

                {/* FULL DISPLAYSPECIFICATIONS-STYLE 2-COLUMN DETAILED TABLE (Matching Images 3 & 4!) */}
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setShowFullSpecTable(!showFullSpecTable)}
                    className="flex w-full items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-zinc-200 hover:border-zinc-700"
                  >
                    <span>
                      Bảng Thông Số Chi Tiết Chuẩn DisplaySpecifications (Brand, Panel, FRC, Pitch, PPI...)
                    </span>
                    {showFullSpecTable ? (
                      <ChevronUp className="h-4 w-4 text-cyan-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-cyan-400" />
                    )}
                  </button>

                  {showFullSpecTable && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/90 text-xs">
                      {/* Sub-header 1: Brand, series, model */}
                      <div className="border-b border-zinc-800 bg-zinc-900/90 px-4 py-2.5">
                        <h4 className="font-bold text-white">Brand, series, model</h4>
                        <p className="text-[11px] text-zinc-400">
                          Thông tin thương hiệu, dòng sản phẩm, mã hiệu và năm công bố.
                        </p>
                      </div>

                      <div className="divide-y divide-zinc-800/80">
                        <SpecRow
                          label="Brand"
                          desc="Tên hãng sản xuất màn hình."
                          value={selectedMonitor.brand}
                        />
                        {selectedMonitor.series && (
                          <SpecRow
                            label="Series"
                            desc="Dòng sản phẩm của mẫu màn hình."
                            value={selectedMonitor.series}
                          />
                        )}
                        <SpecRow
                          label="Model"
                          desc="Mã định danh chính thức."
                          value={selectedMonitor.model}
                        />
                        <SpecRow
                          label="Model alias"
                          desc="Các tên gọi hoặc mã biến thể tương đương."
                          value={selectedMonitor.aliases.slice(0, 5).join(', ')}
                        />
                        <SpecRow
                          label="Model year"
                          desc="Năm mẫu màn hình được công bố."
                          value={String(selectedMonitor.year)}
                        />
                      </div>

                      {/* Sub-header 2: Display */}
                      <div className="border-y border-zinc-800 bg-zinc-900/90 px-4 py-2.5">
                        <h4 className="font-bold text-white">Display</h4>
                        <p className="text-[11px] text-zinc-400">
                          Đặc tính kỹ thuật cốt lõi của tấm nền — kích thước thực, nhà sản xuất cell panel, độ sâu bit, FRC, đèn nền và mật độ điểm ảnh.
                        </p>
                      </div>

                      <div className="divide-y divide-zinc-800/80">
                        <SpecRow
                          label="Size class"
                          desc="Kích thước danh định theo công bố của hãng (làm tròn theo inch)."
                          value={`${selectedMonitor.size} in (inches)`}
                        />
                        <SpecRow
                          label="Diagonal"
                          desc="Đường chéo vùng hiển thị thực tế quy đổi đa đơn vị."
                          value={`≈ ${selectedMonitor.diagonalMm} mm • ≈ ${(
                            selectedMonitor.diagonalMm / 10
                          ).toFixed(2)} cm • ≈ ${selectedMonitor.actualDiagonalIn} in`}
                        />
                        <SpecRow
                          label="Width × Height"
                          desc="Chiều ngang và chiều cao vùng hiển thị thực tế của tấm nền."
                          value={`≈ ${selectedMonitor.widthMm} × ${selectedMonitor.heightMm} mm (${(
                            selectedMonitor.widthMm / 10
                          ).toFixed(2)} × ${(selectedMonitor.heightMm / 10).toFixed(2)} cm)`}
                        />
                        <SpecRow
                          label="Panel manufacturer"
                          desc="Nhà máy chế tạo tấm nền quang học gốc."
                          value={`▶ ${selectedMonitor.panelManufacturer}`}
                          highlight
                        />
                        <SpecRow
                          label="Panel model"
                          desc="Mã linh kiện cell tấm nền (nếu được công bố)."
                          value={`▶ ${selectedMonitor.panelModel}`}
                        />
                        <SpecRow
                          label="Panel type"
                          desc="Công nghệ cấu trúc tinh thể lỏng / điểm ảnh tự phát sáng quyết định góc nhìn, tương phản và tốc độ đáp ứng."
                          value={selectedMonitor.panelType}
                          highlight
                        />
                        <SpecRow
                          label="Panel bit depth"
                          desc="Độ sâu bit màu trên mỗi kênh RGB (8-bit = 24-bit tổng, 10-bit = 30-bit tổng)."
                          value={selectedMonitor.colorDepth}
                        />
                        <SpecRow
                          label="FRC (Frame Rate Control)"
                          desc="Thuật toán nháy chu kỳ điểm ảnh tốc độ cao để giả lập sắc độ trung gian (VD: 8-bit + FRC tái tạo 1.07 tỷ màu như 10-bit)."
                          value={selectedMonitor.frc ? 'Yes (Có sử dụng FRC)' : 'No (True Native Bit Depth)'}
                        />
                        <SpecRow
                          label="Colors"
                          desc="Tổng số sắc độ màu tối đa màn hình có thể tái tạo."
                          value={selectedMonitor.colorsCount}
                        />
                        <SpecRow
                          label="Aspect ratio"
                          desc="Tỉ lệ khung hình ngang / dọc."
                          value={`≈ ${selectedMonitor.aspectDecimal} (≈ ${selectedMonitor.aspectRatio})`}
                        />
                        <SpecRow
                          label="Resolution"
                          desc="Số điểm ảnh vật lý chiều ngang × chiều dọc."
                          value={`${selectedMonitor.resolution} • ${selectedMonitor.resolutionLabel}`}
                        />
                        <SpecRow
                          label="Pixel pitch"
                          desc="Khoảng cách tâm giữa 2 điểm ảnh liền kề (càng nhỏ càng mịn)."
                          value={`≈ ${selectedMonitor.pixelPitchMm} mm (${(
                            selectedMonitor.pixelPitchMm / 10
                          ).toFixed(4)} cm)`}
                        />
                        <SpecRow
                          label="Pixel density"
                          desc="Mật độ điểm ảnh trên mỗi inch (PPI) và mỗi centimet (PPCM)."
                          value={`≈ ${selectedMonitor.ppi} ppi (pixels per inch) • ≈ ${selectedMonitor.ppcm} ppcm`}
                        />
                        <SpecRow
                          label="Display area"
                          desc="Tỉ lệ diện tích hiển thị hoạt động so với mặt trước màn hình."
                          value={`≈ ${selectedMonitor.displayAreaPercent} %`}
                        />
                        <SpecRow
                          label="Backlight"
                          desc="Nguồn phát sáng nền quyết định phổ quang học, biên độ màu và việc chọn file Correction khi cân màn hình."
                          value={selectedMonitor.backlight}
                          highlight
                        />
                        <SpecRow
                          label="sRGB / DCI-P3 / Adobe RGB"
                          desc="Tỉ lệ bao phủ các không gian màu tiêu chuẩn."
                          value={`sRGB: ≈ ${selectedMonitor.gamut.srgb}%${
                            selectedMonitor.gamut.dciP3
                              ? ` • DCI-P3: ≈ ${selectedMonitor.gamut.dciP3}%`
                              : ''
                          }${
                            selectedMonitor.gamut.adobeRgb
                              ? ` • Adobe RGB: ≈ ${selectedMonitor.gamut.adobeRgb}%`
                              : ''
                          }`}
                        />
                        <SpecRow
                          label="Brightness & Static contrast"
                          desc="Độ sáng trắng điển hình (cd/m² = nits) và tỉ lệ tương phản tĩnh thực tế của tấm nền."
                          value={`${selectedMonitor.brightness} cd/m² • ${selectedMonitor.contrast}`}
                        />
                        <SpecRow
                          label="Refresh rate & Response time"
                          desc="Dải tần số làm tươi dọc và thời gian phản hồi chuyển xám (GTG)."
                          value={`${selectedMonitor.refreshRange} • GTG: ${selectedMonitor.responseTimeGtG}`}
                        />
                        <SpecRow
                          label="Screen coating & Connectivity"
                          desc="Lớp xử lý bề mặt tấm nền và hệ thống cổng giao tiếp."
                          value={`${selectedMonitor.surface} • ${selectedMonitor.ports}`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/30 p-8 text-center">
                <Monitor className="h-12 w-12 text-zinc-600" />
                <h3 className="mt-3 text-base font-bold text-white">
                  Tra cứu trực tiếp từ DisplaySpecifications.com
                </h3>
                <p className="mt-1 max-w-md text-xs sm:text-sm text-zinc-400">
                  Mở trang thông số kỹ thuật gốc trên DisplaySpecifications.com, nhấn Copy rồi dán vào nút{' '}
                  <strong className="text-emerald-300">Dán DisplaySpecs / RSS</strong> để tự động tạo bảng phân tích cho mã{' '}
                  <strong className="text-cyan-300">{query || 'màn hình của bạn'}</strong>.
                </p>
              </div>
            )}

            {/* Live Google Custom Search Results */}
            {(webResults.length > 0 || webError) && (
              <div className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
                    <Globe className="h-4 w-4" />
                    <span>Kết quả trực tuyến từ DisplaySpecifications.com</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setWebResults([]);
                      setWebError(null);
                    }}
                    className="text-xs text-zinc-500 hover:text-zinc-300"
                  >
                    Đóng
                  </button>
                </div>

                {webError && (
                  <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                    <p>{webError}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <a
                        href={getDisplaySpecsDirectSearchUrl(query)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 font-semibold text-zinc-950 hover:bg-amber-300"
                      >
                        <span>Mở kết quả DisplaySpecifications trên Google</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setShowApiModal(true)}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 px-3 py-1.5 font-medium text-amber-200 hover:bg-amber-500/20"
                      >
                        <Settings className="h-3.5 w-3.5" />
                        <span>Cấu hình Google CSE API</span>
                      </button>
                    </div>
                  </div>
                )}

                {webResults.length > 0 && (
                  <div className="mt-3 space-y-3">
                    {webResults.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 transition hover:border-cyan-500/40"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h4 className="text-sm font-bold text-white">{item.title}</h4>
                            <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                              {item.snippet}
                            </p>
                          </div>
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
                          >
                            <span>Xem bảng gốc</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>

                        <div className="mt-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/20 px-3 py-2 text-[11px] text-cyan-200">
                          <strong>Gợi ý DisplayCAL:</strong> {item.inferredAdvice.correction} —{' '}
                          <span className="text-zinc-300">{item.inferredAdvice.note}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Smart Paste DisplaySpecifications Page / RSS XML / Manual Add */}
      {showSmartImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white">
                Nhập Dữ Liệu Màn Hình Từ DisplaySpecifications & RSS
              </h3>
              <button
                type="button"
                onClick={() => setShowSmartImportModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 3 Tabs */}
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setImportTab('paste-page')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 font-semibold transition ${
                  importTab === 'paste-page'
                    ? 'bg-cyan-500 text-zinc-950'
                    : 'border border-zinc-800 bg-zinc-900 text-zinc-300'
                }`}
              >
                <ClipboardPaste className="h-3.5 w-3.5" />
                <span>Dán trang DisplaySpecs</span>
              </button>

              <button
                type="button"
                onClick={() => setImportTab('rss-xml')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 font-semibold transition ${
                  importTab === 'rss-xml'
                    ? 'bg-amber-400 text-zinc-950'
                    : 'border border-zinc-800 bg-zinc-900 text-zinc-300'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span>Dán XML RSS mới</span>
              </button>

              <button
                type="button"
                onClick={() => setImportTab('manual')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 font-semibold transition ${
                  importTab === 'manual'
                    ? 'bg-emerald-400 text-zinc-950'
                    : 'border border-zinc-800 bg-zinc-900 text-zinc-300'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Nhập từng ô</span>
              </button>
            </div>

            {importNotice && (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                {importNotice}
              </div>
            )}

            {importTab !== 'manual' ? (
              <form onSubmit={handleSmartPasteSubmit} className="mt-4 space-y-3 text-xs">
                {importTab === 'paste-page' ? (
                  <p className="text-zinc-400 leading-relaxed">
                    Mở bất kỳ trang màn hình nào trên <strong>DisplaySpecifications.com</strong> (như trang Dell U2723QE bạn chụp), nhấn{' '}
                    <code className="text-cyan-300">Ctrl + A</code> rồi <code className="text-cyan-300">Ctrl + C</code> và dán toàn bộ văn bản vào ô dưới đây. Hệ thống tự động bóc tách <em>Panel manufacturer, Panel model, Bit depth, FRC, Backlight, sRGB/AdobeRGB/P3</em> và lập bảng chuẩn ngay!
                  </p>
                ) : (
                  <p className="text-zinc-400 leading-relaxed">
                    Dán toàn bộ mã nguồn <code className="text-amber-300">&lt;?xml ...&gt;&lt;rss&gt;...</code> từ RSS của DisplaySpecifications vào dưới đây để cập nhật mục <strong>Tin tấm nền mới</strong> và tự động trích xuất các mẫu màn hình vừa ra mắt vào kho dữ liệu!
                  </p>
                )}

                <textarea
                  rows={9}
                  required
                  value={pasteInput}
                  onChange={(e) => setPasteInput(e.target.value)}
                  placeholder={
                    importTab === 'paste-page'
                      ? 'Dán văn bản copy từ trang DisplaySpecifications vào đây (VD: Display: 27 in, IPS, W-LED, 3840 x 2160 pixels... Panel manufacturer: LG Display...)'
                      : '<?xml version="1.0" encoding="utf-8" ?>\n<rss version="2.0">...'
                  }
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 font-mono text-xs text-zinc-100 placeholder-zinc-500 focus:border-cyan-500 focus:outline-none"
                />

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSmartImportModal(false)}
                    className="rounded-xl border border-zinc-700 px-4 py-2 font-medium text-zinc-300 hover:bg-zinc-900"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-500 px-5 py-2 font-bold text-zinc-950 hover:bg-cyan-400"
                  >
                    {importTab === 'paste-page'
                      ? 'Phân tích & Tạo bảng thông số'
                      : 'Đọc RSS & Trích xuất màn hình'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleManualAddSubmit} className="mt-4 space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-zinc-400 mb-1">Hãng *</label>
                    <input
                      required
                      value={newBrand}
                      onChange={(e) => setNewBrand(e.target.value)}
                      placeholder="Dell / ASUS / EIZO"
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Series</label>
                    <input
                      value={newSeries}
                      onChange={(e) => setNewSeries(e.target.value)}
                      placeholder="UltraSharp / ProArt"
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Mã Model *</label>
                    <input
                      required
                      value={newModel}
                      onChange={(e) => setNewModel(e.target.value)}
                      placeholder="U2725QE"
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-zinc-400 mb-1">Kích thước (inch)</label>
                    <input
                      value={newSize}
                      onChange={(e) => setNewSize(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Ngang (px)</label>
                    <input
                      value={newResW}
                      onChange={(e) => setNewResW(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Dọc (px)</label>
                    <input
                      value={newResH}
                      onChange={(e) => setNewResH(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-zinc-400 mb-1">Panel Type</label>
                    <input
                      value={newPanel}
                      onChange={(e) => setNewPanel(e.target.value)}
                      placeholder="IPS Black / QD-OLED"
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Panel Manufacturer</label>
                    <input
                      value={newPanelMfg}
                      onChange={(e) => setNewPanelMfg(e.target.value)}
                      placeholder="LG Display / BOE"
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Panel Model</label>
                    <input
                      value={newPanelModel}
                      onChange={(e) => setNewPanelModel(e.target.value)}
                      placeholder="LM270WR9-SSA1"
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-zinc-400 mb-1">Backlight</label>
                    <input
                      value={newBacklight}
                      onChange={(e) => setNewBacklight(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Bit Depth</label>
                    <select
                      value={newDepth}
                      onChange={(e) =>
                        setNewDepth(
                          e.target.value as '8-bit' | '10-bit (8-bit + FRC)' | 'True 10-bit'
                        )
                      }
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    >
                      <option value="8-bit">8-bit</option>
                      <option value="10-bit (8-bit + FRC)">10-bit (8-bit + FRC)</option>
                      <option value="True 10-bit">True 10-bit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Độ sáng / Tương phản</label>
                    <div className="flex gap-1">
                      <input
                        value={newBrightness}
                        onChange={(e) => setNewBrightness(e.target.value)}
                        className="w-1/2 rounded-xl border border-zinc-700 bg-zinc-900 px-2 py-2 text-white"
                      />
                      <input
                        value={newContrast}
                        onChange={(e) => setNewContrast(e.target.value)}
                        className="w-1/2 rounded-xl border border-zinc-700 bg-zinc-900 px-2 py-2 text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-zinc-400 mb-1">% sRGB</label>
                    <input
                      value={newSrgb}
                      onChange={(e) => setNewSrgb(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">% DCI-P3</label>
                    <input
                      value={newP3}
                      onChange={(e) => setNewP3(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">% Adobe RGB</label>
                    <input
                      value={newAdobe}
                      onChange={(e) => setNewAdobe(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowSmartImportModal(false)}
                    className="rounded-xl border border-zinc-700 px-4 py-2 font-medium text-zinc-300 hover:bg-zinc-900"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-400 px-5 py-2 font-bold text-zinc-950 hover:bg-emerald-300"
                  >
                    Lưu & Tính thông số tự động
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal: Google CSE API Config */}
      {showApiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white">
                Kết nối Google Custom Search API (DisplaySpecifications)
              </h3>
              <button
                type="button"
                onClick={() => setShowApiModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveApiConfig} className="mt-4 space-y-4 text-xs">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 text-zinc-300 leading-relaxed space-y-1.5">
                <p>
                  Tạo Programmable Search Engine tại <code className="text-cyan-300">programmablesearchengine.google.com</code> giới hạn miền <code className="text-cyan-300">www.displayspecifications.com/*</code> để tra cứu trực tuyến 100 lượt miễn phí/ngày:
                </p>
              </div>

              <div>
                <label className="block font-medium text-zinc-300 mb-1">Google API Key</label>
                <input
                  type="text"
                  value={cseConfig.apiKey}
                  onChange={(e) => setCseConfig({ ...cseConfig, apiKey: e.target.value })}
                  placeholder="AIzaSy..."
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-300 mb-1">
                  Search Engine ID (CX)
                </label>
                <input
                  type="text"
                  value={cseConfig.cx}
                  onChange={(e) => setCseConfig({ ...cseConfig, cx: e.target.value })}
                  placeholder="a1b2c3d4e5f6g7h89"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowApiModal(false)}
                  className="rounded-xl border border-zinc-700 px-4 py-2 font-medium text-zinc-300 hover:bg-zinc-900"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-cyan-500 px-4 py-2 font-bold text-zinc-950 hover:bg-cyan-400"
                >
                  Lưu cấu hình
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Floating Compare Bar & Side-by-Side Comparison Modal */}
      <MonitorCompareBar
        items={compareList}
        onOpenCompare={() => setShowCompareModal(true)}
        onRemove={(id) => setCompareList((prev) => prev.filter((x) => x.id !== id))}
        onClear={() => setCompareList([])}
      />
      {showCompareModal && (
        <MonitorCompareModal
          items={compareList}
          onClose={() => setShowCompareModal(false)}
          onRemove={(id) => {
            setCompareList((prev) => {
              const next = prev.filter((x) => x.id !== id);
              if (next.length === 0) setShowCompareModal(false);
              return next;
            });
          }}
        />
      )}
    </section>
  );
};

const SpecRow: React.FC<{
  label: string;
  desc: string;
  value: string;
  highlight?: boolean;
}> = ({ label, desc, value, highlight }) => (
  <div className="grid grid-cols-1 gap-1 px-4 py-2.5 sm:grid-cols-12 sm:gap-4 hover:bg-zinc-900/40">
    <div className="sm:col-span-5">
      <div className="font-semibold text-zinc-200">{label}</div>
      <div className="text-[11px] text-zinc-500 leading-snug">{desc}</div>
    </div>
    <div
      className={`sm:col-span-7 flex items-center font-mono text-xs ${
        highlight ? 'font-bold text-cyan-300' : 'text-zinc-200'
      }`}
    >
      {value}
    </div>
  </div>
);
