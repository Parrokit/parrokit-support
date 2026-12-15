import Link from "next/link";
import { Children, isValidElement } from "react";
import LegalToc, { type TocItem } from "./LegalToc";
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
        {title}
      </h2>
      <div className="space-y-4 leading-relaxed text-muted-foreground sm:pl-12">{children}</div>
    </section>
  );
}

// 폰 폭(sm 아래)에서는 줄마다 카드로: 첫 칸은 굵은 제목, 나머지는 '머리글 | 값' 두 칸 줄(머리글은 data-label로 CSS가 그림).
// 옆으로 밀지 않아도 다 보인다. 표 구조가 display를 바꾸면 사라지는 브라우저가 있어 role을 적어 둔다. 데스크톱·인쇄는 표 그대로.
export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <ScrollRegion label="옆으로 밀어 보는 표" className="overflow-x-auto rounded-2xl bg-surface focus-visible:rounded-2xl">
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
                  className={`px-4 py-3 max-sm:px-0 ${
                    j === 0
                      ? "text-foreground font-semibold max-sm:block max-sm:pb-1.5 max-sm:pt-0 max-sm:text-[15px]"
                      : "max-sm:grid max-sm:grid-cols-[5.5rem_minmax(0,1fr)] max-sm:gap-3 max-sm:py-1 max-sm:before:text-xs max-sm:before:font-bold max-sm:before:leading-6 max-sm:before:text-text-3 max-sm:before:content-[attr(data-label)]"
                  }`}
                >
                  {cell}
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
    isValidElement<ArticleProps>(c) && c.type === Article ? [{ id: `a${c.props.num}`, label: c.props.title }] : [],
  );

  return (
    <div className="page-container py-12 sm:py-16">
      <div className="mx-auto max-w-6xl">
        {/* 폰 폭에선 '← 홈'과 판 칩을 늘 두 줄로. 한 줄에 5px 모자라서, 글꼴이 늦게 바뀔 때 1줄↔2줄이 되며 아래가 밀렸다. */}
        <nav aria-label="문서 버전" className="flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between print:hidden">
          <Link href="/" className="text-sm font-semibold text-text-2 hover:text-foreground">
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

        <header className="mt-10 max-w-3xl print:mt-0">
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">{title}</h1>
          <p className="mt-4 text-base leading-relaxed text-text-2 sm:text-lg">{intro}</p>
          <p className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-foreground px-3 py-1 text-background">시행 {effective}</span>
            {announced ? <span className="rounded-full bg-surface px-3 py-1 text-text-2">공고 {announced}</span> : null}
          </p>
          {notice ? <div className="mt-6">{notice}</div> : null}
        </header>

        {toc.length ? (
          <details className="mt-8 rounded-2xl bg-surface px-5 lg:hidden print:hidden">
            <summary className="cursor-pointer py-3.5 text-sm font-semibold">목차</summary>
            <ol className="space-y-1 pb-4 text-sm text-text-2">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="block py-1 hover:text-foreground">
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        ) : null}

        <div className="mt-12 grid gap-12 lg:grid-cols-[220px_1fr] print:mt-8 print:block">
          <aside className="hidden lg:block print:hidden">
            <LegalToc items={toc} />
          </aside>
          <article className="min-w-0 max-w-3xl print:max-w-none">{children}</article>
        </div>
      </div>
    </div>
  );
}
