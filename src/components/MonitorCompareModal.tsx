import React from 'react';
import { X, Scale, Trash2, Sparkles } from 'lucide-react';
import { MonitorSpec } from '../data/monitors';

interface MonitorCompareBarProps {
  items: MonitorSpec[];
  onOpenCompare: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export const MonitorCompareBar: React.FC<MonitorCompareBarProps> = ({
  items,
  onOpenCompare,
  onRemove,
  onClear,
}) => {
  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[94vw] max-w-3xl -translate-x-1/2 rounded-2xl border border-cyan-500/40 bg-zinc-950/95 p-3 shadow-2xl shadow-black/80 backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400">
            <Scale className="h-4 w-4" />
            <span>So sánh ({items.length}/3):</span>
          </span>
          {items.map((m) => (
            <span
              key={m.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white"
            >
              <span>
                {m.brand} {m.model}
              </span>
              <button
                type="button"
                onClick={() => onRemove(m.id)}
                className="text-zinc-400 hover:text-rose-400"
                aria-label={`Bỏ ${m.model}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Xóa</span>
          </button>
          <button
            type="button"
            onClick={onOpenCompare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-cyan-400"
          >
            <Scale className="h-3.5 w-3.5" />
            <span>Đối chiếu thông số ({items.length})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface MonitorCompareModalProps {
  items: MonitorSpec[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

export const MonitorCompareModal: React.FC<MonitorCompareModalProps> = ({
  items,
  onClose,
  onRemove,
}) => {
  if (items.length === 0) return null;

  const maxPpi = Math.max(...items.map((m) => m.ppi));
  const maxBright = Math.max(...items.map((m) => m.brightness));
  const maxP3 = Math.max(...items.map((m) => m.gamut.dciP3 || 0));
  const maxAdobe = Math.max(...items.map((m) => m.gamut.adobeRgb || 0));
  const maxHz = Math.max(...items.map((m) => m.refreshRate));

  const rows: Array<{
    label: string;
    render: (m: MonitorSpec) => React.ReactNode;
  }> = [
    {
      label: 'Kích thước & Năm ra mắt',
      render: (m) => (
        <span>
          <strong>{m.size}"</strong> ({m.actualDiagonalIn}" thực) • Năm {m.year}
        </span>
      ),
    },
    {
      label: 'Độ phân giải & Mật độ ảnh',
      render: (m) => (
        <span className={m.ppi === maxPpi && items.length > 1 ? 'font-bold text-emerald-300' : ''}>
          {m.resW} × {m.resH} ({m.aspectRatio}) • <strong>{m.ppi} PPI</strong> ({m.pixelPitchMm} mm)
        </span>
      ),
    },
    {
      label: 'Công nghệ Tấm nền (Panel)',
      render: (m) => <span className="font-semibold text-cyan-300">{m.panelType}</span>,
    },
    {
      label: 'Nhà sản xuất & Mã Cell Panel',
      render: (m) => (
        <span>
          {m.panelManufacturer}
          {m.panelModel !== 'OEM Custom Cell' ? ` (${m.panelModel})` : ''}
        </span>
      ),
    },
    {
      label: 'Công nghệ Đèn nền',
      render: (m) => <span>{m.backlight}</span>,
    },
    {
      label: 'Độ sâu Bit màu & FRC',
      render: (m) => (
        <span className={!m.frc && m.bitsTotal === 30 ? 'font-bold text-fuchsia-300' : ''}>
          {m.colorDepth} ({m.frc ? 'Có FRC' : 'True Native Bit'})
        </span>
      ),
    },
    {
      label: 'Độ phủ sRGB / DCI-P3 / Adobe RGB',
      render: (m) => (
        <div className="space-y-0.5 font-mono">
          <div className="text-emerald-400">sRGB: {m.gamut.srgb}%</div>
          <div
            className={
              (m.gamut.dciP3 || 0) === maxP3 && maxP3 > 0 && items.length > 1
                ? 'font-bold text-fuchsia-300'
                : 'text-zinc-300'
            }
          >
            DCI-P3: {m.gamut.dciP3 ? `${m.gamut.dciP3}%` : '—'}
          </div>
          <div
            className={
              (m.gamut.adobeRgb || 0) === maxAdobe && maxAdobe > 0 && items.length > 1
                ? 'font-bold text-cyan-300'
                : 'text-zinc-400'
            }
          >
            Adobe RGB: {m.gamut.adobeRgb ? `${m.gamut.adobeRgb}%` : '~75%'}
          </div>
        </div>
      ),
    },
    {
      label: 'Độ sáng & Tương phản tĩnh',
      render: (m) => (
        <span
          className={
            m.brightness === maxBright && items.length > 1 ? 'font-semibold text-amber-300' : ''
          }
        >
          {m.brightness} cd/m² • <strong>{m.contrast}</strong>
        </span>
      ),
    },
    {
      label: 'Tần số quét & Phản hồi GTG',
      render: (m) => (
        <span className={m.refreshRate === maxHz && items.length > 1 ? 'font-bold text-cyan-300' : ''}>
          {m.refreshRate} Hz • {m.responseTimeGtG}
        </span>
      ),
    },
    {
      label: 'Hardware LUT & Cân xuất xưởng',
      render: (m) => (
        <span>
          {m.hardwareLut ? <strong className="text-fuchsia-300">{m.hardwareLut} • </strong> : null}
          {m.factoryCalibrated}
        </span>
      ),
    },
    {
      label: 'Bề mặt & Cổng kết nối',
      render: (m) => (
        <span className="text-zinc-400">
          {m.surface} • {m.ports}
        </span>
      ),
    },
    {
      label: 'Phổ DisplayCAL Khuyến nghị',
      render: (m) => (
        <div className="space-y-1">
          <span className="font-mono text-[11px] text-cyan-300">
            {m.calibrationAdvice.displayCalCorrection}
          </span>
          {m.calibrationAdvice.needsWhiteDriftComp && (
            <div className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-300">
              <Sparkles className="h-3 w-3" /> Bật White Drift Comp
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base sm:text-lg font-bold text-white">
              Đối Chiếu Trực Tiếp Thông Số Tấm Nền ({items.length} màn hình)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-auto p-4 sm:p-6">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="w-48 py-3 pr-4 font-mono text-[11px] uppercase text-zinc-400">
                  Hạng mục kỹ thuật
                </th>
                {items.map((m) => (
                  <th key={m.id} className="py-3 px-3 align-top">
                    <div className="flex items-start justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 p-3">
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase text-cyan-400">
                          {m.brand} {m.series ? `• ${m.series}` : ''}
                        </span>
                        <div className="mt-0.5 text-sm font-bold text-white">{m.model}</div>
                      </div>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onRemove(m.id)}
                          className="text-zinc-500 hover:text-rose-400"
                          title="Bỏ khỏi bảng so sánh"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-zinc-900/40">
                  <td className="py-3 pr-4 font-semibold text-zinc-300 align-top">{row.label}</td>
                  {items.map((m) => (
                    <td key={m.id} className="py-3 px-3 text-zinc-200 align-top leading-relaxed">
                      {row.render(m)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
