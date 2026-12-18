import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Clock,
  MapPin,
  CheckCircle2,
  Camera,
  Printer,
  Film,
  Laptop,
  Copy,
  Check,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';

interface CalibrationServiceSectionProps {
  prefilledMonitor: string;
}

const TARGET_PRESETS = [
  {
    id: 'photo',
    title: 'Nhiếp ảnh / Retouch / Thiết kế số',
    icon: Camera,
    specs: 'Gamma 2.2 • Whitepoint 6500K (D65) • Độ sáng 160–180 cd/m² (hoặc 100–120 cd/m² phòng tối)',
    desc: 'Phù hợp studio ảnh cưới, thời trang, retoucher làm việc trong phòng có ánh sáng đèn dân dụng vừa phải, đảm bảo ảnh không bị tối khi xuất lên điện thoại.',
  },
  {
    id: 'print',
    title: 'Thiết kế & Chế bản In ấn',
    icon: Printer,
    specs: 'Gamma 2.2 • Whitepoint 6500K • Độ sáng 120–160 cd/m² • Bật Black Point Compensation',
    desc: 'Kiểm soát chặt độ sáng và bật bù điểm đen (Black Point Compensation) để mô phỏng trung thực độ tương phản của mực trên nền giấy in.',
  },
  {
    id: 'video',
    title: 'Dựng phim & Color Grading',
    icon: Film,
    specs: 'Không gian màu Rec.709 • Gamma 2.4 • Whitepoint D65',
    desc: 'Tối ưu đường cong chuyển vùng tối Gamma 2.4 chuẩn điện ảnh và truyền hình số Rec.709 cho Premiere, DaVinci Resolve.',
  },
  {
    id: 'macbook-oled',
    title: 'MacBook / OLED / Mini-LED',
    icon: Laptop,
    specs: 'File Correction chuyên biệt + Bật bù trôi sáng (White Drift Compensation)',
    desc: 'Ổn định độ sáng động đặc thù của tấm nền Apple Liquid Retina XDR, OLED, Mini-LED và đồng bộ màu giữa MacBook với màn hình rời.',
  },
];

const STEPS_5 = [
  {
    step: '01',
    title: 'Khảo sát & Kiểm tra tấm nền',
    items: [
      'Xác định chính xác chủng loại panel (IPS phổ thông, IPS PFS Phosphor, Quantum Dot, OLED, Mini-LED, MacBook...).',
      'Đo kiểm độ sáng, đường cong gamma và điểm trắng mặc định trước khi cân để chẩn đoán mức độ trôi màu.',
    ],
  },
  {
    step: '02',
    title: 'Chuẩn bị & Cài đặt DisplayCAL',
    items: [
      'Chọn đúng màn hình cần hiệu chuẩn và nạp file phổ quang học (Spectral Correction) khớp với từng công nghệ đèn nền.',
      'Sử dụng thiết bị đo quang học chuyên dụng chuẩn quốc tế: X-Rite i1 Display Pro / ColorChecker Display Pro.',
    ],
  },
  {
    step: '03',
    title: 'Thiết lập thông số theo nhu cầu thực tế',
    items: [
      'Căn chỉnh phần cứng OSD (RGB Gain, Brightness) về đúng mục tiêu: Nhiếp ảnh/Retouch, In ấn (BPC), Dựng video (Rec.709 Gamma 2.4) hoặc MacBook/OLED (White drift compensation).',
    ],
  },
  {
    step: '04',
    title: 'Tiến hành đo & Hiệu chuẩn chuyên sâu',
    items: [
      'Đo delay (9 patch) để tối ưu tốc độ chuyển màu thực tế của tấm nền.',
      'Test sơ bộ (48 patch) phân tích tuyến tính gamma & điểm trắng.',
      'Profiling chi tiết từ 175 đến 1000 patch màu tùy yêu cầu (nhanh gọn hoặc độ chính xác cực cao) → Xuất ICC Profile gắn trực tiếp vào hệ thống.',
    ],
  },
  {
    step: '05',
    title: 'Hoàn tất, So sánh & Bàn giao',
    items: [
      'Thiết lập ICC Profile tự động khởi chạy ổn định làm mặc định cho hệ điều hành.',
      'So sánh trực quan Trước & Sau cân màu ngay trên màn hình để thấy rõ sự khác biệt về skintone và chi tiết vùng tối.',
      'Hướng dẫn cách bật/tắt profile và giữ ổn định màu sắc lâu dài.',
    ],
  },
];

export const CalibrationServiceSection: React.FC<CalibrationServiceSectionProps> = ({
  prefilledMonitor,
}) => {
  // Interactive Before/After visual slider
  const [compareSplit, setCompareSplit] = useState(52);

  // Booking form state
  const [customerName, setCustomerName] = useState('');
  const [phoneZalo, setPhoneZalo] = useState('');
  const [address, setAddress] = useState('');
  const [monitorModels, setMonitorModels] = useState('');
  const [screenCount, setScreenCount] = useState(1);
  const [usageGoal, setUsageGoal] = useState('Nhiếp ảnh / Retouch ảnh cưới & thời trang');
  const [patchLevel, setPatchLevel] = useState('Chuẩn cao (400–1000 patch • ~40–50 phút)');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefilledMonitor) {
      setMonitorModels((prev) =>
        prev && !prev.includes(prefilledMonitor) ? `${prev}, ${prefilledMonitor}` : prefilledMonitor
      );
    }
  }, [prefilledMonitor]);

  const minPrice = screenCount * 250;
  const maxPrice = screenCount * 300;

  const bookingSummary = [
    '🖥️ ĐĂNG KÝ CÂN MÀU MÀN HÌNH TẬN NƠI',
    `• Khách hàng: ${customerName || '(Chưa điền)'}`,
    `• SĐT / Zalo: ${phoneZalo || '(Chưa điền)'}`,
    `• Khu vực / Địa chỉ: ${address || '(Chưa điền)'}`,
    `• Mã màn hình: ${monitorModels || '(Chưa điền)'} (Số lượng: ${screenCount} màn)`,
    `• Nhu cầu chính: ${usageGoal}`,
    `• Gói đo DisplayCAL: ${patchLevel}`,
    `• Chi phí dự kiến: ${minPrice}k – ${maxPrice}k (tùy vị trí)`,
  ].join('\n');

  const handleCopyBooking = (e: React.FormEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(bookingSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <section id="dich-vu-can-mau" className="scroll-mt-20 py-16 sm:py-24 bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Service Hero Banner */}
        <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-zinc-900 via-zinc-950 to-cyan-950/30 p-6 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300 border border-cyan-500/30">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                <span>DỊCH VỤ CÂN CHỈNH MÀU MÀN HÌNH TẬN NƠI • X-RITE & DISPLAYCAL</span>
              </div>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                Chuẩn Hóa Màu Sắc Tận Nơi Chỉ Trong 30–50 Phút
              </h2>
              <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed">
                Thiết kế riêng cho nhu cầu <strong>chỉnh sửa ảnh cưới / thời trang, retouch chuyên sâu, dựng video và thiết kế in ấn</strong>. Không cần tháo màn mang đi — kỹ thuật viên mang thiết bị X-Rite đo trực tiếp trên chính PC và ánh sáng phòng làm việc của bạn.
              </p>
            </div>

            {/* Pricing Highlight Box */}
            <div className="shrink-0 rounded-2xl border border-cyan-400/40 bg-zinc-950/90 p-6 text-center shadow-2xl shadow-cyan-500/10">
              <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                Chi phí trọn gói tận nơi
              </span>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="text-3xl sm:text-4xl font-extrabold text-cyan-400">
                  250k – 300k
                </span>
                <span className="text-xs text-zinc-400">/ màn / 1 PC</span>
              </div>
              <p className="mt-1 text-xs text-zinc-400">(Tùy vị trí di chuyển)</p>
              <div className="mt-3 flex items-center justify-center gap-3 text-xs text-zinc-300 border-t border-zinc-800 pt-3">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-400" /> 30–50 phút/màn
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-cyan-400" /> Tận nơi
                </span>
              </div>
            </div>
          </div>

          {/* 4 Usage Target Cards */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TARGET_PRESETS.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-5 flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 text-sm font-bold text-white">{p.title}</h3>
                    <p className="mt-2 rounded-lg bg-zinc-900 px-2.5 py-1.5 font-mono text-[11px] text-cyan-300 border border-zinc-800">
                      {p.specs}
                    </p>
                    <p className="mt-2.5 text-xs text-zinc-400 leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5-Step Process & Interactive Before/After Preview */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* 5 Steps Timeline */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xl font-bold text-white">
              Quy Trình 5 Bước Hiệu Chuẩn DisplayCAL Chuyên Nghiệp
            </h3>
            <div className="space-y-3.5">
              {STEPS_5.map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 transition hover:border-zinc-700"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 font-mono text-xs font-bold text-cyan-300 border border-cyan-500/30">
                      {s.step}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-white">{s.title}</h4>
                  </div>
                  <ul className="mt-3 space-y-1.5 pl-11 text-xs sm:text-sm text-zinc-400">
                    {s.items.map((it, idx) => (
                      <li key={idx} className="leading-relaxed">
                        • {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive Before/After + Commitments */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Before / After visual comparator */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-200">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
                  Mô phỏng Trước & Sau Cân màu
                </span>
                <span className="font-mono text-[11px] text-zinc-400">Kéo thanh trượt</span>
              </div>

              <div className="relative h-52 w-full overflow-hidden rounded-xl border border-zinc-700 select-none">
                {/* AFTER layer (True D65 balanced portrait & neutral grayscale) */}
                <div
                  className="absolute inset-0 flex flex-col justify-between p-4"
                  style={{
                    background:
                      'linear-gradient(135deg, #2b2d31 0%, #3f3a37 35%, #d99f84 72%, #f3d6c6 100%)',
                  }}
                >
                  <span className="self-end rounded bg-emerald-500/90 px-2 py-0.5 font-mono text-[10px] font-bold text-zinc-950">
                    SAU CÂN (D65 • ΔE &lt; 0.8)
                  </span>
                  <div className="grid grid-cols-5 gap-1 rounded bg-black/45 p-1.5 backdrop-blur-xs">
                    <div className="h-5 rounded-xs bg-[#1f1f1f]" />
                    <div className="h-5 rounded-xs bg-[#525252]" />
                    <div className="h-5 rounded-xs bg-[#8a8a8a]" />
                    <div className="h-5 rounded-xs bg-[#c2c2c2]" />
                    <div className="h-5 rounded-xs bg-[#f2f2f2]" />
                  </div>
                </div>

                {/* BEFORE layer (Clipped by width: green/yellow cast + crushed/oversaturated skin) */}
                <div
                  className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-white shadow-xl"
                  style={{ width: `${compareSplit}%` }}
                >
                  <div
                    className="flex h-full w-full min-w-[320px] flex-col justify-between p-4"
                    style={{
                      background:
                        'linear-gradient(135deg, #17272e 0%, #39442b 35%, #f06d4f 72%, #ffe5b4 100%)',
                    }}
                  >
                    <span className="self-start rounded bg-rose-500/90 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      TRƯỚC CÂN (Ám màu & Rợ da)
                    </span>
                    <div className="grid grid-cols-5 gap-1 rounded bg-black/45 p-1.5 backdrop-blur-xs">
                      <div className="h-5 rounded-xs bg-[#122026]" />
                      <div className="h-5 rounded-xs bg-[#43564c]" />
                      <div className="h-5 rounded-xs bg-[#7d9182]" />
                      <div className="h-5 rounded-xs bg-[#c7ccb2]" />
                      <div className="h-5 rounded-xs bg-[#f4f7dc]" />
                    </div>
                  </div>
                </div>
              </div>

              <input
                type="range"
                min={5}
                max={95}
                value={compareSplit}
                onChange={(e) => setCompareSplit(Number(e.target.value))}
                className="mt-3 w-full accent-cyan-400 cursor-pointer"
                aria-label="Thanh kéo so sánh trước và sau cân màu"
              />
              <p className="mt-1.5 text-xs text-zinc-400">
                Thang xám trung tính (Grayscale) hết sạch ám xanh/vàng và màu da (Skintone) trở về đúng sắc độ tự nhiên sau khi nạp LUT từ ICC Profile.
              </p>
            </div>

            {/* Commitments Card */}
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/15 p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <span>Cam Kết Chất Lượng Cho Khách Hàng</span>
              </div>
              <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Đúng quy chuẩn quốc tế (<strong>ICC, Rec.709, sRGB, AdobeRGB, D65</strong>).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Màu sắc chính xác, đồng bộ nhất quán giữa Màn hình – In ấn – Thiết bị di động.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Cân chỉnh tận nơi nhanh gọn, không cần tháo dỡ hay mang màn hình đi xa.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    100% sử dụng mắt đo phần cứng <strong>X-Rite (i1 Display Pro / ColorChecker Display Pro)</strong> kết hợp phần mềm chuẩn <strong>DisplayCAL</strong>.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <div
          id="dat-lich-can-mau"
          className="mt-14 scroll-mt-24 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-mono text-xs font-bold uppercase text-cyan-400">
                ĐẶT LỊCH NHANH
              </span>
              <h3 className="mt-1 text-2xl font-bold text-white">
                Đăng Ký Lịch Cân Màu Màn Hình Tận Nơi
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-zinc-400">
                Điền thông tin mã màn hình và nhu cầu làm việc bên dưới để hệ thống tạo phiếu thông tin kỹ thuật chuẩn sẵn sàng gửi đặt lịch:
              </p>

              <form onSubmit={handleCopyBooking} className="mt-6 space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-zinc-300 font-medium mb-1">Tên của bạn / Studio</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="VD: Minh Studio"
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-white placeholder-zinc-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-300 font-medium mb-1">Số điện thoại / Zalo</label>
                    <input
                      type="tel"
                      value={phoneZalo}
                      onChange={(e) => setPhoneZalo(e.target.value)}
                      placeholder="VD: 09xx xxx xxx"
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-white placeholder-zinc-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-zinc-300 font-medium mb-1">
                      Mã màn hình cần cân (Hoặc bấm chọn từ mục Tra cứu)
                    </label>
                    <input
                      type="text"
                      value={monitorModels}
                      onChange={(e) => setMonitorModels(e.target.value)}
                      placeholder="VD: Dell U2723QE + MacBook Pro M2"
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-white placeholder-zinc-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-300 font-medium mb-1">Số lượng màn</label>
                    <select
                      value={screenCount}
                      onChange={(e) => setScreenCount(Number(e.target.value))}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} màn hình
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-zinc-300 font-medium mb-1">Nhu cầu sử dụng chính</label>
                    <select
                      value={usageGoal}
                      onChange={(e) => setUsageGoal(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
                    >
                      <option>Nhiếp ảnh / Retouch ảnh cưới & thời trang</option>
                      <option>Thiết kế đồ họa & Chế bản In ấn (Bật BPC)</option>
                      <option>Dựng phim & Chỉnh màu Video (Rec.709 / Gamma 2.4)</option>
                      <option>Đồng bộ màu MacBook với Màn hình rời</option>
                      <option>Đa dụng (Thiết kế Web + Giải trí chuẩn màu)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-medium mb-1">Cấp độ đo Profiling</label>
                    <select
                      value={patchLevel}
                      onChange={(e) => setPatchLevel(e.target.value)}
                      className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
                    >
                      <option>Chuẩn cao (400–1000 patch • ~40–50 phút)</option>
                      <option>Tiêu chuẩn nhanh gọn (175–250 patch • ~30 phút)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-300 font-medium mb-1">Khu vực / Địa chỉ cân tận nơi</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Nhập Quận / Phường / Địa chỉ phòng làm việc của bạn..."
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-white placeholder-zinc-500 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-400 hover:to-blue-500"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Đã sao chép phiếu đặt lịch! Dán gửi qua Zalo/Messenger ngay</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Sao chép Phiếu Đặt Lịch Cân Màu</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Live Booking Summary Preview */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
              <div>
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <span className="font-mono text-xs font-semibold text-cyan-400">
                    PHIẾU TÓM TẮT KỸ THUẬT
                  </span>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-xs text-zinc-300">
                    {minPrice}k – {maxPrice}k
                  </span>
                </div>
                <pre className="mt-4 whitespace-pre-wrap font-mono text-xs text-zinc-300 leading-relaxed">
                  {bookingSummary}
                </pre>
              </div>

              <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 text-xs text-zinc-400">
                💡 <strong>Mẹo trước khi kỹ thuật viên đến:</strong> Hãy bật sáng màn hình trước khoảng 20–30 phút để đèn nền đạt nhiệt độ hoạt động ổn định nhất trước khi đặt mắt đo X-Rite lên tấm nền.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
