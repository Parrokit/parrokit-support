"use client";

import { useEffect, useState } from "react";

// 데스크톱 오른쪽 단계 목차. 화면 가운데에 걸린 단계를 표시한다.
export default function StepToc({ titles }: { titles: string[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = titles.map((_, i) => document.getElementById(`step-${i + 1}`)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number(e.target.id.replace("step-", "")) - 1);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    // 페이지 끝에 닿으면 마지막 단계가 가운데까지 못 올라와도 마지막을 표시한다.
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) setActive(titles.length - 1);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [titles]);

  return (
    <nav aria-label="단계" className="sticky top-24">
      <ol className="space-y-1 text-sm">
        {titles.map((t, i) => (
          <li key={t + i}>
            <a
              href={`#step-${i + 1}`}
              aria-current={active === i ? "step" : undefined}
              className={`flex gap-3 rounded-xl px-3 py-2 transition-colors ${
                active === i ? "bg-primary-soft font-semibold text-primary" : "text-text-2 hover:text-foreground"
              }`}
            >
              <span className="tabular-nums">{i + 1}</span>
              <span>{t}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
