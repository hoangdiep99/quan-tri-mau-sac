import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Camera,
  Printer,
  Film,
  Laptop,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';

const TARGET_PRESETS = [
  {
    id: 'photo',
    title: 'Nhiếp ảnh / Retouch / Thiết kế số',
    icon: Camera,
    specs: 'Gamma 2.2 • Whitepoint 6500K (D65) • Độ sáng 160–180 cd/m² (hoặc 100–120 cd/m² phòng tối)',
    desc: 'Phù hợp chỉnh sửa ảnh cưới, thời trang, retouch trong phòng có ánh sáng đèn dân dụng vừa phải, đảm bảo ảnh không bị tối khi xuất lên thiết bị người xem.',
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
    desc: 'Ổn định độ sáng động đặc thù của tấm nền Apple Liquid Retina XDR, OLED, Mini-LED và đồng bộ màu nhất quán giữa MacBook với màn hình rời.',
  },
];

const STEPS_5 = [
  {
    step: '01',
    title: 'Khảo sát & Kiểm tra tấm nền',
    items: [
      'Xác định chính xác chủng loại panel (IPS phổ thông, IPS PFS Phosphor, Quantum Dot, OLED, Mini-LED, MacBook...).',
      'Đo kiểm độ sáng, đường cong gamma và điểm trắng mặc định trước khi cân để đánh giá mức độ trôi màu.',
    ],
  },
  {
    step: '02',
    title: 'Chuẩn bị & Cài đặt DisplayCAL',
    items: [
      'Chọn đúng màn hình cần hiệu chuẩn và nạp file phổ quang học (Spectral Correction) khớp với từng công nghệ đèn nền.',
      'Kết nối thiết bị đo quang học chuyên dụng chuẩn quốc tế: X-Rite i1 Display Pro / ColorChecker Display Pro.',
    ],
  },
  {
    step: '03',
    title: 'Thiết lập thông số theo mục đích sử dụng',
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
      'Profiling chi tiết từ 175 đến 1000 patch màu → Tính toán ma trận sai số và xuất ICC Profile gắn trực tiếp vào hệ điều hành.',
    ],
  },
  {
    step: '05',
    title: 'Kiểm chứng Trước / Sau & Quản lý Profile',
    items: [
      'Thiết lập ICC Profile tự động khởi chạy ổn định làm mặc định cho hệ thống và bảng LUT của card đồ họa.',
      'Đối chiếu trực quan Trước & Sau cân màu để kiểm tra độ trung tính của thang xám (Grayscale), màu da (Skintone) và chi tiết vùng tối.',
      'Định kỳ đo kiểm lại sau mỗi 3–6 tháng để bù trừ sự suy hao quang học tự nhiên của đèn nền.',
    ],
  },
];

export const CalibrationServiceSection: React.FC = () => {
  const [compareSplit, setCompareSplit] = useState(52);

  return (
    <section id="quy-trinh-can-mau" className="scroll-mt-20 py-16 sm:py-24 bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Technical Overview Banner */}
        <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-zinc-900 via-zinc-950 to-cyan-950/30 p-6 sm:p-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300 border border-cyan-500/30">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span>QUY TRÌNH KỸ THUẬT • HIỆU CHUẨN MÀN HÌNH VỚI X-RITE & DISPLAYCAL</span>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Quy Trình 5 Bước Cân Chỉnh Màu Màn Hình Chuẩn Quốc Tế
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed">
              Một quy trình hiệu chuẩn màu sắc bài bản cho <strong>nhiếp ảnh, retouch, dựng video và thiết kế in ấn</strong> đòi hỏi phối hợp chặt chẽ giữa thiết bị đo quang học (như <strong>i1 Display Pro / ColorChecker Display Pro</strong>) và phần mềm <strong>DisplayCAL</strong> theo đúng đặc tính vật lý của từng loại tấm nền.
            </p>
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
              Các Bước Thực Hiện Chi Tiết Trên DisplayCAL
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

          {/* Right Column: Interactive Before/After + Technical Standards */}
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
                {/* AFTER layer */}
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

                {/* BEFORE layer */}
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

            {/* Technical Standards & Pre-calibration Notes */}
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/15 p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <span>Nguyên Tắc Kỹ Thuật Khi Đo Kiểm Thực Tế</span>
              </div>
              <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong>Làm nóng đèn nền (Warm-up):</strong> Bật màn hình sáng liên tục trước khoảng 20–30 phút để kiốt đèn nền đạt nhiệt độ quang học ổn định trước khi đặt mắt đo lên tấm nền.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong>Đúng chuẩn quốc tế:</strong> Tuân thủ hệ quy chiếu <strong>ICC, Rec.709, sRGB, Adobe RGB, Điểm trắng D65</strong> thay vì chỉnh theo mắt nhìn hay nhái theo màn điện thoại.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong>Tắt các cơ chế can thiệp tự động:</strong> Luôn tắt <em>Auto-Brightness, Dynamic Contrast, Eco Mode, True Tone, Night Light / Windows ACM</em> hoặc các phần mềm phủ màu hãng trước khi chạy DisplayCAL.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
