"use client";

import Image from "next/image";
import { useRef, useState } from "react";

// 도움말 단계 캡처. 누르면 화면 가득 크게 본다(작은 글씨를 읽으려고).
// 닫기: 닫기 단추, Esc(브라우저 기본), 그림 바깥 누르기.
export default function ZoomShot({ src, alt, eager }: { src: string; alt: string; eager: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // 큰 그림은 처음 열 때 그린다. 미리 두면 단계 그림과 같은 주소의 <img>가 둘이 되어 Next가 LCP 그림을
  // 헷갈렸고(개발판 경고), 1배 화면에선 열지도 않은 큰 그림을 받을 수도 있었다.
  const [opened, setOpened] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
        // 단추 이름엔 단계 번호만(12-16, 237번). 바로 위 제목이 단계 이름이라 '1단계: 패롯 얻기 크게 보기'면 화면 읽기가
        // 제목을 곧바로 한 번 더 읽었다(단추 안 그림은 단추에 묻혀 따로 읽히지 않는다). 열린 창 이름은 그대로 alt 전부.
        aria-label={`${alt.split(":")[0]} 그림 크게 보기`}
        className="group block w-[220px] max-w-full cursor-zoom-in rounded-[2.1rem] bg-[#0b0c0e] p-2 shadow-xl md:w-[240px] xl:w-[min(300px,calc((100svh-5rem)*0.46))] short:w-[calc((100svh-5rem)*0.46)] print:w-[136px] print:rounded-[1.4rem] print:p-1 print:shadow-none"
      >
        <span className="relative block overflow-hidden rounded-[1.7rem] print:rounded-[1.15rem]" style={{ aspectRatio: "600 / 1304" }}>
          <Image
            src={src}
            alt={alt}
            fill
            // 넓은 화면(xl)은 300px — 캡처 속 앱 글(14pt)이 240px에선 8.5px, 300px에선 10.7px라 크게 보기 없이도 읽힌다(297).
            // 원본 600px라 2배 화면에서 300px까지 또렷하다.
            sizes="(min-width: 1280px) 300px, 240px"
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "auto"}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02] dark:brightness-[.85]"
          />
          {/* 누르면 커진다는 표시. 폰에서는 늘 보이고, 마우스가 있으면 올렸을 때만.
              왼쪽 위(상태 줄 시계 자리)에 둔다 — 오른쪽 아래·위에는 빨간 테두리로 표시한 단추(글쓰기·+)가 자주 있다. */}
          <span
            aria-hidden
            className="absolute left-2.5 top-1.5 flex h-7 w-7 noscript:hidden items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 print:hidden"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-4.2-4.2M11 8.5v5M8.5 11h5" />
            </svg>
          </span>
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label={alt}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        // 그림이 창보다 길면 창 안에서 세로로 민다(298).
        className="m-auto max-h-dvh max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        {/* 닫기 단추는 그림 위가 아니라 그림 바깥 위에. 그림 오른쪽 위에 얹었더니 1단계의 빨간 '누를 곳'(보관함 '+')을
            가렸다 — 앱의 누를 곳은 오른쪽 위에 많다. 둘레 빈칸을 누르면 닫히게 빈 곳은 누르기를 dialog로 넘긴다. */}
        <div className="pointer-events-none relative px-4 pb-6 pt-14">
          {opened ? (
            <Image
              src={src}
              // 창 이름(aria-label)이 이미 같은 말이라, 그림에도 alt를 주면 화면 읽기가 '1단계: …'를 두 번 읽었다.
              alt=""
              width={600}
              height={1304}
              // 창 높이에 맞추면 1280×800에서 약 330px라 단계 그림(297, 300px)과 거의 같았다(298). 폭 480px로 두고
              // 길면 세로로 민다 — 캡처 속 앱 본문(14pt)이 화면에 약 17px. 원본이 600px라 2배 화면에서도 1.25배로 또렷하다.
              // 폰은 화면 폭(약 343px)이라 전과 비슷하고 대개 한 화면에 들어온다.
              sizes="(min-width: 512px) 480px, calc(100vw - 2rem)"
              // 연 뒤에만 그리므로 지금 보는 그림 — 늦게 불러올 까닭이 없다.
              loading="eager"
              className="pointer-events-auto mx-auto block h-auto w-[min(480px,calc(100vw-2rem))] rounded-[2rem] dark:brightness-[.85]"
            />
          ) : null}
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="닫기"
            // 창 안에서 내려도 늘 보이게 화면 오른쪽 위에 고정한다.
            className="pointer-events-auto fixed right-4 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </dialog>
    </>
  );
}
