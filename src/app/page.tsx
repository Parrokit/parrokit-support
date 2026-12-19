import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import PhoneSimulator from "@/components/PhoneSimulator";
import StoreButtons from "@/components/StoreButtons";
import DownloadQR from "@/components/DownloadQR";
import TierScroller from "@/components/TierScroller";
import Reveal from "@/components/Reveal";
import { COMMUNITY_TABS, TabIcon } from "@/components/communityTabs";
import JsonLd from "@/components/JsonLd";
import { joinDot } from "@/components/joinDots";
import { APP_STORE_URL, PLAY_STORE_URL, SITE_URL } from "@/components/site";

// 검색 결과용: 사이트 이름(WebSite)과 앱 정보(MobileApplication). 앱은 무료, 구독은 앱 안에서.
const LD = [
  { "@context": "https://schema.org", "@type": "WebSite", name: "패로킷", alternateName: "Parrokit", url: `${SITE_URL}/`, inLanguage: "ko" },
  {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name: "패로킷",
    alternateName: "Parrokit",
    description: "영상에 AI 자막을 붙이고, 문장은 따라 말하며, 단어는 게임과 복습으로 익히는 외국어 학습 앱.",
    applicationCategory: "EducationalApplication",
    operatingSystem: "iOS, Android",
    inLanguage: "ko",
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/icon.png`,
    sameAs: [APP_STORE_URL, PLAY_STORE_URL],
    offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
  },
];

const steps = [
  { n: "01", title: "영상 올리기", body: "내가 가진 영상 클립을 고르면 끝이에요.", icon: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9.5 4.5 2.5-4.5 2.5z" /></> },
  { n: "02", title: "AI 자막", body: "소리를 듣고 원문·번역·발음 자막을 붙여요.", icon: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M7 11h4M13 11h4M7 15h7" /></> },
  { n: "03", title: "따라 말하기", body: "한 문장씩 듣고 말하면 얼마나 비슷한지 점수로 보여 줘요.", icon: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></> },
  { n: "04", title: "단어 게임", body: "모은 단어를 7가지 게임으로 익혀요.", icon: <><path d="M7 8h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.3 2l-1-1.2h-5.4l-1 1.2A3 3 0 0 1 3 13v-1a4 4 0 0 1 4-4Z" /><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01" /></> },
  { n: "05", title: "복습", body: "잊을 때쯤 다시 꺼내 보여 줘요.", icon: <><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5" /><path d="M20 4v4.5h-4.5" /><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5" /><path d="M4 20v-4.5h4.5" /></> },
];

const features = [
  {
    id: "subtitles",
    eyebrow: "AI 자동 자막",
    title: "처음 보는 언어도\n읽을 수 있게",
    points: ["영상 소리를 듣고 자막을 만들어요", "번역과 함께 읽는 법(발음)도 적어 줘요", "쇼츠처럼 넘기며 문장마다 반복해요"],
    screen: "/screens/shorts.webp",
    tone: "dark",
  },
  {
    id: "shadowing",
    eyebrow: "따라 말하기",
    title: "듣고, 따라 말하고,\n점수로 확인",
    points: ["앵무새가 문장을 읽어 줘요", "마이크로 따라 말하면 비슷한 정도를 점수로", "듣고 말할수록 문장 단계가 올라가요"],
    screen: "/screens/home.webp",
    tone: "sky",
  },
  {
    id: "sentences",
    eyebrow: "문장 모으기",
    title: "영상 속 문장이\n나만의 교재로",
    points: ["뜻·발음·원문을 자동으로 채워요", "오늘 다시 볼 문장을 복습 카드로 띄워요", "다른 사람이 공유한 문장도 둘러봐요"],
    screen: "/screens/sentences.webp",
    tone: "indigo",
  },
  {
    id: "words",
    eyebrow: "내 단어 · 단어 게임",
    title: "외우는 대신\n게임으로",
    points: [
      "예문 빈칸 채우기 · 뜻 고르기 · 듣고 고르기",
      "OX 퀴즈 · 카드 짝 맞추기 · 뜻 그대로 쓰기 · 스펠링 쓰기",
      "단어 시험지(PDF)로 뽑아 볼 수도 있어요",
    ],
    screen: "/screens/games.webp",
    tone: "mint",
  },
] as const;

// 기능 칸 오른쪽 그림판 색. 폰은 아래가 판 밖으로 잘리게 둔다.
const TONES = {
  dark: { panel: "bg-gradient-to-br from-[#0b1b33] to-[#173f73]", glow: "bg-[#4fbbf5]/25" },
  sky: { panel: "bg-gradient-to-br from-[#e6f3ff] to-[#cfe8ff] dark:from-[#0f2a47] dark:to-[#0b1b33]", glow: "bg-white/60 dark:bg-[#4fbbf5]/15" },
  indigo: { panel: "bg-gradient-to-br from-[#eef0ff] to-[#dfe4ff] dark:from-[#1a1f45] dark:to-[#11142e]", glow: "bg-white/60 dark:bg-[#7c8cff]/15" },
  mint: { panel: "bg-gradient-to-br from-[#e7f9f1] to-[#cff1e3] dark:from-[#0f3328] dark:to-[#0a221b]", glow: "bg-white/60 dark:bg-[#34d399]/15" },
} as const;

export const metadata: Metadata = { alternates: { canonical: "/" } };

// 숫자는 앱 코드 기준(.claude/app-facts.md 구독 단계 표). 가격은 스토어마다 달라 적지 않는다.
type Tier = { name: string; level: number; parrot: number; backup?: string; fill: number; example: number; pick?: boolean };

const tiers: Tier[] = [
  { name: "무료", level: 0, parrot: 0, fill: 3, example: 10 },
  { name: "라이트", level: 1, parrot: 100, backup: "10GB", fill: 15, example: 30 },
  { name: "플러스", level: 2, parrot: 250, backup: "20GB", fill: 30, example: 80 },
  { name: "프로", level: 3, parrot: 400, backup: "30GB", fill: 60, example: 200, pick: true },
  { name: "맥스", level: 4, parrot: 700, backup: "80GB", fill: 120, example: 500 },
];

function Check({ on }: { on: boolean }) {
  return on ? (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden className="shrink-0">
      <circle cx="10" cy="10" r="10" fill="currentColor" opacity="0.15" />
      <path d="m6 10.2 2.6 2.6L14 7.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden className="shrink-0 opacity-50">
      <path d="M6 10h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function TierCard({ t }: { t: Tier }) {
  const paid = t.level > 0;
  const rows = [
    { on: paid, label: "광고", value: paid ? "없음" : "있음" },
    { on: !!t.backup, label: "서버 백업", value: t.backup ?? "없음" },
    { on: true, label: "뜻·발음·원문", value: `${t.fill}번`, daily: true },
    { on: true, label: "예문", value: `${t.example}번`, daily: true },
  ];
  return (
    <div
      data-pick={t.pick ? "" : undefined}
      className={`relative flex flex-col rounded-3xl p-6 print:break-inside-avoid print:shadow-none forced-colors:border ${
        t.pick
          ? // 위쪽 #0060f0에서 흰 글 80%는 3.96:1이라 글은 모두 90%(4.61:1), '추천'은 흰 바탕 파란 글로(320).
            "bg-gradient-to-b from-[#0060f0] to-[#0042b8] text-white shadow-[0_24px_60px_-20px_rgba(0,100,255,0.6)] lg:-my-4 lg:py-10 forced-colors:border-[3px]"
          : paid
            ? "bg-background shadow-[0_1px_2px_rgba(17,20,24,0.04),0_10px_30px_-16px_rgba(17,20,24,0.18)]"
            : // 카드 다섯 장이 2열(640~1023)이면 한 장이 혼자 남는다. 무료를 한 줄 다 쓰게 하고 표는 오른쪽에 둔다(315).
              "bg-background/50 sm:max-lg:col-span-2 sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-x-8"
      }`}
    >
      <div>
        <div className="flex items-center justify-between">
          <p className="font-bold">{t.name}</p>
          {t.pick ? (
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#0050d6] forced-colors:border">추천</span>
          ) : (
            <span className="flex gap-1" aria-hidden>
              {[1, 2, 3, 4].map((i) => (
                <span key={i} className={`h-1.5 w-1.5 rounded-full ${i <= t.level ? "bg-primary-fill" : "bg-border"}`} />
              ))}
            </span>
          )}
        </div>

        <p className="mt-6 flex items-baseline gap-1.5">
          <span className="text-4xl font-bold tabular-nums tracking-tight">{t.parrot.toLocaleString("ko-KR")}</span>
          <span className={`text-sm ${t.pick ? "text-white/90" : "text-text-2"}`}>패롯</span>
        </p>
        <p className={`text-xs ${t.pick ? "text-white/90" : "text-text-3"}`}>구독 패롯</p>
      </div>

      <ul
        className={`mt-6 space-y-2.5 border-t pt-6 text-sm ${t.pick ? "border-white/20" : "border-border"} ${
          paid ? "" : "sm:max-lg:mt-0 sm:max-lg:border-t-0 sm:max-lg:border-l sm:max-lg:pt-0 sm:max-lg:pl-8"
        }`}
      >
        {rows.map((r, i) => (
          <Fragment key={r.label}>
            {r.daily && !rows[i - 1]?.daily && (
              <li aria-hidden className={`pt-1.5 text-xs font-semibold ${t.pick ? "text-white/90" : "text-text-3"}`}>
                하루
              </li>
            )}
            <li
              className={`flex items-center gap-2 ${r.on ? (t.pick ? "" : "[&>svg]:text-primary") : t.pick ? "text-white/60" : "text-text-3"}`}
            >
              <Check on={r.on} />
              <span className={`whitespace-nowrap ${r.on ? (t.pick ? "text-white/90" : "text-text-2") : ""}`}>{r.label}</span>
              <span className="ml-auto font-semibold tabular-nums whitespace-nowrap">
                {r.daily && <span className="sr-only">하루 </span>}
                {r.value}
              </span>
            </li>
          </Fragment>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <JsonLd data={LD} />
      {/* 첫 화면 */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_80%_-10%,var(--primary-soft),transparent)]" />
        {/* 가로 폰(높이 500 아래)은 제목·설명 글자와 칸 사이를 줄여 스토어 단추까지 첫 화면에 든다(457). */}
        {/* lg부터 위아래 여백을 줄이고 폰을 창 높이에 맞춰, 1024×768 같은 가로 태블릿·노트북에서도 첫 칸(QR·화면 고르기 단추)이 한 화면에 든다(321). */}
        <div className="page-container grid items-center gap-14 py-14 md:py-20 lg:py-12 short:py-8 lg:grid-cols-[1.1fr_1fr] print:gap-6 print:py-6">
          <div className="space-y-7 short:space-y-4 print:space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-1.5 text-sm font-semibold text-primary">
              영어 · 일본어 · 중국어
            </p>
            <h1 className="text-[2.5rem] leading-[1.2] sm:text-6xl sm:leading-[1.15] short:text-4xl short:leading-[1.15] font-bold tracking-tight">
              좋아하는 영상이
              <br />
              <span className="text-primary">외국어 교재</span>가 돼요
            </h1>
            <p className="max-w-lg text-lg text-text-2 short:text-base">
              영상에 AI 자막을 붙이고, 문장은 따라 말하며, 단어는 게임과 복습으로 익히는 외국어 학습 앱
              <strong className="text-foreground"> 패로킷</strong>.
            </p>
            <StoreButtons />
            <div className="hidden lg:block">
              <DownloadQR />
            </div>
          </div>
          {/* 폰 뒤 앱 색 빛 두 개(앵무새 파랑·남색). isolate로 이 칸 안에서만 뒤로 깐다. */}
          <div className="relative isolate">
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-[42%] -z-10 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4fbbf5]/30 blur-3xl dark:bg-[#4fbbf5]/15 print:hidden"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute left-[64%] top-[26%] -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1b5999]/20 blur-3xl dark:bg-[#1b5999]/35 print:hidden"
            />
            <PhoneSimulator />
          </div>
        </div>
      </section>

      {/* 흐름 */}
      <section className="border-y border-border bg-surface">
        <div className="page-container py-16">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">영상 하나로 시작하는 다섯 걸음</h2>
          {/* 모바일은 세로 줄, 데스크톱은 가로 줄로 아이콘을 잇는다. */}
          <ol className="mt-10 grid gap-8 lg:grid-cols-5 lg:gap-4">
            {steps.map((s, i) => (
              <li key={s.n} className="relative flex gap-4 lg:flex-col lg:items-center lg:text-center">
                {i < steps.length - 1 ? (
                  <span
                    aria-hidden
                    className="absolute left-6 top-14 -bottom-6 w-0.5 -translate-x-1/2 rounded-full bg-primary/20 lg:left-[calc(50%+2rem)] lg:top-6 lg:bottom-auto lg:h-0.5 lg:w-[calc(100%-3rem)] lg:translate-x-0"
                  />
                ) : null}
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-background text-primary shadow-[0_1px_2px_rgba(17,20,24,0.04),0_10px_30px_-16px_rgba(17,20,24,0.25)]">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {s.icon}
                  </svg>
                </span>
                <div className="lg:mt-4">
                  <p className="text-xs font-bold tabular-nums text-primary">{s.n}</p>
                  <p className="mt-0.5 font-bold">{s.title}</p>
                  <p className="mt-1 text-sm text-text-2 lg:px-2">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 기능 */}
      <section id="features">
        <div className="page-container space-y-24 py-20 md:space-y-32 md:py-28 print:space-y-10 print:py-10">
          {features.map((f, i) => {
            const tone = TONES[f.tone];
            return (
              <div key={f.id} className="grid items-center gap-10 md:grid-cols-2 md:gap-16 print:break-inside-avoid print:grid-cols-2 print:gap-8">
                <div className={`space-y-6 ${i % 2 ? "md:order-2" : ""}`}>
                  <p className="text-sm font-bold text-primary">{f.eyebrow}</p>
                  <h2 className="whitespace-pre-line text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{f.title}</h2>
                  <ul className="space-y-3.5">
                    {f.points.map((p) => (
                      <li key={p} className="flex gap-3 text-text-2">
                        <span aria-hidden className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12.5 10 17 19 7" />
                          </svg>
                        </span>
                        <span>{joinDot(p)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Reveal>
                <div className={`relative h-[420px] overflow-hidden rounded-[2.5rem] sm:h-[480px] print:h-[400px] ${tone.panel}`}>
                  <div aria-hidden className={`absolute -left-16 -top-16 h-64 w-64 rounded-full blur-3xl print:hidden ${tone.glow}`} />
                  <div aria-hidden className={`absolute -bottom-20 -right-10 h-72 w-72 rounded-full blur-3xl print:hidden ${tone.glow}`} />
                  <div className="absolute left-1/2 top-12 w-[230px] -translate-x-1/2 rounded-[2.6rem] bg-[#0b0c0e] p-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] sm:w-[250px] print:shadow-none">
                    <div className="relative overflow-hidden rounded-[2.1rem]" style={{ aspectRatio: "660 / 1434" }}>
                      <Image src={f.screen} alt={`${f.eyebrow} 화면`} fill sizes="250px" className="object-cover dark:brightness-[.85]" />
                    </div>
                  </div>
                </div>
                </Reveal>
              </div>
            );
          })}

          {/* 커뮤니티·체험 */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link href="/community" className="group rounded-[2rem] bg-surface p-8 transition-colors hover:bg-primary-soft print:break-inside-avoid">
              <div className="mb-6 flex flex-wrap gap-2" aria-hidden>
                {COMMUNITY_TABS.map((t) => (
                  <TabIcon key={t.name} tab={t} className="h-11 w-11" size={20} />
                ))}
              </div>
              <p className="text-sm font-bold text-primary">커뮤니티</p>
              <h2 className="mt-3 text-2xl font-bold">같이 공부해요</h2>
              <p className="mt-3 text-text-2">문장을 나누고, 질문하고, 투표해요. 연습할수록 캐릭터도 자라요.</p>
              <span className="mt-6 inline-block font-semibold text-primary group-hover:translate-x-1 transition-transform">둘러보기 →</span>
            </Link>
            {/* 앵무새 자리: 폰 폭에선 글 아래(pb), sm부터 글 옆(pr). 앵무새 크기·옆 여백은 px로 둬서
                글자를 크게 키워도 같이 커져 글 칸을 밀어내지 않는다.
                768~1023(두 카드 나란히)은 카드가 344px라 옆 176px를 비우면 글 칸이 136px — 제목 두 줄·소개 세 줄로 꺾였다.
                그 폭에선 폰처럼 글 아래로(글 칸 280px, 제목 한 줄·소개 두 줄, 카드 311→323px, 393). */}
            <Link href="/try" data-print-color="" className="group relative overflow-hidden rounded-[2rem] bg-primary-fill p-8 pb-28 text-white sm:pb-8 sm:pr-[176px] md:max-lg:pb-28 md:max-lg:pr-8 print:break-inside-avoid">
              <Image
                src="/parrot.webp"
                alt=""
                width={150}
                height={158}
                sizes="(min-width: 1024px) 160px, (min-width: 768px) 112px, (min-width: 640px) 160px, 112px"
                className="pointer-events-none absolute -bottom-6 -right-4 w-[112px] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-4deg] sm:w-[160px] md:max-lg:w-[112px]"
              />
              <p className="text-sm font-bold">체험</p>
              <h2 className="mt-3 text-2xl font-bold">앱 받기 전에 맛보기</h2>
              <p className="mt-3">{joinDot("단어 게임과 따라 말하기를 여기서 바로 해 보세요.")}</p>
              <span className="mt-6 inline-block font-semibold group-hover:translate-x-1 transition-transform">체험해 보기 →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 구독 */}
      <section className="border-t border-border bg-surface">
        {/* 인쇄: 위 여백 96px 그대로면 '구독' 머리·무료 칸이 커뮤니티·체험 칸 아래(빈 2/3)에 못 들어가 통째로 다음 장 — 7장→6장(332). */}
        <div className="page-container py-20 sm:py-24 print:pb-0 print:pt-4">
          <div className="max-w-2xl print:break-inside-avoid print:break-after-avoid">
            <p className="text-sm font-bold text-primary">구독</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">무료로 시작하고, 더 필요하면 구독</h2>
          </div>
          <TierScroller>
            {tiers.map((t) => (
              <TierCard key={t.name} t={t} />
            ))}
          </TierScroller>
          <ul className="mt-10 flex flex-wrap gap-2 text-xs text-text-2">
            {["월간 · 연간", "가격은 앱 구독 화면에서", "해지는 스토어 구독 관리에서"].map((x) => (
              <li key={x} className="rounded-full bg-background px-3 py-1.5">
                {x}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
