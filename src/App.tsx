import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MonitorLookup } from './components/MonitorLookup';
import { ColorScienceSection } from './components/ColorScienceSection';
import { MythsSection } from './components/MythsSection';
import { PhotoshopGuideSection } from './components/PhotoshopGuideSection';
import { CalibrationServiceSection } from './components/CalibrationServiceSection';
import { MonitorTestLab } from './components/MonitorTestLab';
import { BackToTopButton } from './components/BackToTopButton';
import { Footer } from './components/Footer';

/**
 * Tăng tốc độ lăn chuột (Mouse Wheel Booster ~1.6x) mượt theo tần số quét màn hình (60Hz–240Hz),
 * không làm chậm trackpad, không ảnh hưởng Ctrl+Lăn (Zoom) và tự nhường cho các khung cuộn con.
 */
function useFastWheelScroll(speedMultiplier = 1.6) {
  useEffect(() => {
    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let rafId: number | null = null;
    let lastTime = 0;

    const canInnerElementScroll = (el: HTMLElement | null, deltaY: number): boolean => {
      let node: HTMLElement | null = el;
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node);
        const overflowY = style.overflowY;
        if (
          (overflowY === 'auto' || overflowY === 'scroll') &&
          node.scrollHeight > node.clientHeight + 1
        ) {
          if (deltaY < 0 && node.scrollTop > 0) return true;
          if (deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) {
            return true;
          }
        }
        node = node.parentElement;
      }
      return false;
    };

    const animate = (now: number) => {
      const dt = lastTime ? Math.min(48, now - lastTime) : 16.67;
      lastTime = now;

      // Nội suy độc lập tần số quét (nhanh, dứt khoát, không trễ tay)
      const alpha = 1 - Math.pow(1 - 0.34, dt / 16.67);
      currentY += (targetY - currentY) * alpha;

      if (Math.abs(targetY - currentY) < 0.6) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        rafId = null;
        lastTime = 0;
        return;
      }

      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(animate);
    };

    const onWheel = (e: WheelEvent) => {
      // Bỏ qua khi giữ phím chức năng (Ctrl+Wheel để zoom trình duyệt, Shift+Wheel cuộn ngang)
      if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return;

      // Nhường quyền cuộn tự nhiên cho các danh sách/modal con bên trong
      if (canInnerElementScroll(e.target as HTMLElement | null, e.deltaY)) return;

      // Quy đổi đơn vị delta sang pixel
      const rawPx =
        e.deltaMode === 1
          ? e.deltaY * 36
          : e.deltaMode === 2
          ? e.deltaY * window.innerHeight * 0.85
          : e.deltaY;

      // Bỏ qua vuốt Trackpad li ti (< 18px) để giữ quán tính gốc của touchpad laptop
      if (e.deltaMode === 0 && Math.abs(rawPx) < 18) return;

      e.preventDefault();

      // Đồng bộ nếu trước đó người dùng vừa kéo thanh cuộn thủ công
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetY = Math.max(0, Math.min(maxScroll, targetY + rawPx * speedMultiplier));

      if (rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const onAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const targetEl = document.querySelector(hash);
      if (targetEl) {
        e.preventDefault();
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
          lastTime = 0;
        }
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('click', onAnchorClick);

    return () => {
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('click', onAnchorClick);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [speedMultiplier]);
}

export function App() {
  const [quickSearchQuery, setQuickSearchQuery] = useState('');
  useFastWheelScroll(1.6);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar />
      <main>
        <HeroSection onQuickSearch={(q) => setQuickSearchQuery(q)} />
        <MonitorLookup externalQuery={quickSearchQuery} />
        <MonitorTestLab />
        <ColorScienceSection />
        <MythsSection />
        <PhotoshopGuideSection />
        <CalibrationServiceSection />
      </main>
      <BackToTopButton />
      <Footer />
    </div>
  );
}

export default App;
