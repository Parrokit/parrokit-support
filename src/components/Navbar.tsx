"use client";

import Link from "next/link";
import Logo from "./Logo";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { APP_STORE_URL, NAV_LINKS } from "./site";

// '/#features'처럼 같은 페이지 안 자리는 지금 페이지 표시를 하지 않는다.
function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

// qr은 서버에서 만든 QR(DownloadQR). 클라이언트 컴포넌트라 직접 못 그려서 layout에서 받아 온다.
export default function Navbar({ qr }: { qr?: ReactNode }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 모바일 메뉴에서 다른 페이지로 가면 메뉴를 닫는다.
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);

  // <details>는 Esc·바깥 누르기로 닫히지 않는다. 열려 있을 때만 듣고, Esc면 ☰로 포커스를 돌려준다.
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => {
      if (menu.current) menu.current.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      toggle.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (menu.current && !menu.current.contains(e.target as Node)) close();
    };
    // 마지막 '앱 받기'에서 Tab으로 빠져나가면 열린 메뉴가 그대로 남아 다음 초점(본문 '도움말' 링크)을 덮었다(12-16).
    const onFocus = (e: FocusEvent) => {
      if (menu.current && !menu.current.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("focusin", onFocus);
    };
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 bg-background/85 print:hidden backdrop-blur-md opaque:bg-background opaque:backdrop-blur-none transition-shadow duration-300 ${
        scrolled ? "shadow-[0_1px_0_rgba(17,20,24,0.06),0_8px_24px_-16px_rgba(17,20,24,0.25)]" : ""
      }`}
    >
      <div className="page-container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="패로킷 홈">
          <Logo size={32} className="rounded-[9px]" eager />
          <span className="text-lg font-bold tracking-tight">패로킷</span>
        </Link>

        <nav aria-label="주 메뉴" className="hidden items-center gap-1 text-[0.9375rem] md:flex">
          {NAV_LINKS.map((l) => {
            const active = isActive(pathname, l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 transition-colors ${
                  active ? "bg-surface font-semibold text-foreground" : "text-text-2 hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          {/* 데스크톱에서 마우스를 올리면(또는 키보드로 오면) 폰 카메라로 찍을 QR이 뜬다. 누르면 지금처럼 App Store.
              pt-3 빈 띠가 단추와 QR 사이를 이어 줘서 마우스를 내려도 닫히지 않는다. */}
          <div className="group relative ml-3">
            <a
              href={APP_STORE_URL}
              className="block rounded-full bg-primary-fill px-4 py-2 text-sm font-semibold text-white forced-colors:border transition-colors hover:bg-primary-fill-pressed"
            >
              앱 받기
            </a>
            {qr && (
              <div className="invisible absolute right-0 top-full pt-3 opacity-0 transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none -translate-y-1 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="rounded-2xl shadow-[0_2px_6px_rgba(17,20,24,0.06),0_18px_40px_-12px_rgba(17,20,24,0.28)]">{qr}</div>
              </div>
            )}
          </div>
        </nav>

        <details ref={menu} onToggle={(e) => setMenuOpen(e.currentTarget.open)} className="relative md:hidden">
          <summary
            ref={toggle}
            aria-label="메뉴 열기"
            className="-mr-2 cursor-pointer list-none rounded-lg p-2 text-foreground hover:bg-surface"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </summary>
          {/* 지금 페이지 링크를 누르면 주소가 안 바뀌어 위 pathname 효과로는 안 닫혀서, 링크를 누르면 바로 닫는다. */}
          {/* 위 막대에 붙은 칸이라 쪽을 내려도 같이 안 내려간다. 낮은 화면(400% 확대 320×256 등)에선 칸을 줄이고, 그래도 넘치면 칸 안에서 내린다(67차 160). */}
          {/* 폭은 rem(14rem)이라 기본 글자를 키우면 같이 넓어진다 — 320 폭·24px에선 336px로 화면 왼쪽이 잘려 화면 폭 − 2.5rem을 넘지 않게(339).
              다크에선 판 바탕이 쪽 바탕과 같고 검은 그림자가 안 보여, 뒤 제목과 섞여 떠 보였다 — 얇은 테두리(ring)를 둔다(371). */}
          <nav
            aria-label="주 메뉴"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a") && menu.current) menu.current.open = false;
            }}
            className="absolute right-0 top-12 max-h-[calc(100svh-4rem)] w-56 max-w-[calc(100vw-2.5rem)] overflow-y-auto overscroll-contain rounded-2xl bg-background p-2 shadow-xl ring-1 ring-border forced-colors:border"
          >
            {NAV_LINKS.map((l) => {
              const active = isActive(pathname, l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-xl px-4 py-3 text-[0.9375rem] short:py-2.5 hover:bg-surface ${active ? "bg-surface font-semibold" : ""}`}
                >
                  {l.label}
                </Link>
              );
            })}
            {/* 폰에서는 기기에 맞는 스토어로 보낸다(/download가 iOS·안드로이드를 가린다). */}
            <a href="/download" className="mt-1 block rounded-xl bg-primary-fill forced-colors:border px-4 py-3 short:py-2.5 text-center text-[0.9375rem] font-semibold text-white">
              앱 받기
            </a>
          </nav>
        </details>
      </div>
    </header>
  );
}
