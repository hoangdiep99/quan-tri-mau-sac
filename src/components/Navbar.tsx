import React, { useState } from 'react';
import { Aperture, Menu, X, Monitor, BookOpen, AlertTriangle, Sliders, Sparkles, ScanEye } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '#tra-cuu-man-hinh', label: 'Tra cứu Màn hình', icon: Monitor },
    { href: '#test-man-hinh', label: 'Test Màn hình', icon: ScanEye },
    { href: '#ban-chat-mau-sac', label: 'Bản chất CMS', icon: BookOpen },
    { href: '#lam-tuong', label: '3 Lầm tưởng', icon: AlertTriangle },
    { href: '#thuc-hanh-photoshop', label: 'Photoshop & Check Ảnh', icon: Sliders },
    { href: '#quy-trinh-can-mau', label: 'Quy trình Cân màu', icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a href="#" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-500 to-fuchsia-500 p-[1px] shadow-lg shadow-cyan-500/15">
            <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-zinc-950">
              <Aperture className="h-5 w-5 text-cyan-400 transition-transform duration-500 group-hover:rotate-90" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-white">ColorLab</span>
              <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300 border border-cyan-500/20">
                D65 • CIE
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 hidden sm:block">
              Cẩm Nang Quản Trị Màu Sắc & Thông Số Tấm Nền Màn Hình
            </p>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800/70 hover:text-white"
              >
                <Icon className="h-3.5 w-3.5 text-cyan-400/80" />
                {item.label}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white lg:hidden"
          aria-label="Mở menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-900"
                >
                  <Icon className="h-4 w-4 text-cyan-400" />
                  {item.label}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
