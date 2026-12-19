import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HELP_DOCS, coverOf, findDoc, orderedDocs, type HelpDoc } from "../docs";
import StepToc from "./StepToc";
import ZoomShot from "./ZoomShot";
import JsonLd from "@/components/JsonLd";
import Linkify from "@/components/Linkify";
import TierTable, { groupTierLines } from "@/components/TierTable";
import { joinDot } from "@/components/joinDots";
import { SITE_URL } from "@/components/site";

export const dynamicParams = false;

// 이전·다음 카드 옆 작은 폰 화면(목록 카드와 같은 대표 캡처).
function Thumb({ doc }: { doc: HelpDoc }) {
  const c = coverOf(doc);
  return (
    <span className="relative h-16 w-11 shrink-0 overflow-hidden rounded-lg bg-[#0b0c0e] p-[3px]">
      <span className="relative block h-full w-full overflow-hidden rounded-[6px]">
        <Image src={c.image} alt="" fill sizes="38px" className="object-cover dark:brightness-[.85]" style={{ objectPosition: `center ${c.focus}` }} />
      </span>
    </span>
  );
}

export function generateStaticParams() {
  return HELP_DOCS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = findDoc(slug);
  if (!doc) return {};
  return { title: `${doc.title} · 도움말`, description: doc.summary, alternates: { canonical: `/help/${doc.slug}` } };
}

export default async function HelpDocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = findDoc(slug);
  if (!doc) notFound();

  const list = orderedDocs();
  const at = list.findIndex((d) => d.slug === doc.slug);
  const prev = at > 0 ? list[at - 1] : null;
  const next = at < list.length - 1 ? list[at + 1] : null;
  const last = doc.steps.length - 1;

  // 검색 결과의 이동 경로: 패로킷 › 도움말 › 이 문서.
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "패로킷", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "도움말", item: `${SITE_URL}/help` },
      { "@type": "ListItem", position: 3, name: doc.title, item: `${SITE_URL}/help/${doc.slug}` },
    ],
  };

  return (
    <div className="page-container py-12 sm:py-16 short:py-6 print:py-0">
      <JsonLd data={crumbs} />
      <div className="mx-auto max-w-6xl">
        <Link href="/help" className="-my-1.5 inline-block py-1.5 text-sm font-semibold text-text-2 hover:text-foreground print:hidden">
          ← 도움말
        </Link>
        <p className="mt-6 text-sm font-bold text-primary print:mt-0">{doc.group}</p>
        <h1 className="mt-1 text-4xl font-bold tracking-tight">{joinDot(doc.title)}</h1>
        <p className="mt-3 max-w-2xl text-lg text-text-2">{joinDot(doc.summary)}</p>

        {/* 폰·태블릿용 단계 목록(데스크톱은 오른쪽 StepToc). 약관의 '목차'와 같은 접는 칸.
            번호는 단계 동그라미와 같은 꽉 찬 파랑·흰 글 — 옅은 파랑 위 파랑 글은 다크에서 4.39:1이었다(320). */}
        <details className="mt-8 rounded-2xl bg-surface px-5 forced-colors:border lg:hidden print:hidden">
          <summary className="cursor-pointer py-3.5 text-sm font-semibold">목차</summary>
          <ol className="space-y-1 pb-4 text-sm text-text-2">
            {doc.steps.map((s, i) => (
              <li key={s.image + i}>
                <a href={`#step-${i + 1}`} className="flex items-center gap-3 py-1 hover:text-foreground">
                  <span aria-hidden className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-fill text-[0.6875rem] font-bold text-white forced-colors:border">
                    {i + 1}
                  </span>
                  {joinDot(s.title)}
                </a>
              </li>
            ))}
          </ol>
        </details>

        {/* 인쇄: 단계마다 글 옆에 작은 폰 그림을 두고, 단계가 두 장에 걸쳐 잘리지 않게 한다. 그림 170px·단계 사이 8이면
            한 단계가 387px라 A4 본문(986px)에 둘만 들고 팁 상자가 마지막 장에 혼자 남았다 — 136px·4로 한 장에 셋(329).
            글 옆 그림은 sm(640)부터 — 640~767(큰 폰 가로·접는 폰)에서 그림이 글 아래 왼쪽에 홀로 서고 오른쪽이 비었다(327). */}
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_220px] print:mt-8 print:block">
          <ol>
            {doc.steps.map((s, i) => (
              <li key={s.image + i} id={`step-${i + 1}`} className="grid scroll-mt-6 grid-cols-[2.5rem_minmax(0,1fr)] gap-4 sm:gap-6 print:break-inside-avoid">
                <div className="relative flex justify-center">
                  <span data-print-color="" className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-primary-fill text-sm font-bold text-white forced-colors:border">
                    {i + 1}
                  </span>
                  {i < last ? (
                    <span aria-hidden className="absolute top-12 bottom-2 left-1/2 w-0.5 -translate-x-1/2 rounded-full bg-primary-soft" />
                  ) : null}
                </div>
                <div className={`grid grid-cols-1 gap-6 sm:grid-cols-[1fr_220px] sm:items-start md:grid-cols-[1fr_240px] xl:grid-cols-[1fr_auto] print:grid-cols-[1fr_136px] print:items-start ${i < last ? "pb-16 print:pb-4" : ""}`}>
                  <div className="pt-1">
                    <h2 className="text-2xl font-bold">{joinDot(s.title)}</h2>
                    <p className="mt-3 text-lg leading-relaxed text-text-2">
                      <Linkify text={s.body} />
                    </p>
                  </div>
                  <ZoomShot src={s.image} alt={`${i + 1}단계: ${s.title}`} eager={i === 0} />
                </div>
              </li>
            ))}
          </ol>
          <aside className="hidden lg:block print:hidden">
            <StepToc titles={doc.steps.map((s) => joinDot(s.title))} />
          </aside>
        </div>

        {doc.tips?.length ? (
          // 폰에선 안쪽 여백 24px — 32px이면 320에서 구독 표(팁 안)가 칸(198px)보다 8px 넓어 옆으로 밀렸다(360). 인쇄(A4)는 sm 이상이라 그대로.
          <section className="mt-16 rounded-3xl bg-surface p-6 forced-colors:border sm:p-8 lg:mr-[268px] print:mr-0 print:mt-8 print:break-inside-avoid">
            <h2 className="text-lg font-bold">알아 두면 좋아요</h2>
            <ul className="mt-4 space-y-3 text-text-2">
              {groupTierLines(doc.tips).map((t) =>
                typeof t === "string" ? (
                  <li key={t} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-fill" />
                    <span>
                      <Linkify text={t} />
                    </span>
                  </li>
                ) : (
                  <li key={t.lines[0]} className="pl-[18px]">
                    <TierTable rows={t.rows} parrotLabel={t.parrotLabel} />
                  </li>
                ),
              )}
            </ul>
          </section>
        ) : null}

        <nav aria-label="다른 안내" className="mt-14 grid gap-3 sm:grid-cols-2 lg:mr-[268px] print:hidden">
          {prev ? (
            <Link href={`/help/${prev.slug}`} className="group flex items-center gap-4 rounded-2xl bg-surface p-4 transition-colors hover:bg-primary-soft forced-colors:border">
              <Thumb doc={prev} />
              <span className="min-w-0">
                <span className="text-xs font-semibold text-text-3">이전</span>
                <span className="mt-1 block font-bold group-hover:text-primary">← {prev.title}</span>
              </span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next ? (
            <Link
              href={`/help/${next.slug}`}
              className="group flex items-center justify-end gap-4 rounded-2xl bg-surface p-4 text-right transition-colors hover:bg-primary-soft forced-colors:border"
            >
              <span className="min-w-0">
                <span className="text-xs font-semibold text-text-3">다음</span>
                <span className="mt-1 block font-bold group-hover:text-primary">{next.title} →</span>
              </span>
              <Thumb doc={next} />
            </Link>
          ) : null}
        </nav>
      </div>
    </div>
  );
}
