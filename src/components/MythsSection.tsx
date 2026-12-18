import React, { useState } from 'react';
import { Smartphone, Factory, EyeOff, Eye, AlertTriangle } from 'lucide-react';

export const MythsSection: React.FC = () => {
  // Optical illusion state for Myth #3 (Chromatic Adaptation)
  const [revealTruth, setRevealTruth] = useState(false);

  return (
    <section id="lam-tuong" className="scroll-mt-20 border-b border-zinc-800/80 py-16 sm:py-24 bg-zinc-950/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-lg bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-amber-400 border border-amber-500/20">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>PHẦN III • NHỮNG LẦM TƯỞNG TAI HẠI TRONG GIỚI LÀM HÌNH</span>
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
            3 Ngộ Nhận Khiến Bạn Càng Chỉnh Càng Sai Màu
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
            Rất nhiều nhiếp ảnh gia, designer và chủ studio mất hàng chục triệu nâng cấp màn hình nhưng vẫn bị khách phàn nàn sai màu vì vướng phải 3 tư duy sai lầm dưới đây:
          </p>
        </div>

        {/* Myth 1 & Myth 2 Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Myth 1: iPhone */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400 border border-rose-500/25">
                  <Smartphone className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-rose-500/10 px-3 py-1 font-mono text-xs font-semibold text-rose-300 border border-rose-500/20">
                  SAI LẦM SỐ 01
                </span>
              </div>

              <h3 className="mt-5 text-xl font-bold text-white">
                "Cân màu màn hình máy tính cho giống màu iPhone"
              </h3>

              <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                Lấy iPhone của khách hàng hay của bản thân làm mốc chuẩn chẳng khác nào dùng một{' '}
                <strong className="text-amber-300">"cây thước bằng dây thun"</strong> để đo đạc:
              </p>

              <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-zinc-400">
                <li className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3">
                  • Màn hình iPhone qua từng thế hệ (LCD, OLED, Super Retina XDR) và từng nhà gia công tấm nền đều có độ chênh lệch lớn về nhiệt độ màu và độ sáng hiển thị.
                </li>
                <li className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3">
                  • Các cơ chế <strong className="text-zinc-200">True Tone, Night Shift, Auto-Brightness</strong> liên tục biến đổi màu màn hình iPhone theo đèn phòng của người cầm máy.
                </li>
                <li className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-3 text-emerald-200">
                  <strong>Nguyên tắc sống còn:</strong> Bạn chỉnh nhái theo chiếc iPhone này thì chắc chắn sẽ sai trên chiếc iPhone khác, trên Android, TV và khi đi in! Chuẩn mực bắt buộc phải neo vào quy chuẩn đo lường quang học quốc tế (<strong>CIE, D65, Gamma 2.2</strong>).
                </li>
              </ul>
            </div>
          </div>

          {/* Myth 2: Factory Calibrated */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/25">
                  <Factory className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-amber-500/10 px-3 py-1 font-mono text-xs font-semibold text-amber-300 border border-amber-500/20">
                  SAI LẦM SỐ 02
                </span>
              </div>

              <h3 className="mt-5 text-xl font-bold text-white">
                "Màn hình có tờ giấy Factory Calibrated xuất xưởng là đủ, khỏi cần cân"
              </h3>

              <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                Tờ giấy chứng nhận Delta E &lt; 2 trong thùng màn hình chỉ chứng minh tấm nền đạt tiêu chuẩn kiểm định xuất xưởng (QC) khi gắn vào máy phát tín hiệu tại phòng lab của hãng.
              </p>

              <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-zinc-400">
                <li className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3">
                  • <strong className="text-zinc-200">Khác hệ thống xuất hình:</strong> Máy tính thực tế của bạn dùng card đồ họa (NVIDIA / AMD / Intel / Apple Silicon) khác, hệ điều hành khác, dây cáp HDMI/DP khác.
                </li>
                <li className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-3">
                  • <strong className="text-zinc-200">Suy hao quang học tự nhiên:</strong> Kiốt đèn nền LED và lớp phốt-pho/lọc màu bị lão hóa liên tục sau mỗi vài trăm giờ phát sáng, làm điểm trắng trôi dần sang vàng hoặc xanh.
                </li>
                <li className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 p-3 text-cyan-200">
                  <strong>Giải pháp chuẩn:</strong> Factory Calibrated chỉ là điểm xuất phát tốt; muốn duy trì độ chuẩn xác lâu dài bắt buộc phải đo kiểm & tạo ICC Profile định kỳ ngay trên chính bộ PC và ánh sáng phòng làm việc của bạn.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Myth 3: Human Eye & Interactive Chromatic Adaptation Test */}
        <div className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-400 border border-fuchsia-500/25">
                  <EyeOff className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-fuchsia-500/10 px-3 py-1 font-mono text-xs font-semibold text-fuchsia-300 border border-fuchsia-500/20">
                  SAI LẦM SỐ 03 • SỰ THẬT VỀ THỊ GIÁC
                </span>
              </div>

              <h3 className="mt-4 text-xl font-bold text-white">
                "Mắt mình nhìn quen rồi, tự bấm menu màn hình chỉnh bằng mắt cũng chuẩn!"
              </h3>

              <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                Thị giác con người mang tính <strong>cảm tính và tự đánh lừa</strong> do cơ chế tự thích nghi sáng và tự cân bằng trắng (<em>Chromatic Adaptation</em>):
              </p>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-zinc-400">
                <li>
                  • Ngồi trong phòng đèn vàng chỉ 5 phút, não bộ tự động "coi" ánh vàng đó là màu trắng chuẩn.
                </li>
                <li>
                  • Đặt cùng một mảng màu cạnh nền tối hoặc nền ám màu khác nhau, mắt lập tức thấy độ rực và sắc thái của nó biến đổi hoàn toàn.
                </li>
                <li>
                  • Mắt trần không thể ghi nhớ hay đo lường bước sóng quang phổ — chỉ có mắt đo quang học và thuật toán số học mới cung cấp dữ liệu trung thực.
                </li>
              </ul>
            </div>

            {/* Interactive Optical Illusion Proof */}
            <div className="lg:col-span-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Bài test lừa thị giác: 2 Ô màu da dưới đây có giống nhau?
                </span>
                <button
                  type="button"
                  onClick={() => setRevealTruth(!revealTruth)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-cyan-400"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{revealTruth ? 'Bật lại nền gây nhiễu' : 'Đo kiểm chứng (Ẩn nền)'}</span>
                </button>
              </div>

              <div className="relative grid grid-cols-2 overflow-hidden rounded-xl border border-zinc-800">
                {/* Left Surround */}
                <div
                  className="flex h-44 items-center justify-center transition-colors duration-500"
                  style={{
                    backgroundColor: revealTruth ? '#18181b' : '#0c2d48',
                  }}
                >
                  <div
                    className="flex h-20 w-24 items-center justify-center rounded-lg shadow-sm font-mono text-[11px] font-bold text-zinc-900"
                    style={{ backgroundColor: '#d99b82' }}
                  >
                    {revealTruth ? '#D99B82' : 'Mẫu A'}
                  </div>
                </div>

                {/* Right Surround */}
                <div
                  className="flex h-44 items-center justify-center transition-colors duration-500"
                  style={{
                    backgroundColor: revealTruth ? '#18181b' : '#fcd34d',
                  }}
                >
                  <div
                    className="flex h-20 w-24 items-center justify-center rounded-lg shadow-sm font-mono text-[11px] font-bold text-zinc-900"
                    style={{ backgroundColor: '#d99b82' }}
                  >
                    {revealTruth ? '#D99B82' : 'Mẫu B'}
                  </div>
                </div>

                {/* Connecting reference bridge when revealed */}
                {revealTruth && (
                  <div
                    className="pointer-events-none absolute left-1/2 top-1/2 h-8 w-36 -translate-x-1/2 -translate-y-1/2 rounded flex items-center justify-center font-mono text-[11px] font-bold text-zinc-950 shadow"
                    style={{ backgroundColor: '#d99b82' }}
                  >
                    CÙNG 1 MÃ MÀU 100%!
                  </div>
                )}
              </div>

              <p className="mt-3 text-xs text-zinc-400 leading-relaxed">
                {revealTruth ? (
                  <span className="text-emerald-300">
                    <strong>Kết quả đo:</strong> Cả Mẫu A và Mẫu B đều mang chính xác mã{' '}
                    <code className="text-white">#D99B82 (R=217, G=155, B=130)</code>! Khi bỏ môi trường màu bao quanh, hai ô hòa làm một.
                  </span>
                ) : (
                  <span>
                    Trên nền xanh tối (trái), Mẫu A trông ấm và sáng rực hơn; trên nền vàng sáng (phải), Mẫu B trông xỉn lạnh và tối hơn — dù thực chất chúng <strong>giống hệt nhau từng con số</strong>. Hãy bấm nút <em>Đo kiểm chứng</em>!
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
