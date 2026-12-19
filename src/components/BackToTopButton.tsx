import React, { useEffect, useState } from 'react';
import { ArrowUp, Search } from 'lucide-react';

export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col gap-2">
      <a
        href="#tra-cuu-man-hinh"
        title="Nhảy tới ô Tra cứu Màn hình"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-500/40 bg-zinc-900/90 text-cyan-400 shadow-lg shadow-black/50 backdrop-blur-md transition hover:border-cyan-400 hover:bg-cyan-500 hover:text-zinc-950"
      >
        <Search className="h-4 w-4" />
      </a>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        title="Cuộn lên đầu trang"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900/90 text-zinc-200 shadow-lg shadow-black/50 backdrop-blur-md transition hover:border-zinc-500 hover:bg-zinc-800 hover:text-white"
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
};
