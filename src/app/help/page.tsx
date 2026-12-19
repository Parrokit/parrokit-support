import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { coverOf, orderedDocs, type HelpDoc } from "./docs";
import { joinDot } from "@/components/joinDots";

export const metadata: Metadata = {
  title: "도움말",
  description: "단어·문장·클립 만들기, 쇼츠, 복습, 구독, 패롯, 백업, 회원탈퇴를 앱 화면 그대로 따라 하는 패로킷 단계별 안내입니다.",
  alternates: { canonical: "/help" },
};


function DocCard({ d, big = false, eager = false }: { d: HelpDoc; big?: boolean; eager?: boolean }) {
  const c = coverOf(d);
  return (
    <Link
      href={`/help/${d.slug}`}
      // 가로 폰(높이 500 아래·sm 이상)은 큰 카드를 그림 왼쪽·글 오른쪽으로 — 세로로 두면 그림(240px)이 첫 화면을 다 먹어 카드 제목이
      // 화면 밖이었다(466). 그림 칸은 글 높이만큼 늘어나고(안의 폰은 absolute라 그대로).
      className={`group flex h-full flex-col ${big ? "short:sm:flex-row" : ""} overflow-hidden rounded-3xl bg-surface transition-shadow forced-colors:border hover:shadow-[0_18px_40px_-24px_rgba(0,100,255,0.45)]`}
    >
      <div className={`relative overflow-hidden bg-gradient-to-b from-primary-soft to-surface ${big ? "h-60 short:sm:h-auto short:sm:w-2/5 short:sm:shrink-0" : "h-44"}`}>
        <div className={`absolute top-6 -bottom-4 ${big ? "inset-x-[22%] lg:inset-x-[32%] short:sm:inset-x-[18%]" : "inset-x-[22%]"} overflow-hidden rounded-t-[1.6rem] border-[5px] border-b-0 border-[#0b0c0e] bg-white dark:bg-[#d9d9d9] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:-translate-y-1.5`}>
          <Image
            src={c.image}
            alt=""
            fill
            // 폰 화면 실제 폭: 카드의 56%. lg부터 큰 카드만 36%(작은 카드가 네 칸으로 좁아져서). 그 전엔 큰 카드도 56%로 둬야 큰 카드 그림이 작은 카드보다 작아지지 않는다. 200px로 두면 2배 화면에서 640px를 받아 왔다(장당 43KB → 데스크톱 큰 23KB·작은 14KB, 폰 23KB).
            sizes={big ? "(min-width: 1024px) 184px, (min-width: 640px) calc(28vw - 32px), calc(56vw - 24px)" : "(min-width: 1024px) 128px, (min-width: 640px) calc(28vw - 32px), calc(56vw - 24px)"}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "auto"}
            // 밝은 앱 캡처는 다크 화면에서 가장 밝은 면이라 조금 어둡게(인쇄는 그대로, 284). 다른 캡처 자리도 같은 값.
            className="object-cover dark:brightness-[.85]"
            style={{ objectPosition: `center ${c.focus}` }}
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-primary">{d.group}</p>
        {/* 화면 읽기의 '제목으로 이동'으로 문서를 훑을 수 있게 제목으로(모양은 그대로). */}
        <h2 className="mt-1 font-bold">{d.title}</h2>
        <p className="mt-1 text-sm text-text-2">{joinDot(d.summary)}</p>
        <p className="mt-auto flex items-center justify-between pt-4 text-xs font-semibold text-text-3">
          <span>{d.steps.length}단계</span>
          <span aria-hidden className="text-primary transition-transform group-hover:translate-x-1">
            →
          </span>
        </p>
      </div>
    </Link>
  );
}

export default function HelpIndex() {
  // '시작하기'는 크게 위에, 나머지는 묶음 순서대로 네 칸씩.
  const ordered = orderedDocs();
  const featured = ordered.filter((d) => d.group === "시작하기");
  const rest = ordered.filter((d) => d.group !== "시작하기");
  return (
    <div className="page-container py-14 sm:py-20 short:py-6">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold text-primary">도움말</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">화면을 따라 해 보세요</h1>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-xs text-text-2">
          <span aria-hidden className="h-3.5 w-5 rounded-[5px] border-2 border-highlight" />
          누를 곳
        </p>

        <ul className="mt-12 short:mt-6 grid gap-4 sm:grid-cols-2">
          {featured.map((d) => (
            <li key={d.slug}>
              <DocCard d={d} big eager />
            </li>
          ))}
        </ul>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rest.map((d) => (
            <li key={d.slug}>
              <DocCard d={d} />
            </li>
          ))}
        </ul>

        <p className="mt-16 text-sm text-text-2">
          찾는 안내가 없으면{" "}
          <Link href="/support" className="font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary">
            자주 묻는 질문
          </Link>
        </p>
      </div>
    </div>
  );
}
