import type { Metadata } from "next";
import Link from "next/link";
import FaqList from "./FaqList";
import { FAQ_HELP, FAQS } from "./faqs";
import { coverOf, findDoc } from "../help/docs";
import { CONTACT_EMAIL, contactMailto } from "@/components/site";

export const metadata: Metadata = {
  title: "자주 묻는 질문",
  description: "패로킷 계정, 구독·환불, 패롯, 자동 자막, 학습, 백업, 커뮤니티에 대해 자주 묻는 질문과 답입니다.",
  alternates: { canonical: "/support" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a.join(" ") },
  })),
};

// 질문 id → 도움말 링크(제목은 도움말 문서에서 가져온다).
const helpLinks = Object.fromEntries(
  Object.entries(FAQ_HELP).flatMap(([id, target]) => {
    const [slug, stepTitle] = target.split("#");
    const doc = findDoc(slug);
    if (!doc) return [];
    // 단계 제목으로 찾아 그 번호로 간다. 없는 제목이면 도움말 맨 위로.
    const i = stepTitle ? doc.steps.findIndex((s) => s.title === stepTitle) : -1;
    const hash = i >= 0 ? `#step-${i + 1}` : "";
    // 링크 앞 작은 폰 화면: 가는 단계의 그림, 단계가 없으면 목록 카드와 같은 대표 그림(289).
    const shot = i >= 0 ? { image: doc.steps[i].image, focus: "top" } : coverOf(doc);
    return [[id, { href: `/help/${doc.slug}${hash}`, title: doc.title, ...shot }]];
  }),
);

export default function SupportPage() {
  return (
    <div className="page-container py-14 sm:py-20 short:py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* xl부터 두 칸(12-17, 296번): FAQ 칸은 폭(48rem) 그대로 왼쪽에 붙여 제목이 머리글 로고 줄과 맞고, 비던 오른쪽에
          '답을 못 찾았나요?'가 붙어 따라온다. 그보다 좁으면(1024에선 FAQ 칸이 640px로 줄어 답이 더 꺾였다) 전처럼 가운데 한 칸에 문의가 맨 아래. */}
      <div className="mx-auto max-w-3xl xl:mx-0 xl:grid xl:max-w-none xl:grid-cols-[minmax(0,48rem)_17rem] xl:items-start xl:justify-between xl:gap-x-12">
        <div>
          <p className="text-sm font-bold text-primary">고객지원</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">자주 묻는 질문</h1>
          <p className="mt-3 text-text-2">
            화면을 따라 하는 안내는 <Link href="/help" className="font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary">도움말</Link>에 있어요.
          </p>

          <div className="mt-10">
            {/* 검색·분류가 있는 목록을 서버에서 그대로 그린다(답은 접힌 details 안에 있어 JS 없이도 HTML에 들어간다). */}
            <FaqList helpLinks={helpLinks} />
          </div>
        </div>

        <section className="mt-16 rounded-3xl bg-surface p-8 forced-colors:border xl:sticky xl:top-24 xl:mt-0 xl:p-6">
          <h2 className="text-xl font-bold">답을 못 찾았나요?</h2>
          {/* '기기(아이폰/안드로이드)를'은 잇기표(U+2060)로 한 덩어리 — 375에서 '…안드로이드) / 를'로 조사가 줄 첫머리에 떨어졌다.
              nowrap과 달리 안 들어가면(큰 글자) 몸의 overflow-wrap:anywhere로 꺾여 넘치지 않는다. 두 줄 넘으니 고르게(369). */}
          <p className="mt-2 text-balance text-text-2">
            메일로 물어봐 주세요. 앱의 더보기 화면 캡처와 쓰는 {"기기\u2060(아이폰/\u2060안드로이드)\u2060를"} 함께 적어 주시면 더 빨리 도와드릴 수 있어요.
          </p>
          {/* 메일 본문에 빈 칸 틀을 미리 채운다(12-16, 227번) — 위 글이 기기를 적어 달라고 하는데 빈 메일로 오면 다시 물어야 했다.
              앱 버전은 더보기 > '앱 정보' 오른쪽에 보인다(앱 info_section.dart). 줄바꿈은 RFC 6068대로 %0D%0A. */}
          <a
            href={contactMailto(["기기(아이폰/안드로이드): ", "앱 버전(더보기 > 앱 정보): ", "", ""].join("\r\n"))}
            className="mt-5 inline-flex whitespace-nowrap rounded-full bg-primary-fill forced-colors:border px-5 py-2.5 font-semibold text-white hover:bg-primary-fill-pressed print:hidden"
          >
            메일 보내기
          </a>
          <p className="mt-3 text-sm text-text-3">{CONTACT_EMAIL}</p>
        </section>
      </div>
    </div>
  );
}
