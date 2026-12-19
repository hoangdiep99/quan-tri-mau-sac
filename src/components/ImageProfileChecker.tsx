import React, { useRef, useState } from 'react';
import {
  FileImage,
  Upload,
  CheckCircle2,
  AlertTriangle,
  XOctagon,
  Shield,
  RefreshCw,
} from 'lucide-react';
import { ImageColorDiagnosis, inspectImageFile } from '../services/iccParser';

export const ImageProfileChecker: React.FC = () => {
  const [dragging, setDragging] = useState(false);
  const [diagnosis, setDiagnosis] = useState<ImageColorDiagnosis | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    try {
      const res = await inspectImageFile(file);
      setDiagnosis(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không thể đọc cấu trúc file ảnh này.');
    }
  };

  return (
    <div className="mt-10 rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-zinc-900/90 via-zinc-950 to-cyan-950/20 p-6 sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-lg bg-cyan-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-300 border border-cyan-500/25">
            <FileImage className="h-3.5 w-3.5" />
            <span>CÔNG CỤ KIỂM TRA FILE ẢNH • CHẠY 100% OFFLINE TRÊN TRÌNH DUYỆT</span>
          </div>
          <h3 className="mt-2 text-lg sm:text-xl font-bold text-white">
            Kiểm Tra File Ảnh Của Bạn Đã Nhúng Đúng ICC Profile (sRGB) Chưa?
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-zinc-400">
            Kéo thả bức ảnh vừa xuất từ Photoshop / Lightroom (hoặc tải từ Zalo/Facebook về) vào đây để đọc trực tiếp cấu trúc nhị phân ICC Profile trước khi gửi khách:
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] text-emerald-300">
          <Shield className="h-3.5 w-3.5" />
          <span>Bảo mật 100%: Không tải ảnh lên Server</span>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          handleFile(f);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition ${
          dragging
            ? 'border-cyan-400 bg-cyan-500/10'
            : 'border-zinc-700/80 bg-zinc-950/70 hover:border-cyan-500/50 hover:bg-zinc-900/70'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <Upload className="h-8 w-8 text-cyan-400" />
        <p className="mt-2.5 text-sm font-semibold text-white">
          Kéo & thả file ảnh (JPG, PNG, WebP) vào đây hoặc bấm để chọn ảnh
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Phân tích tức thì thẻ APP2 ICC_PROFILE, PNG iCCP/sRGB chunk, EXIF ColorSpace & Hệ màu RGB/CMYK
        </p>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {diagnosis && (
        <div className="mt-5 grid grid-cols-1 gap-5 rounded-2xl border border-zinc-800 bg-zinc-950 p-5 lg:grid-cols-12">
          {/* Thumbnail */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3">
            {previewUrl && (
              <img
                src={previewUrl}
                alt={diagnosis.fileName}
                className="max-h-48 w-auto rounded-lg object-contain shadow-md"
              />
            )}
            <p className="mt-2 max-w-full truncate font-mono text-xs text-zinc-300">
              {diagnosis.fileName}
            </p>
            <p className="font-mono text-[11px] text-zinc-500">
              {diagnosis.format} • {diagnosis.fileSizeKB.toLocaleString()} KB
              {diagnosis.width && diagnosis.height
                ? ` • ${diagnosis.width}×${diagnosis.height}px`
                : ''}
            </p>
          </div>

          {/* Diagnosis Verdict */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
            <div
              className={`rounded-xl border p-4 ${
                diagnosis.status === 'safe-srgb'
                  ? 'border-emerald-500/40 bg-emerald-950/25'
                  : diagnosis.status === 'warning-wide'
                  ? 'border-amber-500/40 bg-amber-950/25'
                  : 'border-rose-500/40 bg-rose-950/25'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {diagnosis.status === 'safe-srgb' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                ) : diagnosis.status === 'warning-wide' ? (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                ) : (
                  <XOctagon className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                )}
                <div>
                  <h4
                    className={`text-sm sm:text-base font-bold ${
                      diagnosis.status === 'safe-srgb'
                        ? 'text-emerald-300'
                        : diagnosis.status === 'warning-wide'
                        ? 'text-amber-300'
                        : 'text-rose-300'
                    }`}
                  >
                    {diagnosis.headline}
                  </h4>
                  <p className="mt-1.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {diagnosis.explanation}
                  </p>
                </div>
              </div>
            </div>

            {/* Metadata grid */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-2.5">
                <span className="text-[11px] text-zinc-500 block">ICC Profile nhúng</span>
                <span
                  className={`mt-0.5 block font-mono font-bold ${
                    diagnosis.hasEmbeddedIcc ? 'text-cyan-300' : 'text-rose-400'
                  }`}
                >
                  {diagnosis.iccProfileName || 'Không có (Untagged)'}
                </span>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-2.5">
                <span className="text-[11px] text-zinc-500 block">Hệ màu (Color Mode)</span>
                <span className="mt-0.5 block font-mono font-semibold text-white">
                  {diagnosis.colorModel} {diagnosis.bitDepth ? `(${diagnosis.bitDepth}-bit)` : ''}
                </span>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-2.5">
                <span className="text-[11px] text-zinc-500 block">Cờ EXIF ColorSpace</span>
                <span className="mt-0.5 block font-mono font-semibold text-zinc-200">
                  {diagnosis.exifColorSpace || 'Không gắn cờ'}
                </span>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-2.5">
                <span className="text-[11px] text-zinc-500 block">Độ an toàn Zalo/Web</span>
                <span
                  className={`mt-0.5 block font-bold ${
                    diagnosis.status === 'safe-srgb'
                      ? 'text-emerald-400'
                      : diagnosis.status === 'warning-wide'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {diagnosis.status === 'safe-srgb'
                    ? '100% Chuẩn'
                    : diagnosis.status === 'warning-wide'
                    ? 'Tương đối'
                    : 'Dễ lệch màu'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-2.5 text-xs">
              <p className="text-zinc-300">
                <strong className="text-cyan-300">Khuyến nghị: </strong>
                {diagnosis.fixGuide}
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 font-medium text-zinc-200 hover:border-cyan-500/50"
              >
                <RefreshCw className="h-3.5 w-3.5 text-cyan-400" />
                <span>Kiểm tra ảnh khác</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
