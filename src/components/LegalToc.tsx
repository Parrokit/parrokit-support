"use client";

import { useEffect, useRef, useState } from "react";
import TocLabel from "./TocLabel";

export type TocItem = { id: string; label: string };

// 사람이 직접 스크롤하는 입력 — 이것이 오면 # 주소로 고정해 둔 조항을 놓고 다시 읽는 선대로 칠한다(445).
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

// 약관·개인정보 조항 목차. 데스크톱은 왼쪽에 따라 내려오고, 지금 읽는 조항을 표시한다.
export default function LegalToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  // # 주소로 들어왔거나 목차를 누른 조항. 짧은 조항(제9조 두 줄)으로 가면 다음 조항이 읽는 선에 걸려 그쪽이 칠해졌고,
  // 맨 끝 조항은 쪽 바닥에 막혀 읽는 선까지 못 올라와 앞 조항이 칠해졌다(1280 /privacy#a09 → 제10조, 445). 사람이 스크롤할 때까지 이것을 칠한다.
  const pinned = useRef<string | null>(null);

  useEffect(() => {
    // 화면 위에서 30% 선을 지난 마지막 조항이 지금 조항이다. 짧은 조항 둘이 한꺼번에 걸려도 하나만 고른다.
    let frame = 0;
    const update = () => {
      frame = 0;
      if (pinned.current) return setActive(pinned.current);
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
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      pinned.current = items.some((it) => it.id === id) ? id : null;
      update();
    };
    const unpin = () => {
      if (!pinned.current) return;
      pinned.current = null;
      update();
    };
    const onKey = (e: KeyboardEvent) => {
      if (SCROLL_KEYS.has(e.key)) unpin();
    };
    fromHash();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", fromHash);
    window.addEventListener("wheel", unpin, { passive: true });
    window.addEventListener("touchmove", unpin, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener("wheel", unpin);
      window.removeEventListener("touchmove", unpin);
      window.removeEventListener("keydown", onKey);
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
              // 같은 #를 다시 누르면 hashchange가 없으니 여기서도 고정한다.
              onClick={() => {
                pinned.current = it.id;
                setActive(it.id);
              }}
              aria-current={active === it.id ? "location" : undefined}
              className={`block rounded-lg px-3 py-1.5 transition-colors ${
                active === it.id ? "bg-primary-soft font-semibold text-primary" : "text-text-2 hover:text-foreground"
              }`}
            >
              <TocLabel label={it.label} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
