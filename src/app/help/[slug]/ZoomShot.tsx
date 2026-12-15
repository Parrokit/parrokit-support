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
        aria-label={`${alt} 크게 보기`}
        className="group block w-[220px] max-w-full cursor-zoom-in rounded-[2.1rem] bg-[#0b0c0e] p-2 shadow-xl md:w-[240px] print:w-[170px] print:rounded-[1.6rem] print:p-1.5 print:shadow-none"
      >
        <span className="relative block overflow-hidden rounded-[1.7rem]" style={{ aspectRatio: "600 / 1304" }}>
          <Image
            src={src}
            alt={alt}
            fill
            sizes="240px"
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "auto"}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          {/* 누르면 커진다는 표시. 폰에서는 늘 보이고, 마우스가 있으면 올렸을 때만.
              왼쪽 위(상태 줄 시계 자리)에 둔다 — 오른쪽 아래·위에는 빨간 테두리로 표시한 단추(글쓰기·+)가 자주 있다. */}
          <span
            aria-hidden
            className="absolute left-2.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 print:hidden"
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
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        <div className="relative">
          {opened ? (
            <Image
              src={src}
              alt={alt}
              width={600}
              height={1304}
              // 원본 캡처가 600px라 640px 이상은 모두 같은 그림이다. 2배 이상 화면에서는 단계 그림과 같은 sizes(240px)로
              // 두어 이미 받아 둔 그림을 그대로 쓴다(전에는 w=1080을 따로 받아 크게 보기를 열 때마다 같은 42KB를 다시 받았다).
              sizes="(min-resolution: 2dppx) 240px, 440px"
              // 연 뒤에만 그리므로 지금 보는 그림 — 늦게 불러올 까닭이 없다.
              loading="eager"
              className="h-[min(90vh,960px)] w-auto rounded-[2rem]"
            />
          ) : null}
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="닫기"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur"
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
