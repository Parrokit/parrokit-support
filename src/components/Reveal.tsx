"use client";

import { useEffect, useRef } from "react";

// 화면 아래에 있던 칸이 들어올 때 살짝 떠오르게 한다.
// - 처음엔 그냥 보이게 그린다(JS가 없거나 늦어도 내용이 숨지 않게).
// - 이미 화면에 있는 칸, '움직임 줄이기'를 켠 사람에게는 아무것도 하지 않는다.
// - React 상태 대신 data-reveal만 바꾼다(모양은 globals.css).
export default function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.reveal = "hidden";
    // 스크롤할 때마다(한 프레임에 한 번) 칸 위쪽이 화면 아래 88% 선을 넘었는지 본다.
    // 지나쳐 위로 가 버린 경우(# 건너뛰기)도 위쪽 < 선이라 함께 보인다.
    let frame = 0;
    const check = () => {
      frame = 0;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.88) {
        el.dataset.reveal = "shown";
        window.removeEventListener("scroll", onScroll);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
