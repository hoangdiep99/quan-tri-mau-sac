# ColorLab VN — Web Phổ Biến Quản Trị Màu Sắc & Tra Cứu Màn Hình

Website chuyên sâu phổ biến kiến thức **Quản trị Màu sắc (Color Management System - CMS)**, hướng dẫn thực hành **Photoshop Color Settings**, **tra cứu thông số tấm nền màn hình** (tích hợp dữ liệu chuẩn hóa + Google Custom Search API nguồn `DisplaySpecifications.com`) và **dịch vụ cân màu màn hình tận nơi** với X-Rite & DisplayCAL.

## Tính năng nổi bật

1. **Tra cứu mã màn hình & Chẩn đoán cân màu (`src/components/MonitorLookup.tsx`)**:
   - Có sẵn dữ liệu chi tiết các dòng màn hình đồ họa, văn phòng, MacBook, OLED & gaming phổ biến (`src/data/monitors.ts`).
   - Tự động chẩn đoán file phổ quang học **DisplayCAL Spectral Correction**, cảnh báo bật **White Drift Compensation** (với OLED/Mini-LED/MacBook XDR) và cấu hình OSD mục tiêu.
   - Tích hợp **Google Custom Search JSON API** tìm trực tiếp dữ liệu từ `displayspecifications.com` (miễn phí 100 lượt/ngày) + nút mở trang gốc và tính năng thêm mã màn hình mới ngay trên giao diện.
2. **4 Phòng thí nghiệm tương tác về Bản chất Màu sắc (`src/components/ColorScienceSection.tsx`)**:
   - Giải mã RGB Encode qua các từ điển Color Space (`sRGB`, `Adobe RGB`, màn hình dải rộng chưa cân).
   - Biểu đồ quang phổ **CIE 1931** tương tác chứng minh *100% Gamut Volume ≠ Chuẩn tọa độ màu*.
   - Sơ đồ giao tiếp **VGA ↔ Tấm nền** & 2 giai đoạn **Calibration (Phần cứng) + Profiling (ICC LUT)**.
   - So sánh trực quan **Phần mềm có CMS** (Photoshop/Lightroom/Capture One) vs **Phần mềm "Mù màu"** (Zalo/Messenger/Photo Viewer cũ).
3. **Phá bỏ 3 lầm tưởng & Bài test lừa thị giác (`src/components/MythsSection.tsx`)**:
   - Giải thích vì sao không cân màn hình theo iPhone ("cây thước dây thun"), vì sao Factory Calibrated vẫn bị trôi màu, kèm bài test **Chromatic Adaptation** chứng minh mắt người tự đánh lừa.
4. **Hướng dẫn Photoshop & Tối ưu Điện thoại (`src/components/PhotoshopGuideSection.tsx`)**:
   - Chuyển đổi trực quan 2 quy trình: *Đăng Web/MXH thuần sRGB* và *Linh hoạt Web + In ấn với Adobe RGB & Soft Proofing (`Ctrl + Y`)*.
   - Xử lý lệch màu trên iOS (Night Shift, True Tone) và Android (chuyển Vivid sang Natural / sRGB).
5. **Quy trình cân màu 5 bước & Đặt lịch tận nơi (`src/components/CalibrationServiceSection.tsx`)**:
   - Bảng giá `250k – 300k/màn`, thanh kéo so sánh Trước/Sau cân màu và form tạo phiếu đặt lịch nhanh.

## Cách chạy trên máy (Local)

```powershell
cd C:\Users\DiepPC\.gemini\antigravity\scratch\color-mastery-web
npm install
npm run dev
```

## Đưa lên mạng miễn phí (Cloudflare Pages / Vercel)

Chạy `npm run build` sẽ xuất thư mục tĩnh `dist/`. Bạn chỉ cần kéo thả thư mục `dist/` lên **Cloudflare Pages** hoặc kết nối GitHub với **Vercel** (Build command: `npm run build`, Output directory: `dist`).
