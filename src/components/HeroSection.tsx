import React, { useState } from 'react';
import { Search, ShieldCheck, Cpu, Eye, ArrowRight, CheckCircle2 } from 'lucide-react';

interface HeroSectionProps {
  onQuickSearch: (modelQuery: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onQuickSearch }) => {
  const [heroInput, setHeroInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(heroInput);
    const el = document.getElementById('tra-cuu-man-hinh');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const quickExamples = ['U2723QE', 'PA278CV', '27UP850', 'SW272U', 'MacBook Pro', '27GP850'];

  return (
    <section className="relative overflow-hidden border-b border-zinc-800/80 pt-12 pb-16 sm:pt-16 sm:pb-24">
      {/* Background Optical Spectrum Glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute top-12 right-1/4 h-80 w-80 rounded-full bg-fuchsia-500/10 blur-[120px]" />
        <div className="absolute bottom-0 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/8 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-300 mb-6">
            <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
            <span>Kỷ luật Kỹ thuật Quang học & Thuật toán Số học • Chuẩn CIE 1931 / ICC</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.15]">
            Hiểu Đúng Bản Chất{' '}
            <span className="bg-gradient-to-r from-red-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Quản Trị Màu Sắc
            </span>{' '}
            & Tấm Nền Màn Hình
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-zinc-400 leading-relaxed">
            Quản trị màu sắc (CMS) không phải cảm tính hay chiêu trò tiếp thị. Tra cứu thông số phần cứng màn hình của bạn, hiểu rõ vì sao ảnh sai màu giữa Photoshop – Zalo – Điện thoại và thiết lập quy trình chuẩn quốc tế.
          </p>

          {/* Quick Monitor Search Bar */}
          <form onSubmit={handleSubmit} className="mx-auto mt-8 max-w-2xl">
            <div className="relative flex items-center rounded-2xl border border-zinc-700/80 bg-zinc-900/90 p-1.5 shadow-2xl shadow-black/60 focus-within:border-cyan-500/70 focus-within:ring-2 focus-within:ring-cyan-500/20">
              <Search className="ml-3.5 h-5 w-5 shrink-0 text-zinc-400" />
              <input
                type="text"
                value={heroInput}
                onChange={(e) => setHeroInput(e.target.value)}
                placeholder="Nhập mã màn hình để check thông số tấm nền (VD: U2723QE, PA279CRV, 27UP850...)"
                className="w-full bg-transparent px-3.5 py-2.5 text-sm sm:text-base text-white placeholder-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-cyan-500 px-4 sm:px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-400"
              >
                <span>Tra cứu</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-400">
              <span>Mã phổ biến:</span>
              {quickExamples.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setHeroInput(code);
                    onQuickSearch(code);
                    document.getElementById('tra-cuu-man-hinh')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-zinc-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
                >
                  {code}
                </button>
              ))}
            </div>
          </form>

          {/* 3 Core Pillars */}
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3 text-left">
            <a
              href="#ban-chat-mau-sac"
              className="group rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5 transition hover:border-cyan-500/40 hover:bg-zinc-900/90"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                  <Cpu className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-zinc-500 group-hover:text-cyan-400">PHẦN I & II →</span>
              </div>
              <h3 className="mt-3.5 text-sm font-bold text-white">Bản chất Mã số & Không gian màu</h3>
              <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                Mô phỏng trực quan RGB Encode, tọa độ CIE 1931, sự khác biệt giữa 100% Volume và Tọa độ chuẩn, phần mềm có CMS vs Mù màu.
              </p>
            </a>

            <a
              href="#thuc-hanh-photoshop"
              className="group rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5 transition hover:border-emerald-500/40 hover:bg-zinc-900/90"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Eye className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-zinc-500 group-hover:text-emerald-400">PHẦN III & IV →</span>
              </div>
              <h3 className="mt-3.5 text-sm font-bold text-white">Thực hành Photoshop & Điện thoại</h3>
              <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                Phá bỏ lầm tưởng "cân màu theo iPhone", hướng dẫn Color Settings (Ctrl+Shift+K), Proof Colors (Ctrl+Y) và tối ưu màn điện thoại.
              </p>
            </a>

            <a
              href="#dich-vu-can-mau"
              className="group rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5 transition hover:border-fuchsia-500/40 hover:bg-zinc-900/90"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/15 text-fuchsia-400">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-zinc-500 group-hover:text-fuchsia-400">DISPLAYCAL →</span>
              </div>
              <h3 className="mt-3.5 text-sm font-bold text-white">Cân màu tận nơi X-Rite & DisplayCAL</h3>
              <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                Quy trình 5 bước đo 175–1000 patch bằng i1 Display Pro / ColorChecker Display Pro kèm file Correction chuẩn từng loại tấm nền.
              </p>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
