import type { Metadata } from "next";
import Link from "next/link";
import FaqList from "./FaqList";
import { FAQ_HELP, FAQS } from "./faqs";
import { findDoc } from "../help/docs";
import { CONTACT_EMAIL } from "@/components/site";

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
  Object.entries(FAQ_HELP).flatMap(([id, slug]) => {
    const doc = findDoc(slug);
    return doc ? [[id, { href: `/help/${doc.slug}`, title: doc.title }]] : [];
  }),
);

export default function SupportPage() {
  return (
    <div className="page-container py-14 sm:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-bold text-primary">고객지원</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">자주 묻는 질문</h1>
        <p className="mt-3 text-text-2">
          화면을 따라 하는 안내는 <Link href="/help" className="font-semibold text-primary hover:underline">도움말</Link>에 있어요.
        </p>

        <div className="mt-10">
          {/* 검색·분류가 있는 목록을 서버에서 그대로 그린다(답은 접힌 details 안에 있어 JS 없이도 HTML에 들어간다). */}
          <FaqList helpLinks={helpLinks} />
        </div>

        <section className="mt-16 rounded-3xl bg-surface p-8 forced-colors:border">
          <h2 className="text-xl font-bold">답을 못 찾았나요?</h2>
          <p className="mt-2 text-text-2">
            메일로 물어봐 주세요. 앱의 더보기 화면 캡처와 쓰는 기기(아이폰/안드로이드)를 함께 적어 주시면 더 빨리 도와드릴 수 있어요.
          </p>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[패로킷 문의]")}`}
            className="mt-5 inline-flex rounded-full bg-primary-fill forced-colors:border px-5 py-2.5 font-semibold text-white hover:bg-primary-fill-pressed print:hidden"
          >
            메일 보내기
          </a>
          <p className="mt-3 text-sm text-text-3">{CONTACT_EMAIL}</p>
        </section>
      </div>
    </div>
  );
}
