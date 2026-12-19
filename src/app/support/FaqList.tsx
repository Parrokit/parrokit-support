"use client";

import Link from "next/link";
import Image from "next/image";
import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CATEGORIES, FAQS, type FaqCategory } from "./faqs";
import Linkify from "@/components/Linkify";
import TierTable, { groupTierLines } from "@/components/TierTable";

const ALL = "전체";

// 화면 글의 '·' 앞엔 줄바꿈용 잇기표(U+2060)가 있어(joinDots), 거기서 복사해 붙인 검색어에도 섞여 온다 — 함께 지운다.
const INVISIBLE = /[\u200b-\u200d\u2060\ufeff]/g;

function normalize(s: string) {
  return s.toLowerCase().replace(INVISIBLE, "").replace(/\s+/g, "");
}

// 질문 글에서 칠할 말([marks])이 든 곳을 모두 칠한다. 통째로 찾았으면 검색어(띄어쓰기까지 같을 때만),
// 나눠 찾았으면 낱말과 그 끝을 뗀 꼴 — 왜 이 질문이 나왔는지 보이게(12-16, 204번).
function Mark({ text, marks }: { text: string; marks: string[] }) {
  const lower = text.toLowerCase();
  const spans: [number, number][] = [];
  for (const m of marks) {
    const k = m.toLowerCase();
    if (!k) continue;
    for (let i = lower.indexOf(k); i >= 0; i = lower.indexOf(k, i + k.length)) spans.push([i, i + k.length]);
  }
  if (!spans.length) return <>{text}</>;
  spans.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [s, e] of spans) {
    const last = merged[merged.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else merged.push([s, e]);
  }
  let at = 0;
  return (
    <Fragment>
      {merged.map(([s, e]) => {
        const before = text.slice(at, s);
        at = e;
        return (
          <Fragment key={s}>
            {before}
            {/* 바탕은 양옆 2px 넓히되(px-0.5) 같은 만큼 당겨(-mx-0.5) 글자 자리는 그대로 — 전엔 칠한 말 뒤 토씨가
                4px 밀려 '구독 은'처럼 띄어 쓴 것 같았다(12-16, 212번). 줄이 바뀌어도 양쪽 조각에 바탕이 붙게 clone.
                고대비에선 반투명 바탕의 투명도만 남아 어두운 바탕에 검은 글자가 되어 칠한 말이 안 보였다 —
                시스템 형광펜 색(Mark·MarkText)을 그대로 쓴다(213번). */}
            <mark className="-mx-0.5 rounded bg-primary-soft px-0.5 text-primary box-decoration-clone forced-colors:bg-[Mark] forced-colors:text-[MarkText]">
              {text.slice(s, e)}
            </mark>
          </Fragment>
        );
      })}
      {text.slice(at)}
    </Fragment>
  );
}

// 검색어(정규화된 것)가 질문·답·찾을 말 어디든 들어 있으면 맞는 것으로 본다.
function matches(f: (typeof FAQS)[number], q: string) {
  return !q || normalize(f.q).includes(q) || f.a.some((line) => normalize(line).includes(q)) || (f.keywords ?? []).some((k) => normalize(k).includes(q));
}

// 통째로 찾아 하나도 없을 때만(12-16, 203번): 띄어 쓴 낱말(두 글자 이상)로 나눠, 가장 많은 낱말이 든 질문들을 보인다.
// '게임이 안 열려요'·'단어 맞추기'·'비밀번호 잊어버렸어요'가 0건이었다. 낱말 끝의 토씨·어미('게임이'·'잊어버렸어요')는
// 끝 한두 글자를 뗀 꼴로도 찾는다. 통째로 찾히는 검색은 결과가 그대로다.
const wordForms = (w: string) => [w, ...(w.length >= 3 ? [w.slice(0, -1)] : []), ...(w.length >= 4 ? [w.slice(0, -2)] : [])];

function splitMatches(words: string[]): Set<string> {
  if (words.length < 2) return new Set();
  const scored = FAQS.map((f) => ({ id: f.id, n: words.filter((w) => wordForms(w).some((v) => matches(f, v))).length }));
  const best = Math.max(0, ...scored.map((s) => s.n));
  return new Set(best ? scored.filter((s) => s.n === best).map((s) => s.id) : []);
}

// 검색어에 맞는 질문 id들(검색어가 없으면 null, 모두)과 질문 글에서 칠할 말.
function search(query: string): { ids: Set<string> | null; marks: string[] } {
  const q = normalize(query);
  if (!q) return { ids: null, marks: [] };
  const whole = FAQS.filter((f) => matches(f, q)).map((f) => f.id);
  if (whole.length) return { ids: new Set(whole), marks: [query.replace(INVISIBLE, "").replace(/\u00a0/g, " ").trim()] };
  const words = query.replace(INVISIBLE, "").split(/\s+/).map(normalize).filter((w) => w.length >= 2);
  return { ids: splitMatches(words), marks: words.length >= 2 ? words.flatMap(wordForms) : [] };
}

// 주소의 ?q=. 서버에선 늘 빈 값이고, 브라우저에서 붙은 뒤 읽는다(주소가 바뀌어도 다시 읽을 일은 없어 구독은 비운다).
const noSubscribe = () => () => {};
function readUrlQuery() {
  return new URLSearchParams(window.location.search).get("q") ?? "";
}
// 주소의 ?c=(분류 칩). 모르는 값이면 무시한다.
function readUrlCategory() {
  const c = new URLSearchParams(window.location.search).get("c") ?? "";
  return (CATEGORIES as readonly string[]).includes(c) ? c : "";
}

export type HelpLinks = Record<string, { href: string; title: string; image?: string; focus?: string }>;

// 칩이 줄 끝 흐림(scroll-px-10 = 40px, 291) 안에 서지 않게 칩 줄만 옆으로 민다. 페이지는 안 움직인다.
function keepChipInView(chip: HTMLElement) {
  const row = chip.parentElement;
  if (!row) return;
  const pad = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
  const r = row.getBoundingClientRect();
  const c = chip.getBoundingClientRect();
  if (c.left < r.left + pad) row.scrollLeft -= r.left + pad - c.left;
  else if (c.right > r.right - pad) row.scrollLeft += c.right - (r.right - pad);
}

export default function FaqList({ helpLinks = {} }: { helpLinks?: HelpLinks }) {
  // useSearchParams를 쓰면 이 목록이 서버 HTML에서 빠지고(Suspense 대체 목록) 브라우저에서야 그려진다.
  // 서버와 같은 빈 검색으로 그린 뒤, ?q=가 있으면 그때 넣는다.
  const urlQuery = useSyncExternalStore(noSubscribe, readUrlQuery, () => "");
  const [typed, setQuery] = useState<string | null>(null);
  const query = typed ?? urlQuery;
  const urlCategory = useSyncExternalStore(noSubscribe, readUrlCategory, () => "") as FaqCategory | "";
  const [picked, setCategory] = useState<FaqCategory | typeof ALL | null>(null);
  const category = picked ?? (urlCategory || ALL);

  const { ids, marks } = useMemo(() => search(query), [query]);
  const items = useMemo(
    () => FAQS.filter((f) => (category === ALL || f.category === category) && (!ids || ids.has(f.id))),
    [ids, category],
  );

  // 분류 칩 숫자는 지금 검색어에 맞는 개수(검색어가 없으면 전체 개수).
  const counts = useMemo(() => {
    const m: Record<string, number> = { [ALL]: 0 };
    for (const f of FAQS) {
      if (ids && !ids.has(f.id)) continue;
      m[ALL] += 1;
      m[f.category] = (m[f.category] ?? 0) + 1;
    }
    return m;
  }, [ids]);

  // 친 검색어(?q=)와 고른 분류 칩(?c=)을 주소에 남긴다(12-16, 205·206번). 전엔 질문의 '화면으로 보기'나 위 메뉴로 갔다가
  // 뒤로 오면 목록이 새로 그려지며 검색·칩이 비었다(29개 전부·'전체'). 주소에 있으면 뒤로 오기·새로 고침·주소 공유에도 남는다.
  // 칠 때마다가 아니라 멈춘 뒤 한 번 — 사파리는 30초에 100번 넘게 바꾸면 막는다. # 위치는 그대로 둔다.
  useEffect(() => {
    if (typed === null && picked === null) return;
    const t = setTimeout(() => {
      const url = new URL(window.location.href);
      // 답에서 복사한 검색어엔 경로 단계 안 nbsp(452)·'·' 앞 잇기표가 섞여 와 주소가 'Google%C2%A0Play'가 됐다 — 찾는 건 같으니 주소엔 맨 빈칸으로(454).
      const q = query.replace(INVISIBLE, "").replace(/\u00a0/g, " ").trim();
      if (q) url.searchParams.set("q", q);
      else url.searchParams.delete("q");
      if (category !== ALL) url.searchParams.set("c", category);
      else url.searchParams.delete("c");
      if (url.href === window.location.href) return;
      try {
        window.history.replaceState(null, "", url);
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [typed, picked, query, category]);

  // 눌린 칩이 옆으로 미는 칩 줄 밖에 있으면 줄 안으로 민다(12-16, 208번). 폰에서 ?c=커뮤니티로 열면 눌린 칩이
  // 줄 오른쪽 밖(671px, 줄 끝 375px)에 있어 무엇이 골라졌는지 안 보였다. 칩 줄만 옆으로 밀고 페이지는 안 움직인다.
  const chipRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chip = chipRow.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!chip) return;
    keepChipInView(chip);
    // 글꼴이 늦게 바뀌면 칩 폭이 달라져 다시 맞춘다.
    document.fonts?.ready.then(() => keepChipInView(chip));
  }, [category]);

  // 칩 줄이 옆으로 더 있으면 그쪽 끝을 흐리게(12-17, 291번). 폰 폭에서 칩이 화면 끝에서 뚝 잘려 '더 있다'가 안 보였다.
  // 끝까지 밀면 그쪽 흐림은 사라진다. 넘치지 않는 넓은 화면에서는 아무것도 안 한다.
  const [more, setMore] = useState({ left: false, right: false });
  useEffect(() => {
    const row = chipRow.current;
    if (!row) return;
    const update = () => {
      const left = row.scrollLeft > 1;
      const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
    };
    update();
    row.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(row);
    return () => {
      row.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);
  const fade = more.left && more.right
    ? "[mask-image:linear-gradient(to_right,transparent,#000_40px,#000_calc(100%-40px),transparent)]"
    : more.right
      ? "[mask-image:linear-gradient(to_right,#000_calc(100%-40px),transparent)]"
      : more.left
        ? "[mask-image:linear-gradient(to_left,#000_calc(100%-40px),transparent)]"
        : "";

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
    // 주소의 ?q·?c는 하이드레이션 다음 그림에서야 목록을 거른다. 그 전에 29개 목록 기준으로 내려가 있어서, 걸러져 쪽이 짧아지면
    // 질문이 화면 위로 지나가 있었다(375 '?q=환불#refund'에서 질문 위치 -333px, 439). 437이 이런 주소를 만들기 시작해 두 그림 뒤 한 번 더.
    const raf = requestAnimationFrame(() => requestAnimationFrame(openFromHash));
    window.addEventListener("hashchange", openFromHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", openFromHash);
    };
  }, []);

  return (
    <div>
      <label className="relative block noscript:hidden print:hidden">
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
          // 초점은 전역 링 하나를 칸 가장자리에 붙여(414, 체험 쓰기 게임 칸 413과 같은 짜임) — 전엔 옅은 ring-2 바깥에 2px 틈 링이 붙어 두 톤 4px 띠였다.
          className="w-full rounded-2xl bg-surface py-4 pl-12 pr-4 text-base focus:bg-background focus-visible:outline-offset-0 contrast-more:border contrast-more:border-border"
        />
      </label>

      {/* 분류 칩은 한 줄로 두고 넘치면 옆으로 민다. 줄바꿈을 허용하면 글꼴이 늦게 바뀔 때 1줄↔2줄이 되어
          아래 목록 전체가 40px 밀렸다(CLS 0.17). 위아래 py는 포커스 테두리가 잘리지 않게 둔 여유. */}
      {/* 도구 막대(toolbar): Tab 정류장은 지금 고른 칩 하나, 칩 사이는 ←→·Home·End(407). 칩 여덟이 Tab 정류장 여덟이라
          질문까지 Tab 열 번이었다 → 세 번. 고르기는 전처럼 Enter·Space(누름 단추 aria-pressed 그대로), 잠긴 칩은 건너뛴다. */}
      <div
        ref={chipRow}
        role="toolbar"
        aria-label="분류"
        onKeyDown={(e) => {
          const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
          if (!keys.includes(e.key) || !chipRow.current) return;
          const chips = [...chipRow.current.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
          const at = chips.indexOf(document.activeElement as HTMLButtonElement);
          if (at < 0) return;
          e.preventDefault();
          const next =
            e.key === "Home" ? 0 : e.key === "End" ? chips.length - 1 : (at + (e.key === "ArrowRight" ? 1 : -1) + chips.length) % chips.length;
          chips[next].focus();
        }}
        // scroll-px-10: 키보드로 옮겨 간 칩이 흐린 끝(40px)에 서지 않게. 고대비에서는 흐림 없이.
        className={`-mx-5 -mb-1.5 mt-2.5 flex scroll-px-10 gap-2 overflow-x-auto px-5 py-1.5 noscript:hidden [scrollbar-width:none] sm:-mx-1.5 sm:px-1.5 [&::-webkit-scrollbar]:hidden forced-colors:[mask-image:none] print:hidden ${fade}`}
      >
        {[ALL, ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c as FaqCategory | typeof ALL)}
            // Tab으로 온 칩도 흐린 끝에 서지 않게(브라우저의 초점 스크롤은 scroll-padding을 안 지킬 때가 있다).
            onFocus={(e) => keepChipInView(e.currentTarget)}
            aria-pressed={category === c}
            tabIndex={category === c ? 0 : -1}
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

      {/* 인쇄: 답 29개가 다 펼쳐지니 화면용 안쪽 여백(바탕 칸 px-5·위아래 py-4·pb-5)을 줄여 6장→적게(330). */}
      <ul data-faq className="mt-8 space-y-1 print:mt-4">
        {items.map((f) => (
          <li key={f.id} id={f.id} className="scroll-mt-6 print:break-inside-avoid">
            <details
              className="group rounded-2xl px-5 transition-colors hover:bg-surface/70 open:bg-surface print:px-0"
              open={items.length <= 2}
            >
              {/* 질문을 직접 열면 주소 끝에 #id를 붙인다(437) — 주소창을 그대로 복사하면 그 질문이 열린 채로 간다(답장 메일에 붙이기).
                  닫으면 뗀다. replaceState라 뒤로 가기 기록은 안 쌓이고 쪽도 안 뛴다. 검색 결과 둘 이하일 때 저절로 열린 것은 클릭이 아니라 건드리지 않는다. */}
              <summary
                onClick={(e) => {
                  const opening = !(e.currentTarget.parentElement as HTMLDetailsElement).open;
                  const url = new URL(window.location.href);
                  if (opening) url.hash = f.id;
                  else if (url.hash === `#${f.id}`) url.hash = "";
                  try {
                    window.history.replaceState(null, "", url);
                  } catch {}
                }}
                className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 print:pb-1.5 print:pt-3"
              >
                <span>
                  {category === ALL ? <span className="mr-2 text-xs font-bold text-primary">{f.category}</span> : null}
                  <span className="font-semibold">
                    <Mark text={f.q} marks={marks} />
                  </span>
                </span>
                <svg className="mt-1 shrink-0 text-text-3 transition-transform group-open:rotate-180 print:hidden" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div className="space-y-2 pb-5 pr-8 leading-relaxed text-text-2 print:space-y-1 print:pb-2 print:pr-0">
                {groupTierLines(f.a).map((x) =>
                  typeof x === "string" ? (
                    <p key={x}>
                      <Linkify text={x} />
                    </p>
                  ) : (
                    <TierTable key={x.lines[0]} rows={x.rows} parrotLabel={x.parrotLabel} />
                  ),
                )}
                {helpLinks[f.id] ? (
                  <Link
                    href={helpLinks[f.id].href}
                    className="!mt-4 inline-flex items-center gap-2.5 rounded-xl bg-background py-1.5 pl-1.5 pr-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft print:hidden"
                  >
                    {/* 가는 단계의 작은 폰 화면(도움말 이전·다음 카드와 같은 꼴) — 글을 안 늘리고 '화면이 있다'가 보인다(289). */}
                    <span aria-hidden className="relative h-10 w-[23px] shrink-0 overflow-hidden rounded-[5px] bg-[#0b0c0e] p-[2px]">
                      <span className="relative block h-full w-full overflow-hidden rounded-[3px]">
                        <Image src={helpLinks[f.id].image!} alt="" fill sizes="19px" className="object-cover dark:brightness-[.85]" style={{ objectPosition: `center ${helpLinks[f.id].focus}` }} />
                      </span>
                    </span>
                    {/* '화면으로 보기'는 한 덩이로 — 375에서 '보기'만 다음 줄로 떨어졌다(290). */}
                    {helpLinks[f.id].title} 화면으로{"\u00a0"}보기
                  </Link>
                ) : null}
              </div>
            </details>
          </li>
        ))}
      </ul>
      {/* 빈 결과엔 '검색 지우기'만 — '도움말 보기' 단추는 바로 위 소개 줄의 '도움말' 링크와 같은 길을 한 화면에 두 번 냈다(386). */}
      {items.length === 0 ? (
        <div className="rounded-3xl bg-surface px-6 py-12 text-center">
          <p className="font-semibold">찾는 질문이 없어요</p>
          <button
            onClick={() => {
              setQuery("");
              setCategory(ALL);
            }}
            className="mt-5 rounded-full bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-primary-soft hover:text-primary"
          >
            검색 지우기
          </button>
        </div>
      ) : null}
    </div>
  );
}
