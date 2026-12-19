import React, { useState } from 'react';
import {
  Sliders,
  CheckSquare,
  Smartphone,
  SunMedium,
  Palette,
  Award,
  Printer,
  Share2,
  Keyboard,
} from 'lucide-react';
import { ImageProfileChecker } from './ImageProfileChecker';

export const PhotoshopGuideSection: React.FC = () => {
  const [workflowTab, setWorkflowTab] = useState<'social' | 'hybrid'>('social');

  return (
    <section id="thuc-hanh-photoshop" className="scroll-mt-20 border-b border-zinc-800/80 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-lg bg-blue-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-blue-400 border border-blue-500/20">
            <Sliders className="h-3.5 w-3.5" />
            <span>PHẦN IV • THIẾT LẬP PHOTOSHOP & TỐI ƯU HIỂN THỊ ĐIỆN THOẠI</span>
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Hướng Dẫn Thực Hành Color Settings & Xuất File Chuẩn Màu
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
            Màn hình đã cân chuẩn chỉ là 50% chặng đường; 50% còn lại nằm ở việc thiết lập đúng không gian làm việc trong Photoshop / Camera Raw và kiểm soát chế độ hiển thị trên điện thoại người xem.
          </p>
        </div>

        {/* Workflow Switcher */}
        <div className="mt-10 rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-6">
            <div>
              <h3 className="text-lg font-bold text-white">
                Chọn quy trình Photoshop phù hợp với mục đích sản phẩm của bạn:
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                Phím tắt mở nhanh bảng Color Settings: <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-cyan-300">Ctrl + Shift + K</code> (Windows) / <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-cyan-300">Cmd + Shift + K</code> (macOS)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setWorkflowTab('social')}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  workflowTab === 'social'
                    ? 'bg-cyan-500 text-zinc-950 shadow-lg shadow-cyan-500/20'
                    : 'border border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-600'
                }`}
              >
                <Share2 className="h-4 w-4 shrink-0" />
                <span>Trường hợp 1: Đăng Web / MXH / Chat</span>
              </button>

              <button
                type="button"
                onClick={() => setWorkflowTab('hybrid')}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  workflowTab === 'hybrid'
                    ? 'bg-fuchsia-500 text-zinc-950 shadow-lg shadow-fuchsia-500/20'
                    : 'border border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-600'
                }`}
              >
                <Printer className="h-4 w-4 shrink-0" />
                <span>Trường hợp 2: Linh hoạt (Vừa Web + Vừa In ấn)</span>
              </button>
            </div>
          </div>

          {workflowTab === 'social' ? (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Steps */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 p-4 text-xs sm:text-sm text-cyan-100">
                  <strong>Mục tiêu:</strong> Đồng bộ xuyên suốt toàn bộ quy trình từ RAW đến xuất JPG về{' '}
                  <code className="font-bold text-cyan-300">sRGB IEC61966-2.1</code> để triệt tiêu 100% hiện tượng lệch màu khi đăng Facebook, Web hay gửi Zalo.
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                    <span className="font-mono text-xs font-bold text-cyan-400">BƯỚC 1 • PHOTOSHOP COLOR SETTINGS</span>
                    <p className="mt-1 text-sm text-zinc-200">
                      Vào <strong>Edit &gt; Color Settings...</strong> (<code className="text-cyan-300">Ctrl + Shift + K</code>). Tại mục{' '}
                      <strong>Working Spaces &gt; RGB</strong>: Chọn <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-emerald-300">sRGB IEC61966-2.1</code>.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                    <span className="font-mono text-xs font-bold text-cyan-400">BƯỚC 2 • ĐỒNG BỘ CAMERA RAW</span>
                    <p className="mt-1 text-sm text-zinc-200">
                      Khi mở file RAW trong Camera Raw: Bấm biểu tượng <strong>Cài đặt (Bánh răng góc trên bên phải)</strong> &gt; mục <strong>Workflow</strong> &gt; chuyển <strong>Color Space</strong> sang{' '}
                      <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-emerald-300">sRGB IEC61966-2.1</code>.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                    <span className="font-mono text-xs font-bold text-cyan-400">BƯỚC 3 • XUẤT FILE CHUẨN (EXPORT / SAVE A COPY)</span>
                    <ul className="mt-1.5 space-y-1.5 text-sm text-zinc-300">
                      <li>
                        • Nếu dùng <strong>Export As</strong>: Luôn tích chọn cả 2 ô{' '}
                        <code className="text-emerald-300">[✓] Convert to sRGB</code> và{' '}
                        <code className="text-emerald-300">[✓] Embed Color Profile</code>.
                      </li>
                      <li>
                        • Nếu lưu bằng <strong>Save a Copy (JPEG)</strong>: Đảm bảo mục{' '}
                        <code className="text-emerald-300">[✓] ICC Profile: sRGB IEC61966-2.1</code> được tích chọn.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Simulated Photoshop Dialog Mockup */}
              <div className="lg:col-span-5 rounded-2xl border border-zinc-700 bg-[#232326] p-5 font-sans shadow-2xl">
                <div className="flex items-center justify-between border-b border-zinc-700 pb-3 text-xs text-zinc-300">
                  <span className="font-semibold">Photoshop — Color Settings & Export</span>
                  <span className="rounded bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white">
                    Ps
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-lg border border-zinc-600 bg-zinc-900/90 p-3">
                    <span className="text-[11px] uppercase tracking-wider text-zinc-400 block mb-2">
                      Working Spaces
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-300">RGB:</span>
                      <span className="rounded border border-cyan-500/60 bg-zinc-800 px-2.5 py-1 font-mono text-cyan-300">
                        sRGB IEC61966-2.1 ▾
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-zinc-600 bg-zinc-900/90 p-3">
                    <span className="text-[11px] uppercase tracking-wider text-zinc-400 block mb-2">
                      Camera Raw Workflow
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-300">Space:</span>
                      <span className="rounded border border-cyan-500/60 bg-zinc-800 px-2.5 py-1 font-mono text-cyan-300">
                        sRGB IEC61966-2.1 ▾
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-emerald-500/40 bg-zinc-900/90 p-3 space-y-2">
                    <span className="text-[11px] uppercase tracking-wider text-emerald-400 block">
                      Export As &gt; Color Space
                    </span>
                    <div className="flex items-center gap-2 text-zinc-100">
                      <CheckSquare className="h-4 w-4 text-emerald-400" />
                      <span>Convert to sRGB</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-100">
                      <CheckSquare className="h-4 w-4 text-emerald-400" />
                      <span>Embed Color Profile</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-fuchsia-500/25 bg-fuchsia-950/20 p-4 text-xs sm:text-sm text-fuchsia-100">
                  <strong>Mục tiêu:</strong> Giữ không gian rộng{' '}
                  <code className="font-bold text-fuchsia-300">Adobe RGB (1998)</code> suốt quá trình retouch để giữ độ sâu màu và chuyển sắc mượt cho In ấn, nhưng kiểm soát trước được sự suy hao khi nén về sRGB đăng Web.
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                    <span className="font-mono text-xs font-bold text-fuchsia-400">
                      BƯỚC 1 • ĐẶT KHÔNG GIAN LÀM VIỆC ADOBE RGB
                    </span>
                    <p className="mt-1 text-sm text-zinc-200">
                      Trong <strong>Edit &gt; Color Settings...</strong> đặt <strong>Working Spaces &gt; RGB</strong> là{' '}
                      <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-fuchsia-300">Adobe RGB (1998)</code>. Đồng thời trong <strong>Camera Raw (Workflow)</strong> cũng đặt Color Space là{' '}
                      <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-fuchsia-300">Adobe RGB (1998)</code>.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                    <span className="font-mono text-xs font-bold text-fuchsia-400">
                      BƯỚC 2 • DÙNG PROOF SETUP (MÔ PHỎNG HIỂN THỊ TRƯỚC KHI XUẤT)
                    </span>
                    <ul className="mt-1.5 space-y-1.5 text-sm text-zinc-300">
                      <li>
                        • Kiểm tra màu đăng Web: Vào <strong>View &gt; Proof Setup &gt; Internet Standard RGB (sRGB)</strong>.
                      </li>
                      <li>
                        • Kiểm tra màu In ấn: Vào <strong>View &gt; Proof Setup &gt; Working CMYK</strong> (hoặc ICC Profile máy in của lab).
                      </li>
                      <li>
                        • Nhấn <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-amber-300">Ctrl + Y</code> (<code className="rounded bg-zinc-800 px-1.5 py-0.5 text-amber-300">Cmd + Y</code>) để Bật/Tắt <strong>Proof Colors</strong>, thấy trước vùng màu nào bị nhạt/xỉn khi nén về sRGB và tinh chỉnh bù ngay trên bản xem trước!
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                    <span className="font-mono text-xs font-bold text-fuchsia-400">
                      BƯỚC 3 • XUẤT FILE ĐĂNG MẠNG XÃ HỘI
                    </span>
                    <p className="mt-1 text-sm text-zinc-200">
                      Sau khi tinh chỉnh ưng ý cho bản Web, khi xuất file đăng MXH vẫn <strong>bắt buộc</strong> chọn{' '}
                      <code className="text-emerald-300">Convert to sRGB</code> và{' '}
                      <code className="text-emerald-300">Embed Color Profile</code> (giữ file PSD/TIFF gốc ở Adobe RGB cho nhà in).
                    </p>
                  </div>
                </div>
              </div>

              {/* Simulated Proof Setup Mockup */}
              <div className="lg:col-span-5 rounded-2xl border border-zinc-700 bg-[#232326] p-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-zinc-700 pb-3 text-xs text-zinc-300">
                  <span className="font-semibold">Photoshop — Soft Proofing Workflow</span>
                  <span className="inline-flex items-center gap-1 rounded bg-fuchsia-500/20 px-2 py-0.5 font-mono text-[11px] text-fuchsia-300">
                    <Keyboard className="h-3 w-3" /> Ctrl + Y
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-lg border border-zinc-600 bg-zinc-900/90 p-3">
                    <span className="text-[11px] uppercase tracking-wider text-zinc-400 block mb-2">
                      Working Space (File PSD/RAW gốc)
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-300">RGB:</span>
                      <span className="rounded border border-fuchsia-500/60 bg-zinc-800 px-2.5 py-1 font-mono text-fuchsia-300">
                        Adobe RGB (1998) ▾
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-amber-500/40 bg-zinc-900/90 p-3 space-y-2">
                    <span className="text-[11px] uppercase tracking-wider text-amber-300 block">
                      Menu: View &gt; Proof Setup
                    </span>
                    <div className="rounded bg-zinc-800 px-2.5 py-1.5 font-mono text-zinc-200 flex justify-between">
                      <span>✓ Internet Standard RGB (sRGB)</span>
                      <span className="text-amber-300">Web</span>
                    </div>
                    <div className="rounded bg-zinc-800/60 px-2.5 py-1.5 font-mono text-zinc-400 flex justify-between">
                      <span>  Working CMYK</span>
                      <span>In ấn</span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-emerald-500/40 bg-zinc-900/90 p-3 space-y-1.5">
                    <span className="text-[11px] uppercase tracking-wider text-emerald-400 block">
                      Khi xuất bản JPEG gửi Khách / Đăng Web
                    </span>
                    <p className="text-zinc-200">
                      ✓ Convert to Profile: <strong className="text-emerald-300">sRGB</strong> +{' '}
                      <strong className="text-emerald-300">Embed Profile</strong>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Client-Side ICC Profile Inspector */}
        <ImageProfileChecker />

        {/* Phone Color Troubleshooting */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <SunMedium className="h-5 w-5" />
              </span>
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase text-amber-400">
                  XỬ LÝ LỆCH MÀU ĐIỆN THOẠI #1
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Tắt Chế độ Bảo vệ mắt & True Tone khi duyệt màu
                </h3>
              </div>
            </div>
            <p className="mt-3 text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Nếu file đã Convert chuẩn sRGB + nhúng Profile mà xem trên điện thoại vẫn bị ngả vàng đục, thủ phạm số 1 là cơ chế lọc ánh sáng xanh phần cứng:
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                <strong className="text-white block">Trên iPhone / iPad (iOS):</strong>
                <p className="mt-1 text-zinc-400">
                  Mở Trung tâm điều khiển &gt; Nhấn giữ thanh Độ sáng &gt; Tắt cả <strong>Night Shift</strong> lẫn <strong>True Tone</strong> trước khi đánh giá màu ảnh.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                <strong className="text-white block">Trên Android:</strong>
                <p className="mt-1 text-zinc-400">
                  Tắt chế độ <strong>Bảo vệ mắt / Eye Comfort Shield / Chế độ đọc sách</strong> làm màn hình phủ lớp màu hổ phách.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-500/15 text-fuchsia-400">
                <Palette className="h-5 w-5" />
              </span>
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase text-fuchsia-400">
                  XỬ LÝ LỆCH MÀU ĐIỆN THOẠI #2
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Chuyển Chế độ Màu Android từ "Sống động" về "Tự nhiên"
                </h3>
              </div>
            </div>
            <p className="mt-3 text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Nhiều dòng điện thoại Samsung, Xiaomi, Oppo, Vivo mặc định bật chế độ{' '}
              <strong className="text-rose-300">"Sống động" (Vivid / Boosted)</strong> tự động kéo giãn bão hòa (Saturation) vượt xa chuẩn sRGB khiến ảnh bị rực gắt.
            </p>
            <div className="mt-4 rounded-xl border border-emerald-500/25 bg-zinc-950 p-3.5 text-xs text-zinc-300">
              <div className="flex items-center gap-2 font-semibold text-emerald-300">
                <Smartphone className="h-4 w-4" />
                <span>Cách khắc phục triệt để:</span>
              </div>
              <p className="mt-1 text-zinc-400">
                Vào <strong>Cài đặt (Settings) &gt; Hiển thị (Display) &gt; Chế độ màu màn hình (Screen Mode)</strong> &gt; Chuyển từ <em>Sống động</em> sang{' '}
                <strong className="text-white">"Tự nhiên" (Natural)</strong> hoặc{' '}
                <strong className="text-white">"Chuyên nghiệp / Chuẩn sRGB"</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Golden Principles Summary Banner */}
        <div className="mt-10 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/30 via-zinc-900 to-blue-950/30 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
            <Award className="h-4 w-4 text-cyan-400" />
            <span>TỔNG KẾT & 2 NGUYÊN TẮC LÀM VIỆC CHUẨN MỰC</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 text-sm">
            <div>
              <h4 className="font-bold text-white">
                1. Hiểu đúng giới hạn vật lý của Cân màn hình
              </h4>
              <p className="mt-1.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Cân màn hình không biến một chiếc màn hình văn phòng giá rẻ thành màn hình đồ họa tiền tỷ. Nó kéo màn hình về <strong>sát nhất với năng lực vật lý vốn có</strong>, đồng thời bóc trần giới hạn sai số để người làm nghề biết rõ vùng màu nào hiển thị đáng tin cậy, vùng nào không.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-white">
                2. Duy trì kỷ luật Color Workflow khép kín
              </h4>
              <p className="mt-1.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Cân chỉnh màn hình định kỳ về điểm trắng D65 & độ sáng chuẩn • Làm việc trên phần mềm hỗ trợ CMS đầy đủ • Dùng Proof Setup giả lập môi trường đầu cuối và luôn xuất ảnh Web/MXH với{' '}
                <code className="text-cyan-300">Convert to sRGB + Embed Color Profile</code>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
