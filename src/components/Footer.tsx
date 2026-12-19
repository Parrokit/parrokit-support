import Link from "next/link";
import Logo from "./Logo";
import { CONTACT_EMAIL, contactMailto } from "./site";

const columns = [
  {
    title: "서비스",
    links: [
      { href: "/#features", label: "기능 소개" },
      { href: "/try", label: "체험해 보기" },
      { href: "/community", label: "커뮤니티" },
    ],
  },
  {
    title: "고객지원",
    links: [
      { href: "/help", label: "도움말" },
      { href: "/support", label: "자주 묻는 질문" },
    ],
  },
];

// 위아래 안쪽 여백만큼 바깥 여백을 빼서, 보이는 자리는 그대로 두고 누르는 곳만 24px 넘게 키운다(68차 162).
const linkClass = "-my-1.5 inline-block py-1.5 text-text-2 transition-colors hover:text-foreground";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface print:hidden">
      {/* 폰에선 '서비스' 칸을 글 폭만큼만(auto) — 반반이면 고객지원 칸이 좁아 메일이 '@' 앞에서 두 줄로 꺾였다(368).
          768부터 세 칸 한 줄 — 로고 줄 + 반반 두 칸이라 바닥글이 425px였다. 1.6fr면 768에서 칸 169px로 메일(168px)이 빠듯해 md는 1.2fr(370). */}
      <div className="page-container grid grid-cols-[auto_1fr] gap-x-8 gap-y-12 pt-16 pb-14 sm:grid-cols-2 sm:gap-x-12 md:grid-cols-[1.2fr_1fr_1fr] lg:grid-cols-[1.6fr_1fr_1fr]">
        <div className="col-span-2 space-y-4 md:col-span-1">
          <Link href="/" className="inline-flex items-center gap-3">
            <Logo size={36} className="rounded-[10px]" />
            <span className="text-lg font-bold">패로킷</span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-text-2">좋아하는 영상으로 하는 외국어 공부</p>
        </div>

        {columns.map((c) => (
          <div key={c.title} className="min-w-0">
            <p className="mb-4 text-xs font-semibold tracking-wide text-text-3">{c.title}</p>
            <ul className="space-y-3 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
              {c.title === "고객지원" && (
                <li>
                  <a href={contactMailto()} className={linkClass}>
                    {/* 좁은 폭에서는 @ 앞에서만 줄을 바꾼다 */}
                    {CONTACT_EMAIL.split("@")[0]}
                    <wbr />@{CONTACT_EMAIL.split("@")[1]}
                  </a>
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="page-container flex flex-col gap-3 py-6 text-xs text-text-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Parrokit. 운영자: Parrokit 운영자</p>
          <nav aria-label="정책" className="flex gap-5">
            <Link href="/terms" className="-my-1 inline-block py-1 transition-colors hover:text-foreground">
              이용약관
            </Link>
            <Link href="/privacy" className="-my-1 inline-block py-1 font-semibold text-text-2 transition-colors hover:text-foreground">
              개인정보처리방침
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
