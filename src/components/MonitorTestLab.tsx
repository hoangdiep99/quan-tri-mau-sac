import React, { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Sparkles,
  Contrast,
  BarChart3,
  ScanEye,
  ChevronLeft,
  ChevronRight,
  EyeOff,
} from 'lucide-react';

type TestTab = 'p3-cms' | 'black-white' | 'grayscale-banding' | 'dead-pixel';

const SOLID_SCREENS = [
  {
    name: 'Đen Tuyệt Đối (#000000)',
    hex: '#000000',
    textDark: false,
    purpose: 'Kiểm tra hở sáng viền (Backlight Bleed), IPS Glow và điểm đơ phát sáng (Stuck Pixel).',
  },
  {
    name: 'Trắng Tinh Khiết (#FFFFFF)',
    hex: '#FFFFFF',
    textDark: true,
    purpose: 'Kiểm tra điểm chết tối (Dead Pixel), bụi trong tấm nền và độ đồng đều nhiệt màu (Uniformity) giữa 4 góc.',
  },
  {
    name: 'Xám Trung Tính 50% (#808080)',
    hex: '#808080',
    textDark: false,
    purpose: 'Kiểm tra hiệu ứng bẩn màn hình (Dirty Screen Effect - DSE) và vết lưu ảnh (Burn-in trên OLED).',
  },
  {
    name: 'Đỏ Nguyên Bản (#FF0000)',
    hex: '#FF0000',
    textDark: false,
    purpose: 'Kiểm tra toàn bộ kênh điểm ảnh phụ Đỏ (Red Sub-pixels).',
  },
  {
    name: 'Xanh Lục Nguyên Bản (#00FF00)',
    hex: '#00FF00',
    textDark: true,
    purpose: 'Kiểm tra toàn bộ kênh điểm ảnh phụ Xanh lục (Green Sub-pixels).',
  },
  {
    name: 'Xanh Lam Nguyên Bản (#0000FF)',
    hex: '#0000FF',
    textDark: false,
    purpose: 'Kiểm tra toàn bộ kênh điểm ảnh phụ Xanh lam (Blue Sub-pixels).',
  },
];

export const MonitorTestLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TestTab>('p3-cms');
  const [isFullscreenOverlay, setIsFullscreenOverlay] = useState(false);
  const [solidIndex, setSolidIndex] = useState(0);
  const [hideHud, setHideHud] = useState(false);
  const fullscreenRef = useRef<HTMLDivElement>(null);

  const [telemetry, setTelemetry] = useState({
    res: '',
    dpr: 1,
    colorDepth: 24,
    supportsP3: false,
    supportsHdr: false,
  });

  useEffect(() => {
    const update = () => {
      setTelemetry({
        res: `${window.screen.width} × ${window.screen.height}`,
        dpr: Number(window.devicePixelRatio.toFixed(2)),
        colorDepth: window.screen.colorDepth || 24,
        supportsP3: window.matchMedia?.('(color-gamut: p3)').matches ?? false,
        supportsHdr: window.matchMedia?.('(dynamic-range: high)').matches ?? false,
      });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const enterPixelFullscreen = async (startIdx = 0) => {
    setSolidIndex(startIdx);
    setHideHud(false);
    setIsFullscreenOverlay(true);
    setTimeout(() => {
      fullscreenRef.current?.requestFullscreen?.().catch(() => {
        // Fallback: fixed inset-0 overlay still covers 100% viewport
      });
    }, 30);
  };

  const exitPixelFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setIsFullscreenOverlay(false);
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && isFullscreenOverlay) {
        // Keep sync when user presses Esc out of native fullscreen
        setIsFullscreenOverlay(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [isFullscreenOverlay]);

  useEffect(() => {
    if (!isFullscreenOverlay) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        exitPixelFullscreen();
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setSolidIndex((i) => (i + 1) % SOLID_SCREENS.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSolidIndex((i) => (i - 1 + SOLID_SCREENS.length) % SOLID_SCREENS.length);
      } else if (e.key.toLowerCase() === 'h') {
        setHideHud((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreenOverlay]);

  const blackLevels = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 23, 26, 30, 34, 38, 44];
  const whiteLevels = [238, 240, 242, 244, 246, 247, 248, 249, 250, 251, 252, 253, 254];
  const currentSolid = SOLID_SCREENS[solidIndex];

  return (
    <section
      id="test-man-hinh"
      className="scroll-mt-20 border-b border-zinc-800/80 py-16 sm:py-24 bg-zinc-950/70"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Live Browser Telemetry */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-lg bg-fuchsia-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-fuchsia-300 border border-fuchsia-500/25">
              <ScanEye className="h-3.5 w-3.5" />
              <span>PHÒNG TEST MÀN HÌNH TRỰC TIẾP • MONITOR DIAGNOSTIC LAB</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Kiểm Tra Thực Tế Màn Hình Đang Xem Của Bạn
            </h2>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
              4 bài đo quang học trực quan giúp bạn tự đánh giá khả năng hiển thị dải màu rộng Display-P3, mức độ bệt tối / cháy sáng, hiện tượng gãy bậc xám (Banding) và điểm chết / hở sáng ngay trên màn hình hiện tại.
            </p>
          </div>

          {/* Detected Display Telemetry Pills */}
          <div className="flex flex-wrap gap-2 text-xs">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2">
              <span className="text-zinc-500 block text-[10px]">Khung màn hình hiện tại</span>
              <span className="font-mono font-semibold text-white">
                {telemetry.res} ({telemetry.dpr}x DPR)
              </span>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2">
              <span className="text-zinc-500 block text-[10px]">Tín hiệu Dải màu (Browser)</span>
              <span
                className={`font-mono font-semibold ${
                  telemetry.supportsP3 ? 'text-fuchsia-300' : 'text-emerald-300'
                }`}
              >
                {telemetry.supportsP3 ? 'Wide-Gamut P3 Detected' : 'Standard sRGB'}
              </span>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2">
              <span className="text-zinc-500 block text-[10px]">Bit màu / HDR</span>
              <span className="font-mono font-semibold text-cyan-300">
                {telemetry.colorDepth}-bit • {telemetry.supportsHdr ? 'HDR Ready' : 'SDR'}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Test Mode Tabs */}
        <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { id: 'p3-cms', label: '1. Test Wide-Gamut P3', icon: Sparkles },
            { id: 'black-white', label: '2. Chi tiết Tối & Sáng', icon: Contrast },
            { id: 'grayscale-banding', label: '3. Thang xám & Banding', icon: BarChart3 },
            { id: 'dead-pixel', label: '4. Điểm chết & Hở sáng', icon: Maximize2 },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as TestTab)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs sm:text-sm font-bold transition ${
                  active
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-200 shadow-lg shadow-cyan-500/10'
                    : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Test Arena */}
        <div className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
          {/* TAB 1: WIDE GAMUT P3 vs sRGB OPTICAL TEST */}
          {activeTab === 'p3-cms' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 space-y-3">
                <span className="font-mono text-xs font-bold text-fuchsia-400">
                  BÀI TEST 01 • DISPLAY-P3 vs sRGB
                </span>
                <h3 className="text-xl font-bold text-white">
                   bạn có nhìn thấy chữ "P3" ẩn bên trong 2 ô màu rực bên phải?
                </h3>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  Nền ngoài của 2 ô vuông được tô bằng mức bão hòa cực đại của <strong>sRGB (100%)</strong>, còn chữ <strong>P3</strong> ở chính giữa được vẽ bằng tọa độ màu mở rộng <strong>CSS Display-P3</strong>:
                </p>
                <ul className="space-y-2 text-xs text-zinc-400 leading-relaxed">
                  <li className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    • <strong className="text-emerald-300">Nếu thấy rõ chữ "P3" nổi lên:</strong> Màn hình của bạn có độ phủ vượt chuẩn sRGB (tiệm cận DCI-P3 / Adobe RGB) VÀ trình duyệt đang quản trị màu (CMS) hoạt động tốt!
                  </li>
                  <li className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    • <strong className="text-zinc-200">Nếu chỉ thấy 1 ô màu phẳng đồng nhất:</strong> Màn hình đang ở giới hạn chuẩn 100% sRGB (hoặc đang bật chế độ sRGB Clamp khóa dải màu).
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Red-Orange P3 Patch */}
                <div
                  className="flex h-52 flex-col items-center justify-center rounded-2xl shadow-xl select-none"
                  style={{ backgroundColor: 'rgb(255, 38, 22)' }}
                >
                  <div
                    className="flex h-28 w-28 items-center justify-center rounded-xl font-mono text-4xl font-black tracking-tighter"
                    style={{
                      backgroundColor: 'color(display-p3 1 0.149 0.086)',
                      color: 'rgb(255, 38, 22)',
                    }}
                  >
                    P3
                  </div>
                  <span className="mt-3 rounded bg-black/35 px-2.5 py-0.5 font-mono text-[11px] text-white/90">
                    Kênh Đỏ (sRGB vs Display-P3)
                  </span>
                </div>

                {/* Emerald-Green P3 Patch */}
                <div
                  className="flex h-52 flex-col items-center justify-center rounded-2xl shadow-xl select-none"
                  style={{ backgroundColor: 'rgb(0, 228, 88)' }}
                >
                  <div
                    className="flex h-28 w-28 items-center justify-center rounded-xl font-mono text-4xl font-black tracking-tighter"
                    style={{
                      backgroundColor: 'color(display-p3 0 0.894 0.345)',
                      color: 'rgb(0, 228, 88)',
                    }}
                  >
                    P3
                  </div>
                  <span className="mt-3 rounded bg-black/35 px-2.5 py-0.5 font-mono text-[11px] text-white/90">
                    Kênh Xanh Lục (sRGB vs Display-P3)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BLACK LEVEL & WHITE SATURATION */}
          {activeTab === 'black-white' && (
            <div className="space-y-8">
              {/* Black level */}
              <div>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    A. Chi tiết Vùng tối (Black Level — Kiểm tra Bệt đen)
                  </h3>
                  <span className="text-xs text-zinc-400">
                    Màn chuẩn Gamma 2.2 phân biệt được từ ô <strong className="text-cyan-300">RGB 4–6</strong> trở đi
                  </span>
                </div>

                <div
                  className="grid grid-cols-4 gap-3 rounded-2xl border border-zinc-800 p-5 sm:grid-cols-8"
                  style={{ backgroundColor: '#000000' }}
                >
                  {blackLevels.map((v) => (
                    <div
                      key={v}
                      className="flex h-20 flex-col items-center justify-end rounded pb-2"
                      style={{ backgroundColor: `rgb(${v}, ${v}, ${v})` }}
                    >
                      <span className="font-mono text-[10px] text-zinc-500">RGB {v}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-zinc-400">
                  Nếu từ ô <code className="text-zinc-200">RGB 2</code> đến <code className="text-zinc-200">RGB 14</code> tối đen chìm hẳn vào nền: màn hình đang bị <strong>bệt tối (Black Crush)</strong> — khi bạn retouch ảnh trên màn này sẽ có xu hướng kéo sáng vùng shadow quá tay làm ảnh bị bạc trên máy người khác!
                </p>
              </div>

              {/* White saturation */}
              <div>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    B. Chi tiết Vùng sáng (White Saturation — Kiểm tra Cháy trắng)
                  </h3>
                  <span className="text-xs text-zinc-400">
                    Màn không bị clip sáng cần thấy mờ được tới ô <strong className="text-cyan-300">RGB 253–254</strong>
                  </span>
                </div>

                <div
                  className="grid grid-cols-4 gap-3 rounded-2xl border border-zinc-300 p-5 sm:grid-cols-7 lg:grid-cols-13"
                  style={{ backgroundColor: '#FFFFFF' }}
                >
                  {whiteLevels.map((v) => (
                    <div
                      key={v}
                      className="flex h-20 flex-col items-center justify-end rounded pb-2"
                      style={{ backgroundColor: `rgb(${v}, ${v}, ${v})` }}
                    >
                      <span className="font-mono text-[10px] text-zinc-500">{v}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-zinc-400">
                  Nếu các ô từ <code className="text-zinc-200">248–254</code> biến mất hoàn toàn trong nền trắng: thông số <strong>Contrast</strong> trên menu nút bấm màn hình đang đẩy quá cao gây mất chi tiết váy cưới / mây trắng!
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: GRAYSCALE RAMP & BANDING */}
          {activeTab === 'grayscale-banding' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Kiểm tra Độ Mượt Chuyển Sắc (Color Banding) & Ám Màu Thang Xám
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                  Quan sát dải xám đầu tiên: một màn hình đã cân chuẩn LUT sẽ chuyển mượt từ đen sang trắng mà <strong>không xuất hiện vạch sọc đứng đứt khúc (Banding)</strong>, đồng thời không bị loang từng khúc ám xanh rêu hay hồng nhạt.
                </p>
              </div>

              <div className="space-y-3 rounded-2xl border border-zinc-800 bg-black p-4 sm:p-6">
                <div>
                  <span className="font-mono text-[11px] text-zinc-400">
                    1. Thang Xám Trung Tính (Neutral Grayscale 0 → 255)
                  </span>
                  <div
                    className="mt-1 h-14 w-full rounded-lg"
                    style={{
                      background: 'linear-gradient(to right, #000000 0%, #ffffff 100%)',
                    }}
                  />
                </div>

                <div>
                  <span className="font-mono text-[11px] text-red-400">
                    2. Kênh Đỏ (Red Ramp 0 → 255)
                  </span>
                  <div
                    className="mt-1 h-10 w-full rounded-lg"
                    style={{
                      background: 'linear-gradient(to right, #000000 0%, #ff0000 100%)',
                    }}
                  />
                </div>

                <div>
                  <span className="font-mono text-[11px] text-emerald-400">
                    3. Kênh Xanh Lục (Green Ramp 0 → 255)
                  </span>
                  <div
                    className="mt-1 h-10 w-full rounded-lg"
                    style={{
                      background: 'linear-gradient(to right, #000000 0%, #00ff00 100%)',
                    }}
                  />
                </div>

                <div>
                  <span className="font-mono text-[11px] text-blue-400">
                    4. Kênh Xanh Lam (Blue Ramp 0 → 255)
                  </span>
                  <div
                    className="mt-1 h-10 w-full rounded-lg"
                    style={{
                      background: 'linear-gradient(to right, #000000 0%, #0000ff 100%)',
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DEAD PIXEL & BACKLIGHT BLEED FULLSCREEN */}
          {activeTab === 'dead-pixel' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Kiểm Tra Điểm Chết, Bụi Tấm Nền & Hở Sáng Toàn Màn Hình
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                    Bấm vào một màu bất kỳ dưới đây để bật chế độ phủ kín 100% màn hình (dùng phím mũi tên <code className="text-cyan-300">←</code> <code className="text-cyan-300">→</code> hoặc click chuột để đổi màu, nhấn <code className="text-cyan-300">Esc</code> để thoát):
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => enterPixelFullscreen(0)}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs sm:text-sm font-bold text-zinc-950 transition hover:bg-cyan-400"
                >
                  <Maximize2 className="h-4 w-4" />
                  <span>Bắt đầu Test Toàn Màn Hình</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {SOLID_SCREENS.map((s, idx) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => enterPixelFullscreen(idx)}
                    className="group overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-2 text-left transition hover:border-cyan-500/60"
                  >
                    <div
                      className="h-20 w-full rounded-xl border border-white/10"
                      style={{ backgroundColor: s.hex }}
                    />
                    <p className="mt-2 text-xs font-bold text-white group-hover:text-cyan-300">
                      {s.name.split('(')[0].trim()}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[10px] text-zinc-500">{s.purpose}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FULLSCREEN SOLID COLOR OVERLAY */}
      {isFullscreenOverlay && (
        <div
          ref={fullscreenRef}
          onClick={() => setSolidIndex((i) => (i + 1) % SOLID_SCREENS.length)}
          className="fixed inset-0 z-[100] flex cursor-pointer select-none items-end justify-center p-6"
          style={{ backgroundColor: currentSolid.hex }}
        >
          {!hideHud && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/15 bg-zinc-950/85 px-4 py-3 text-xs text-white shadow-2xl backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() =>
                  setSolidIndex((i) => (i - 1 + SOLID_SCREENS.length) % SOLID_SCREENS.length)
                }
                className="rounded-lg border border-zinc-700 p-1.5 hover:bg-zinc-800"
                title="Màu trước"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="min-w-[200px] text-center">
                <div className="font-bold text-cyan-300">
                  {solidIndex + 1}/{SOLID_SCREENS.length} • {currentSolid.name}
                </div>
                <div className="text-[11px] text-zinc-400">{currentSolid.purpose}</div>
              </div>

              <button
                type="button"
                onClick={() => setSolidIndex((i) => (i + 1) % SOLID_SCREENS.length)}
                className="rounded-lg border border-zinc-700 p-1.5 hover:bg-zinc-800"
                title="Màu tiếp theo"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setHideHud(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-[11px] text-zinc-300 hover:bg-zinc-800"
                title="Phím tắt: H"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>Ẩn thanh này (H)</span>
              </button>

              <button
                type="button"
                onClick={exitPixelFullscreen}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/90 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-rose-500"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Thoát (Esc)</span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
