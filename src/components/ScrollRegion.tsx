"use client";

import { useEffect, useRef, useState } from "react";

// 옆으로 넘치는 칸. 안에 누를 것이 없으면 키보드로는 밀 수 없어서(사파리), 넘칠 때만 Tab으로 올 수 있게 하고
// 이름을 붙인다. 넘치지 않으면(넓은 화면) 그냥 div — 쓸데없는 Tab 자리를 만들지 않는다.
export function useOverflowX(ref: React.RefObject<HTMLElement | null>) {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // ResizeObserver는 observe 직후 한 번 알려 주므로 처음 값도 여기서 잡힌다.
    const ro = new ResizeObserver(() => setOver(el.scrollWidth > el.clientWidth + 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return over;
}

export default function ScrollRegion({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const over = useOverflowX(ref);
  return (
    <div
      ref={ref}
      role={over ? "region" : undefined}
      aria-label={over ? label : undefined}
      tabIndex={over ? 0 : undefined}
      className={className}
    >
      {children}
    </div>
  );
}
