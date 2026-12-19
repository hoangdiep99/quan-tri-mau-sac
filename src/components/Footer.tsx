import React from 'react';
import { Aperture } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-zinc-800/80 bg-zinc-950 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8 text-xs text-zinc-500">
        <div className="flex items-center gap-2">
          <Aperture className="h-4 w-4 text-cyan-400" />
          <span className="font-semibold text-zinc-300">ColorLab VN</span>
          <span>— Cổng Kiến Thức Quản Trị Màu Sắc (CMS) & Hiệu Chuẩn Màn Hình Chuẩn Quốc Tế</span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a href="#tra-cuu-man-hinh" className="hover:text-zinc-300">
            Tra cứu Màn hình
          </a>
          <a href="#test-man-hinh" className="hover:text-zinc-300">
            Test Màn hình
          </a>
          <a href="#ban-chat-mau-sac" className="hover:text-zinc-300">
            Bản chất CMS
          </a>
          <a href="#thuc-hanh-photoshop" className="hover:text-zinc-300">
            Photoshop & Check ICC
          </a>
          <a href="#quy-trinh-can-mau" className="hover:text-zinc-300">
            Quy trình DisplayCAL
          </a>
        </div>
      </div>
    </footer>
  );
};
