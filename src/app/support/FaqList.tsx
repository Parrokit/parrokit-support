"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CATEGORIES, FAQS, type FaqCategory } from "./faqs";
import Linkify from "@/components/Linkify";

const ALL = "전체";

function normalize(s: string) {
  return s.toLowerCase().replace(/\s+/g, "");
}

// 질문 글에서 검색어와 같은 부분을 칠한다(띄어쓰기까지 같을 때만).
function Mark({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <Fragment>
      {text.slice(0, i)}
      <mark className="rounded bg-primary-soft px-0.5 text-primary">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </Fragment>
  );
}

// 검색어(정규화된 것)가 질문·답·찾을 말 어디든 들어 있으면 맞는 것으로 본다.
function matches(f: (typeof FAQS)[number], q: string) {
  return !q || normalize(f.q).includes(q) || f.a.some((line) => normalize(line).includes(q)) || (f.keywords ?? []).some((k) => normalize(k).includes(q));
}

// 주소의 ?q=. 서버에선 늘 빈 값이고, 브라우저에서 붙은 뒤 읽는다(주소가 바뀌어도 다시 읽을 일은 없어 구독은 비운다).
const noSubscribe = () => () => {};
function readUrlQuery() {
  return new URLSearchParams(window.location.search).get("q") ?? "";
}

export type HelpLinks = Record<string, { href: string; title: string }>;

export default function FaqList({ helpLinks = {} }: { helpLinks?: HelpLinks }) {
  // useSearchParams를 쓰면 이 목록이 서버 HTML에서 빠지고(Suspense 대체 목록) 브라우저에서야 그려진다.
  // 서버와 같은 빈 검색으로 그린 뒤, ?q=가 있으면 그때 넣는다.
  const urlQuery = useSyncExternalStore(noSubscribe, readUrlQuery, () => "");
  const [typed, setQuery] = useState<string | null>(null);
  const query = typed ?? urlQuery;
  const [category, setCategory] = useState<FaqCategory | typeof ALL>(ALL);

  const items = useMemo(() => {
    const q = normalize(query);
    return FAQS.filter((f) => (category === ALL || f.category === category) && matches(f, q));
  }, [query, category]);

  // 분류 칩 숫자는 지금 검색어에 맞는 개수(검색어가 없으면 전체 개수).
  const counts = useMemo(() => {
    const q = normalize(query);
    const m: Record<string, number> = { [ALL]: 0 };
    for (const f of FAQS) {
      if (!matches(f, q)) continue;
      m[ALL] += 1;
      m[f.category] = (m[f.category] ?? 0) + 1;
    }
    return m;
  }, [query]);

  // 인쇄할 때는 답을 모두 펼친다(접힌 details는 답이 인쇄되지 않는다). 끝나면 사람이 열어 둔 것만 다시 열린 채로.
  useEffect(() => {
    let wasOpen: HTMLDetailsElement[] = [];
    const before = () => {
      const all = [...document.querySelectorAll<HTMLDetailsElement>("[data-faq] details")];
      wasOpen = all.filter((d) => d.open);
      all.forEach((d) => (d.open = true));
    };
    const after = () => {
      document.querySelectorAll<HTMLDetailsElement>("[data-faq] details").forEach((d) => (d.open = wasOpen.includes(d)));
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  // 주소에 #질문id가 있으면 그 질문을 펼치고 그 자리로 간다. 같은 페이지에서 #만 바뀔 때도.
  // 목록이 하이드레이션 뒤에 그려져서 브라우저의 기본 # 이동이 닿지 않는다.
  useEffect(() => {
    const openFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const item = id ? document.getElementById(id) : null;
      const el = item?.querySelector("details");
      if (!item || !el) return;
      el.open = true;
      item.scrollIntoView({ block: "start" });
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  return (
    <div>
      <label className="relative block print:hidden">
        <span className="sr-only">질문 검색</span>
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-text-3" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="예: 환불, 비밀번호, 자막"
          className="w-full rounded-2xl bg-surface py-4 pl-12 pr-4 text-base outline-none ring-primary/40 transition-shadow focus:bg-background focus:ring-2"
        />
      </label>

      {/* 분류 칩은 한 줄로 두고 넘치면 옆으로 민다. 줄바꿈을 허용하면 글꼴이 늦게 바뀔 때 1줄↔2줄이 되어
          아래 목록 전체가 40px 밀렸다(CLS 0.17). 위아래 py는 포커스 테두리가 잘리지 않게 둔 여유. */}
      <div
        role="group"
        aria-label="분류"
        className="-mx-5 -mb-1.5 mt-2.5 flex gap-2 overflow-x-auto px-5 py-1.5 [scrollbar-width:none] sm:-mx-1.5 sm:px-1.5 [&::-webkit-scrollbar]:hidden print:hidden"
      >
        {[ALL, ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c as FaqCategory | typeof ALL)}
            aria-pressed={category === c}
            // 검색 결과가 0인 분류는 눌러도 빈 목록이라 잠근다(지금 고른 것은 그대로 둔다).
            disabled={category !== c && !counts[c]}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-[color,background-color,opacity] disabled:cursor-default disabled:opacity-45 ${
              category === c ? "bg-foreground text-background" : "bg-surface text-text-2 enabled:hover:text-foreground"
            }`}
          >
            {c}
            <span className={`ml-1.5 tabular-nums ${category === c ? "opacity-60" : "text-text-3"}`}>
              {counts[c] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <ul data-faq className="mt-8 space-y-1 print:mt-4">
        {items.map((f) => (
          <li key={f.id} id={f.id} className="scroll-mt-6 print:break-inside-avoid">
            <details
              className="group rounded-2xl px-5 transition-colors hover:bg-surface/70 open:bg-surface"
              open={items.length <= 2}
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4">
                <span>
                  {category === ALL ? <span className="mr-2 text-xs font-bold text-primary">{f.category}</span> : null}
                  <span className="font-semibold">
                    <Mark text={f.q} query={query} />
                  </span>
                </span>
                <svg className="mt-1 shrink-0 text-text-3 transition-transform group-open:rotate-180 print:hidden" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div className="space-y-2 pb-5 pr-8 leading-relaxed text-text-2">
                {f.a.map((line) => (
                  <p key={line}>
                    <Linkify text={line} />
                  </p>
                ))}
                {helpLinks[f.id] ? (
                  <Link
                    href={helpLinks[f.id].href}
                    className="!mt-4 inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft print:hidden"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <rect x="6" y="2.5" width="12" height="19" rx="3" />
                      <path d="M10.5 18h3" />
                    </svg>
                    {helpLinks[f.id].title} 화면으로 보기
                  </Link>
                ) : null}
              </div>
            </details>
          </li>
        ))}
      </ul>
      {items.length === 0 ? (
        <div className="rounded-3xl bg-surface px-6 py-12 text-center">
          <p className="font-semibold">찾는 질문이 없어요</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              onClick={() => {
                setQuery("");
                setCategory(ALL);
              }}
              className="rounded-full bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-primary-soft hover:text-primary"
            >
              검색 지우기
            </button>
            <Link
              href="/help"
              className="rounded-full bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-primary-soft hover:text-primary"
            >
              도움말 보기
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
