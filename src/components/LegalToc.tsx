"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; label: string };

// 약관·개인정보 조항 목차. 데스크톱은 왼쪽에 따라 내려오고, 지금 읽는 조항을 표시한다.
export default function LegalToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    // 화면 위에서 30% 선을 지난 마지막 조항이 지금 조항이다. 짧은 조항 둘이 한꺼번에 걸려도 하나만 고른다.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let current = items[0]?.id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= line) current = it.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav aria-label="조항 목차" className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
      <ol className="space-y-0.5 text-sm">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              aria-current={active === it.id ? "location" : undefined}
              className={`block rounded-lg px-3 py-1.5 transition-colors ${
                active === it.id ? "bg-primary-soft font-semibold text-primary" : "text-text-2 hover:text-foreground"
              }`}
            >
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
