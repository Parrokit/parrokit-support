import Link from "next/link";
import { Children, isValidElement } from "react";
import { joinDot, joinDots } from "./joinDots";
import LegalToc, { type TocItem } from "./LegalToc";
import TocLabel from "./TocLabel";
import ScrollRegion from "./ScrollRegion";

export type LegalVersion = { href: string; label: string; current?: boolean };

type ArticleProps = { num: string; title: string; children: React.ReactNode };


export function Article({ num, title, children }: ArticleProps) {
  return (
    <section id={`a${num}`} className="scroll-mt-6 pb-14 last:pb-0 print:pb-8">
      <h2 className="mb-5 flex items-center gap-3 text-xl font-bold text-foreground sm:text-2xl print:break-after-avoid">
        {/* 번호 배지는 꾸밈 — 제목에 '제1조'가 이미 있어 화면 읽기가 '영일 제1조'로 두 번 읽지 않게. */}
        <span aria-hidden className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-primary-soft text-sm font-bold tabular-nums text-primary">
          {num}
        </span>
        {joinDot(title)}
      </h2>
      <div className="space-y-4 leading-relaxed text-muted-foreground sm:pl-12">{joinDots(children)}</div>
    </section>
  );
}

// 폰 폭(sm 아래)에서는 줄마다 카드로: 첫 칸은 굵은 제목, 나머지는 '머리글 | 값' 두 칸 줄(머리글은 data-label로 CSS가 그림).
// 옆으로 밀지 않아도 다 보인다. 표 구조가 display를 바꾸면 사라지는 브라우저가 있어 role을 적어 둔다. 데스크톱·인쇄는 표 그대로.
// 인쇄: 옆으로 미는 상자(overflow)는 크롬이 장 사이에서 쪼개지 않아 표가 통째로 다음 장으로 가고 조 제목만 남았다 — 인쇄 땐 overflow를 풀어 줄 단위로 넘어가게(331).
export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <ScrollRegion label="옆으로 밀어 보는 표" className="overflow-x-auto rounded-2xl bg-surface forced-colors:border focus-visible:rounded-2xl print:overflow-visible">
      <table role="table" className="w-full text-sm text-left">
        <thead className="text-foreground max-sm:hidden">
          <tr role="row">
            {head.map((h) => (
              <th key={h} role="columnheader" scope="col" className="whitespace-nowrap px-4 pb-2 pt-4 text-xs font-bold text-text-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} role="row" className="border-t border-border/60 align-top max-sm:block max-sm:px-4 max-sm:py-3.5 max-sm:first:border-t-0">
              {row.map((cell, j) => (
                <td
                  key={j}
                  role="cell"
                  data-label={head[j]}
                  // 짧은 값('미국 등', 'RevenueCat, Inc.')은 표에서 안 쪼갠다 — 1024 폭(옆 목차 열)에서 '국가' 칸이 좁아
                  // '미국 / 등', 'RevenueCat, / Inc.'로 갈라졌다(318). 첫 칸(이름)은 16자, 나머지는 8자까지.
                  className={`px-4 py-3 max-sm:px-0 ${typeof cell === "string" && cell.length <= (j === 0 ? 16 : 8) ? "sm:whitespace-nowrap" : ""} ${
                    j === 0
                      ? "text-foreground font-semibold max-sm:block max-sm:pb-1.5 max-sm:pt-0 max-sm:text-[0.9375rem]"
                      : "max-sm:grid max-sm:grid-cols-[5.5rem_minmax(0,1fr)] max-sm:gap-3 max-sm:py-1 max-sm:before:text-xs max-sm:before:font-bold max-sm:before:leading-6 max-sm:before:text-text-3 max-sm:before:content-[attr(data-label)]"
                  }`}
                >
                  {/* 폰 폭에선 칸이 격자(이름표+값)라, 값이 글·<br>·<span> 여러 조각이면 조각마다 격자 칸을 따로 차지해
                      뒤 조각이 좁은 이름표 칸으로 떨어졌다. 한 덩어리로 묶어 값 칸에 둔다. */}
                  <div>{joinDots(cell)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}

export function LegalPage({
  title,
  intro,
  effective,
  announced,
  versions,
  notice,
  children,
}: {
  title: string;
  intro: string;
  effective: string;
  announced?: string;
  versions: LegalVersion[];
  notice?: React.ReactNode;
  children: React.ReactNode;
}) {
  const toc: TocItem[] = Children.toArray(children).flatMap((c) =>
    isValidElement<ArticleProps>(c) && c.type === Article ? [{ id: `a${c.props.num}`, label: joinDot(c.props.title) }] : [],
  );

  return (
    <div data-legal className="page-container py-12 sm:py-16 short:py-6">
      <div className="mx-auto max-w-6xl">
        {/* 폰 폭에선 '← 홈'과 판 칩을 늘 두 줄로. 한 줄에 5px 모자라서, 글꼴이 늦게 바뀔 때 1줄↔2줄이 되며 아래가 밀렸다. */}
        <nav aria-label="문서 버전" className="flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between print:hidden">
          <Link href="/" className="-my-1.5 inline-block py-1.5 text-sm font-semibold text-text-2 hover:text-foreground">
            ← 홈
          </Link>
          <ul className="flex flex-wrap gap-2 text-sm">
            {versions.map((v) => (
              <li key={v.href}>
                <Link
                  href={v.href}
                  aria-current={v.current ? "page" : undefined}
                  className={`inline-block rounded-full px-3 py-1.5 font-semibold transition-colors ${
                    v.current ? "bg-primary-soft text-primary" : "bg-surface text-text-2 hover:text-foreground"
                  }`}
                >
                  {v.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <header data-legal-head className="mt-10 max-w-3xl print:mt-0">
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">{title}</h1>
          <p className="mt-4 text-base leading-relaxed text-text-2 sm:text-lg">{joinDot(intro)}</p>
          <p className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
            {/* 인쇄 기본값(배경 그래픽 끔)에선 검은 바탕이 빠지고 흰 글자만 남아 흐렸다 — 바탕색을 그대로 찍는다. */}
            <span data-print-color className="rounded-full bg-foreground px-3 py-1 text-background">
              시행 {effective}
            </span>
            {announced ? <span className="rounded-full bg-surface px-3 py-1 text-text-2">공고 {announced}</span> : null}
          </p>
          {notice ? <div className="mt-6">{notice}</div> : null}
        </header>

        {toc.length ? (
          <details className="mt-8 rounded-2xl bg-surface px-5 forced-colors:border lg:hidden print:hidden">
            <summary className="cursor-pointer py-3.5 text-sm font-semibold">목차</summary>
            <ol className="space-y-1 pb-4 text-sm text-text-2">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="block py-1 hover:text-foreground">
                    <TocLabel label={t.label} />
                  </a>
                </li>
              ))}
            </ol>
          </details>
        ) : null}

        {/* 옆 목차 칸 228px — 220px이면 글 칸이 143px라 '(개인정보처리방침의 변경)'(150px)이 '변경)'만 둘째 줄로 떨어졌다. 띄어쓰기가 하나뿐이라
            balance로는 못 고르고, 8px 넓혀 한 줄로(468, 1280 외톨이 마지막 1곳). */}
        <div className="mt-12 grid gap-12 lg:grid-cols-[228px_1fr] print:mt-8 print:block">
          <aside className="hidden lg:block print:hidden">
            <LegalToc items={toc} />
          </aside>
          <article className="min-w-0 max-w-3xl print:max-w-none">{children}</article>
        </div>
      </div>
    </div>
  );
}
