"use client";

import { useEffect, useRef } from "react";
import { useOverflowX } from "./ScrollRegion";

// 구독 카드 줄. 폰 폭에서는 옆으로 밀어 보는 줄(scroll-snap)이 되고, 처음에 '추천'(data-pick) 카드를 가운데 둔다.
// sm 이상에서는 그냥 격자.
export default function TierScroller({ children }: { children: React.ReactNode }) {
  // 폰 폭에서 옆으로 넘칠 때만 Tab으로 와서 화살표로 밀 수 있게(카드 안에 누를 것이 없다).
  const row = useRef<HTMLDivElement>(null);
  const over = useOverflowX(row);

  useEffect(() => {
    const el = row.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const pick = el.querySelector<HTMLElement>("[data-pick]");
    if (pick) el.scrollLeft = pick.offsetLeft - (el.clientWidth - pick.offsetWidth) / 2;
  }, []);

  return (
    <div
      ref={row}
      role={over ? "region" : undefined}
      aria-label={over ? "구독 단계" : undefined}
      tabIndex={over ? 0 : undefined}
      className="relative -mx-5 mt-12 focus-visible:outline-offset-[-2px] flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 py-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:py-0 lg:grid-cols-5 lg:items-center [&::-webkit-scrollbar]:hidden [&>*]:w-[78%] [&>*]:shrink-0 [&>*]:snap-center sm:[&>*]:w-auto"
    >
      {children}
    </div>
  );
}
