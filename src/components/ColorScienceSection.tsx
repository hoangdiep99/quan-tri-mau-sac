import React, { useState } from 'react';
import {
  Binary,
  Triangle,
  Cable,
  SplitSquareVertical,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

type SampleKey = 'skintone' | 'red' | 'foliage';
type DecoderKey = 'raw' | 'srgb' | 'adobe' | 'uncalibrated_wide';

const SAMPLES: Record<
  SampleKey,
  {
    label: string;
    rgb: [number, number, number];
    renders: Record<
      DecoderKey,
      { cssColor: string; cieXY: string; verdict: string; deltaNote: string }
    >;
  }
> = {
  skintone: {
    label: 'Màu Da Người (Skintone)',
    rgb: [222, 158, 132],
    renders: {
      raw: {
        cssColor: '#27272a',
        cieXY: 'Chưa xác định (Không có hệ quy chiếu)',
        verdict: '3 con số nhị phân vô nghĩa nếu thiếu từ điển Color Space.',
        deltaNote: '11011110 • 10011110 • 10000100',
      },
      srgb: {
        cssColor: 'rgb(222, 158, 132)',
        cieXY: 'x = 0.391, y = 0.352 (D65 • Gamma 2.2)',
        verdict: 'Da hồng hào tự nhiên, chuyển sắc ấm vừa phải đúng chuẩn Web.',
        deltaNote: 'Chuẩn sRGB IEC61966-2.1',
      },
      adobe: {
        cssColor: 'rgb(235, 149, 118)',
        cieXY: 'x = 0.418, y = 0.356 (Biên độ rộng hơn)',
        verdict: 'Cùng bộ số [222, 158, 132] nhưng trong Adobe RGB tọa độ sắc độ sâu và ấm hơn.',
        deltaNote: 'Chuẩn Adobe RGB (1998)',
      },
      uncalibrated_wide: {
        cssColor: 'rgb(248, 122, 96)',
        cieXY: 'x = 0.452, y = 0.341 (Lệch đỉnh đỏ P3)',
        verdict: 'RỢ DA / ĐỎ QUẠCH! Tấm nền dải rộng phát sáng tự do không qua ICC Profile.',
        deltaNote: 'Sai số ΔE > 6.5 (Bệt & cháy da)',
      },
    },
  },
  red: {
    label: 'Đỏ Nguyên Bản (Pure Red)',
    rgb: [255, 0, 0],
    renders: {
      raw: {
        cssColor: '#27272a',
        cieXY: 'Chưa xác định',
        verdict: 'Chỉ là mức tín hiệu cực đại kênh R=255, chưa biết bước sóng đỏ nào.',
        deltaNote: '11111111 • 00000000 • 00000000',
      },
      srgb: {
        cssColor: 'rgb(232, 38, 36)',
        cieXY: 'x = 0.640, y = 0.330 (Đỉnh đỏ sRGB)',
        verdict: 'Đỏ tiêu chuẩn quốc tế trên trình duyệt và thiết bị di động chuẩn.',
        deltaNote: 'Tọa độ chuẩn Rec.709 / sRGB',
      },
      adobe: {
        cssColor: 'rgb(242, 24, 24)',
        cieXY: 'x = 0.640, y = 0.330 (Mở rộng trục Green)',
        verdict: 'Đỉnh đỏ tương đồng sRGB nhưng vùng chuyển đỏ-cam-lục rộng hơn hẳn.',
        deltaNote: 'Chuẩn Adobe RGB (1998)',
      },
      uncalibrated_wide: {
        cssColor: 'rgb(255, 0, 52)',
        cieXY: 'x = 0.680, y = 0.310 (Kéo giãn quá biên)',
        verdict: 'Đỏ gắt ngả hồng/cam neon gây nhức mắt và mất chi tiết vùng sáng.',
        deltaNote: 'Oversaturated (Cháy kênh đỏ)',
      },
    },
  },
  foliage: {
    label: 'Xanh Lá Cây (Foliage Green)',
    rgb: [46, 188, 92],
    renders: {
      raw: {
        cssColor: '#27272a',
        cieXY: 'Chưa xác định',
        verdict: 'Dữ liệu số thô chưa được ánh xạ quang học.',
        deltaNote: '00101110 • 10111100 • 01011100',
      },
      srgb: {
        cssColor: 'rgb(65, 178, 98)',
        cieXY: 'x = 0.300, y = 0.600 (Đỉnh lục sRGB)',
        verdict: 'Màu lá cây dịu mắt, cân đối tự nhiên.',
        deltaNote: 'Chuẩn sRGB IEC61966-2.1',
      },
      adobe: {
        cssColor: 'rgb(22, 204, 88)',
        cieXY: 'x = 0.210, y = 0.710 (Đỉnh lục mở rộng mạnh)',
        verdict: 'Xanh lục ngọc bích sâu và rực hơn nhiều — ưu thế lớn nhất của Adobe RGB khi in ấn!',
        deltaNote: 'Mở rộng +35% vùng Cyan-Green',
      },
      uncalibrated_wide: {
        cssColor: 'rgb(0, 245, 75)',
        cieXY: 'x = 0.245, y = 0.695 (Lệch trục vàng-lục)',
        verdict: 'Xanh dạ quang giả tạo, làm lá cây ngoài đời trông như nhựa phát sáng.',
        deltaNote: 'Sai lệch không kiểm soát',
      },
    },
  },
};

export const ColorScienceSection: React.FC = () => {
  // Simulator 1: Encode vs Color Space
  const [sample, setSample] = useState<SampleKey>('skintone');
  const [decoder, setDecoder] = useState<DecoderKey>('srgb');

  // Simulator 2: 100% Volume vs Shifted Coordinates
  const [gamutSkew, setGamutSkew] = useState<number>(18); // degrees of shift

  // Simulator 3: 2-stage Calibration & Profiling pipeline
  const [pipelineCalibrated, setPipelineCalibrated] = useState<boolean>(true);

  // Simulator 4: CMS vs Color-blind app
  const [wrongExportAdobe, setWrongExportAdobe] = useState<boolean>(true);

  const currentSample = SAMPLES[sample];
  const currentRender = currentSample.renders[decoder];

  // Calculate rotated triangle points for Simulator 2 around center (150, 155)
  const cx = 148;
  const cy = 158;
  const srgbPoints: [number, number][] = [
    [232, 185], // Red
    [108, 65], // Green
    [88, 225], // Blue
  ];

  const rad = (gamutSkew * Math.PI) / 180;
  const nativePoints = srgbPoints.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const rx = cx + dx * Math.cos(rad) - dy * Math.sin(rad) + (gamutSkew * 0.35);
    const ry = cy + dx * Math.sin(rad) + dy * Math.cos(rad);
    return [Math.round(rx), Math.round(ry)] as [number, number];
  });

  return (
    <section id="ban-chat-mau-sac" className="scroll-mt-20 border-b border-zinc-800/80 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-400 border border-emerald-500/20">
            <Binary className="h-3.5 w-3.5" />
            <span>PHẦN I & II • BẢN CHẤT TOÁN HỌC, QUANG HỌC & CƠ CHẾ HIỂN THỊ</span>
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Bản Chất Thật Sự Của Quản Trị Màu Sắc (CMS)
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
            Đảm bảo hình ảnh nhất quán từ máy ảnh → máy tính → phần mềm → máy in hay điện thoại khách hàng không dựa vào may rủi, mà dựa trên <strong>hệ quy chiếu quang học quốc tế</strong>. Hãy trực tiếp tương tác với 4 mô phỏng kỹ thuật dưới đây:
          </p>
        </div>

        {/* =====================================================================
            BLOCK 1: FILE ẢNH CHỈ CHỨA MÃ SỐ (ENCODE), KHÔNG CHỨA MÀU SẮC
        ===================================================================== */}
        <div className="mt-12 grid grid-cols-1 gap-8 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="font-mono text-xs font-bold text-cyan-400">01 / ENCODE & DECODER</span>
              <h3 className="mt-1.5 text-xl font-bold text-white">
                File ảnh chỉ chứa mã số, không hề chứa màu sắc!
              </h3>
              <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                Một điểm ảnh mang giá trị <code className="text-zinc-200">R=255, G=0, B=0</code> thực chất chỉ là 3 con số thô vô nghĩa nếu thiếu hệ quy chiếu.{' '}
                <strong className="text-white">Không gian màu (Color Space)</strong> chính là{' '}
                <em>"từ điển giải mã"</em> chuyển các con số thành tọa độ quang học cụ thể (CIE 1931 xyY) dựa trên 3 thành tố cốt lõi:
              </p>

              <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-zinc-300">
                <li className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                  <strong className="text-red-400">1. Dải màu (Gamut):</strong> Tọa độ quang học của 3 đỉnh màu gốc Đỏ (Red), Xanh lục (Green), Xanh lam (Blue).
                </li>
                <li className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                  <strong className="text-cyan-300">2. Điểm trắng (White Point):</strong> Chuẩn phổ biến nhất là <strong>D65</strong> (tương đương ánh sáng ban ngày 6500K).
                </li>
                <li className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                  <strong className="text-amber-300">3. Hàm truyền (Gamma / TRC):</strong> Đường cong phân bổ sáng tối, thường là <strong>Gamma 2.2</strong> hoặc sRGB Curve.
                </li>
              </ul>
            </div>
          </div>

          {/* Interactive Decoder Playground */}
          <div className="lg:col-span-7 rounded-2xl border border-zinc-800 bg-zinc-950 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Phòng thí nghiệm giải mã RGB
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(SAMPLES) as SampleKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSample(k)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      sample === k
                        ? 'bg-cyan-500 text-zinc-950 font-semibold'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {SAMPLES[k].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Raw RGB code display */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-900/90 px-4 py-3 border border-zinc-800">
              <span className="text-xs text-zinc-400">Dữ liệu số trong File ảnh (Encode):</span>
              <div className="flex items-center gap-2 font-mono text-sm font-bold">
                <span className="rounded bg-red-500/15 px-2 py-0.5 text-red-400 border border-red-500/30">
                  R={currentSample.rgb[0]}
                </span>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-400 border border-emerald-500/30">
                  G={currentSample.rgb[1]}
                </span>
                <span className="rounded bg-blue-500/15 px-2 py-0.5 text-blue-400 border border-blue-500/30">
                  B={currentSample.rgb[2]}
                </span>
              </div>
            </div>

            {/* Choose Color Space Decoder */}
            <div className="mt-4">
              <p className="text-xs text-zinc-400 mb-2">
                Chọn "Từ điển giải mã" (Không gian màu / Trạng thái màn hình):
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { id: 'raw', label: 'Không có Profile' },
                  { id: 'srgb', label: 'sRGB Chuẩn' },
                  { id: 'adobe', label: 'Adobe RGB' },
                  { id: 'uncalibrated_wide', label: 'Màn P3 Chưa Cân' },
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDecoder(d.id as DecoderKey)}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      decoder === d.id
                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-200 font-semibold'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Resulting Visual Swatch */}
            <div className="mt-5 flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
              <div
                className="flex h-28 w-full sm:w-36 shrink-0 items-center justify-center rounded-xl border border-white/10 shadow-inner transition-colors duration-300"
                style={{ backgroundColor: currentRender.cssColor }}
              >
                {decoder === 'raw' && (
                  <span className="font-mono text-2xl font-bold text-zinc-500">? ? ?</span>
                )}
              </div>

              <div className="space-y-1.5 text-xs sm:text-sm">
                <div className="inline-block rounded bg-zinc-800 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                  {currentRender.deltaNote}
                </div>
                <p className="font-mono text-xs text-zinc-400">
                  Tọa độ CIE 1931: <strong className="text-zinc-200">{currentRender.cieXY}</strong>
                </p>
                <p className="text-zinc-200 font-medium leading-relaxed">{currentRender.verdict}</p>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================================
            BLOCK 2: 100% sRGB / 99% ADOBE RGB — VOLUME ≠ COORDINATES
        ===================================================================== */}
        <div
          id="volume-vs-coordinates"
          className="mt-8 grid grid-cols-1 gap-8 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-6 flex flex-col justify-center">
            <span className="font-mono text-xs font-bold text-fuchsia-400">
              02 / SỰ THẬT VỀ THÔNG SỐ "100% sRGB" & "99% ADOBE RGB"
            </span>
            <h3 className="mt-1.5 text-xl font-bold text-white">
              Độ phủ diện tích (Volume) KHÔNG đồng nghĩa với Tọa độ chuẩn (Coordinates)
            </h3>
            <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
              Khi hãng quảng cáo màn hình đạt <strong>100% sRGB</strong> hay <strong>99% Adobe RGB</strong>, con số đó thường chỉ phản ánh <em>tổng diện tích tam giác màu</em> của tấm nền tương đương không gian chuẩn.
            </p>
            <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
              Nếu tam giác màu vật lý (<strong>Native Gamut</strong>) của màn hình bị xoay góc hoặc lệch đỉnh so với tọa độ quốc tế, thì dù diện tích vẫn bằng 100%, toàn bộ dải màu chuyển tiếp nhạy cảm — đặc biệt là <strong className="text-amber-300">màu da người (Skintone)</strong> — vẫn bị sai lệch nghiêm trọng!
            </p>

            {/* Slider to rotate Native Gamut */}
            <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-zinc-200">
                  Kéo thử độ lệch góc đỉnh màu vật lý (Native Gamut):
                </span>
                <button
                  type="button"
                  onClick={() => setGamutSkew(0)}
                  className="inline-flex items-center gap-1 text-cyan-400 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Đưa về trùng khớp (Sau Profiling)</span>
                </button>
              </div>
              <input
                type="range"
                min={-25}
                max={28}
                value={gamutSkew}
                onChange={(e) => setGamutSkew(Number(e.target.value))}
                className="w-full accent-fuchsia-500 cursor-pointer"
              />
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-emerald-400">
                  Diện tích tam giác (Gamut Volume): <strong>100%</strong>
                </span>
                <span
                  className={`font-mono font-semibold ${
                    Math.abs(gamutSkew) <= 2 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  Độ trùng khớp tọa độ (Coverage):{' '}
                  {Math.max(68, Math.round(100 - Math.abs(gamutSkew) * 0.95))}% •{' '}
                  {Math.abs(gamutSkew) <= 2 ? 'Chuẩn xác (ΔE < 1)' : 'Lệch đỉnh màu!'}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive SVG CIE 1931 Diagram */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
            <svg viewBox="0 0 300 280" className="w-full max-w-[340px] select-none">
              <defs>
                <linearGradient id="cieBg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                  <stop offset="55%" stopColor="#ec4899" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.25" />
                </linearGradient>
              </defs>

              {/* Axes */}
              <line x1="35" y1="250" x2="275" y2="250" stroke="#3f3f46" strokeWidth="1" />
              <line x1="35" y1="20" x2="35" y2="250" stroke="#3f3f46" strokeWidth="1" />
              <text x="260" y="266" fill="#71717a" fontSize="9" fontFamily="monospace">
                CIE x
              </text>
              <text x="10" y="28" fill="#71717a" fontSize="9" fontFamily="monospace">
                CIE y
              </text>

              {/* Horseshoe locus */}
              <path
                d="M 72 238 C 48 165, 58 45, 112 32 C 165 22, 232 115, 256 192 Z"
                fill="url(#cieBg)"
                stroke="#52525b"
                strokeWidth="1.5"
              />

              {/* Reference Standard Triangle (Dashed Emerald/White) */}
              <polygon
                points={srgbPoints.map((p) => p.join(',')).join(' ')}
                fill="rgba(16, 185, 129, 0.08)"
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="5 3"
              />

              {/* Monitor Native Gamut Triangle (Solid Fuchsia) */}
              <polygon
                points={nativePoints.map((p) => p.join(',')).join(' ')}
                fill="rgba(236, 72, 153, 0.14)"
                stroke="#f43f5e"
                strokeWidth="2.2"
              />

              {/* D65 White Point */}
              <circle cx={cx} cy={cy} r="4" fill="#ffffff" />
              <text x={cx + 7} y={cy + 3} fill="#e4e4e7" fontSize="9" fontFamily="monospace">
                D65
              </text>

              {/* Skintone point drift */}
              <circle cx={182} cy={166} r="4" fill="#10b981" />
              <circle
                cx={182 + gamutSkew * 0.65}
                cy={166 + gamutSkew * 0.45}
                r="4.5"
                fill="#fb7185"
              />
              {Math.abs(gamutSkew) > 2 && (
                <line
                  x1={182}
                  y1={166}
                  x2={182 + gamutSkew * 0.65}
                  y2={166 + gamutSkew * 0.45}
                  stroke="#fbbf24"
                  strokeWidth="1.5"
                />
              )}
              <text x={186} y={158} fill="#fcd34d" fontSize="8.5">
                Skintone
              </text>
            </svg>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-4 border border-dashed border-emerald-400 bg-emerald-400/20" />
                Tọa độ chuẩn Quốc tế
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-4 border border-rose-500 bg-rose-500/20" />
                Tam giác vật lý Tấm nền (100% diện tích)
              </span>
            </div>
          </div>
        </div>

        {/* =====================================================================
            BLOCK 3: ĐỨT GÃY VGA - MÀN HÌNH & 2 GIAI ĐOẠN CALIBRATION + PROFILING
        ===================================================================== */}
        <div className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-mono text-xs font-bold text-amber-400">
                03 / GIAO TIẾP VGA ↔ TẤM NỀN & 2 GIAI ĐOẠN CÂN MÀU BẮT BUỘC
              </span>
              <h3 className="mt-1 text-xl font-bold text-white">
                Khắc phục đứt gãy tín hiệu bằng Calibration (Phần cứng) & Profiling (ICC LUT)
              </h3>
            </div>

            <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950 p-1">
              <button
                type="button"
                onClick={() => setPipelineCalibrated(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  !pipelineCalibrated
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Khi Chưa Cân Màu
              </button>
              <button
                type="button"
                onClick={() => setPipelineCalibrated(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  pipelineCalibrated
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Quy trình Chuẩn 2 Giai Đoạn
              </button>
            </div>
          </div>

          {!pipelineCalibrated ? (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                <span className="font-mono text-xs text-zinc-500">BƯỚC A • CARD ĐỒ HỌA (VGA)</span>
                <h4 className="mt-1 text-sm font-bold text-white">Xuất tín hiệu số máy móc</h4>
                <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                  Card đồ họa chỉ đẩy điện áp/dữ liệu số thô theo lệnh hệ điều hành mà hoàn toàn không biết chiếc màn hình cắm ở đầu kia già hay trẻ, ám vàng hay ám xanh.
                </p>
              </div>
              <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-5">
                <div className="flex items-center gap-1.5 font-mono text-xs text-rose-400">
                  <Cable className="h-3.5 w-3.5" />
                  <span>ĐỨT GÃY NGÔN NGỮ CHUNG</span>
                </div>
                <h4 className="mt-1 text-sm font-bold text-rose-200">Không có bảng dịch LUT / ICC</h4>
                <p className="mt-2 text-xs text-rose-200/80 leading-relaxed">
                  Độ sáng màn hình thường để mặc định 300–400 nits sáng rực gây lừa thị giác (ảnh xuất ra bị tối om), nhiệt màu trôi tự do theo tốc độ lão hóa đèn nền.
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                <span className="font-mono text-xs text-zinc-500">BƯỚC B • TẤM NỀN VẬT LÝ</span>
                <h4 className="mt-1 text-sm font-bold text-white">Phát sáng theo Native Gamut</h4>
                <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                  Tấm nền diễn giải tín hiệu chuẩn từ VGA theo đặc tính vật lý tự nhiên của bộ lọc màu, khiến màu hiển thị sai lệch hoàn toàn so với file gốc.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-cyan-500/30 bg-zinc-950 p-5">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-cyan-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-300">
                    GIAI ĐOẠN 1: CALIBRATION
                  </span>
                  <span className="text-xs text-zinc-400">Can thiệp phần cứng OSD</span>
                </div>
                <h4 className="mt-3 text-base font-bold text-white">
                  Đưa phần cứng màn hình về mốc chuẩn vật lý
                </h4>
                <ul className="mt-3 space-y-2 text-xs sm:text-sm text-zinc-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <span>Đưa màn hình về không gian màu gốc (<strong>Native Gamut</strong>), tắt mọi chế độ làm rực giả tạo.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <span>
                      Áp sát thiết bị đo quang học (<strong>Colorimeter / Spectrophotometer</strong>) lên bề mặt tấm nền để chỉnh nút OSD (RGB Gain/Offset, Brightness).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <span>
                      Khóa chuẩn <strong>White Point D65 (6500K)</strong> và <strong>độ sáng chuẩn quan sát (100–120 cd/m² phòng tối, hoặc 120–180 cd/m² phòng sáng)</strong> thay vì để 300–400 nits gây lừa mắt.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-emerald-500/30 bg-zinc-950 p-5">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                    GIAI ĐOẠN 2: PROFILING
                  </span>
                  <span className="text-xs text-zinc-400">Bản đồ sai số & Bảng tra LUT</span>
                </div>
                <h4 className="mt-3 text-base font-bold text-white">
                  Đo hàng trăm mẫu màu & nạp ma trận bù trừ ICC Profile
                </h4>
                <ul className="mt-3 space-y-2 text-xs sm:text-sm text-zinc-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>Thiết bị đo lường từ <strong>175 đến 1000 mẫu màu (patches)</strong> thực tế màn hình phát ra đối chiếu với tọa độ chuẩn.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>Tính toán ma trận sai số và đóng gói thành tệp <strong>ICC Profile</strong> riêng biệt cho chính chiếc màn hình đó.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      Hệ điều hành & VGA nạp <strong>bảng tra cứu LUT (Look-Up Table)</strong> để nắn chỉnh tín hiệu ngay trước khi xuất ra tấm nền.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* =====================================================================
            BLOCK 4: PHẦN MỀM CÓ CMS vs PHẦN MỀM "MÙ MÀU"
        ===================================================================== */}
        <div className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-cyan-400">
                <SplitSquareVertical className="h-3.5 w-3.5" />
                <span>04 / TẠI SAO ẢNH TRONG PHOTOSHOP ĐẸP NHƯNG GỬI QUA ZALO LẠI ĐỎ QUẠCH / XỈN MÀU?</span>
              </div>
              <h3 className="mt-1 text-xl font-bold text-white">
                Sự đối đầu: Phần mềm có CMS vs Phần mềm "Mù màu"
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setWrongExportAdobe(true)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  wrongExportAdobe
                    ? 'bg-amber-500 text-zinc-950'
                    : 'border border-zinc-700 bg-zinc-950 text-zinc-300'
                }`}
              >
                Tình huống 1: Xuất ảnh quên Convert về sRGB
              </button>
              <button
                type="button"
                onClick={() => setWrongExportAdobe(false)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  !wrongExportAdobe
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'border border-zinc-700 bg-zinc-950 text-zinc-300'
                }`}
              >
                Tình huống 2: Đã Convert sRGB + Embed Profile
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* CMS-aware Software */}
            <div className="rounded-2xl border border-emerald-500/30 bg-zinc-950 p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  PHẦN MỀM CÓ CMS (Photoshop, Lightroom, Capture One)
                </span>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                  Adobe ACE / Apple CMM
                </span>
              </div>

              {/* Visual simulated portrait card */}
              <div className="mt-4 flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
                <div
                  className="h-20 w-20 shrink-0 rounded-full border-2 border-white/15 shadow-lg"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 35%, #f6d5c1, #df9f82 60%, #9c5b43 100%)',
                  }}
                />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-white">Hiển thị chuẩn xác theo thời gian thực</p>
                  <p className="text-zinc-400 leading-relaxed">
                    Đọc profile nhúng trong file (Adobe RGB / ProPhoto RGB / sRGB), đối chiếu với <strong>ICC Profile màn hình hiện hành</strong> và dùng thuật toán ánh xạ (<em>Relative Colorimetric / Perceptual</em>) để hiển thị đúng màu thật.
                  </p>
                </div>
              </div>
            </div>

            {/* Non-CMS "Color-blind" Software */}
            <div
              className={`rounded-2xl border p-5 transition ${
                wrongExportAdobe
                  ? 'border-rose-500/40 bg-rose-950/15'
                  : 'border-zinc-800 bg-zinc-950'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400">
                  <XCircle className="h-4 w-4" />
                  PHẦN MỀM "MÙ MÀU" (Zalo, Messenger, Photo Viewer cũ...)
                </span>
                <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] text-rose-300">
                  Bỏ qua ICC Profile
                </span>
              </div>

              <div className="mt-4 flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
                <div
                  className="h-20 w-20 shrink-0 rounded-full border-2 border-white/15 shadow-lg transition-all duration-500"
                  style={{
                    background: wrongExportAdobe
                      ? 'radial-gradient(circle at 35% 35%, #ffb9a8, #f45b3e 58%, #8f1d14 100%)'
                      : 'radial-gradient(circle at 35% 35%, #f5d2bd, #e39b7c 60%, #9e5940 100%)',
                    filter: wrongExportAdobe ? 'saturate(1.45) contrast(1.12)' : 'saturate(1.05)',
                  }}
                />
                <div className="text-xs space-y-1">
                  {wrongExportAdobe ? (
                    <>
                      <p className="font-bold text-rose-300">
                        Bệt màu, rợ da & cháy màu (Oversaturated)!
                      </p>
                      <p className="text-zinc-300 leading-relaxed">
                        Ứng dụng không đọc ICC Profile mà ném thẳng mã nhị phân thô xuống phần cứng. Mở ảnh Adobe RGB chưa convert hoặc xem trên màn hình dải rộng (P3) khiến dải màu bị kéo giãn quá đà!
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-bold text-emerald-300 flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" />
                        Đã giảm thiểu sai lệch tối đa!
                      </p>
                      <p className="text-zinc-400 leading-relaxed">
                        Khi bạn <strong>Convert to Profile: sRGB</strong> kèm <strong>Embed Color Profile</strong>, mã số RGB trong file đã được quy chuẩn về hệ sRGB phổ thông nên xem trên Zalo hay trình duyệt đều an toàn nhất.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
