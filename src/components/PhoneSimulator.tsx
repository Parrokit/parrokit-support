"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

export type PhoneScreen = { src: string; label: string; caption: string };

export const SCREENS: PhoneScreen[] = [
  { src: "/screens/home.webp", label: "홈", caption: "앵무새가 문장을 읽어 주고, 따라 말하면 점수가 나와요" },
  { src: "/screens/sentences.webp", label: "문장", caption: "영상에서 모은 문장을 단계별로 익혀요" },
  { src: "/screens/words.webp", label: "단어", caption: "내 단어와 7가지 단어 게임, 잊을 때쯤 복습까지" },
  { src: "/screens/shorts.webp", label: "쇼츠", caption: "자막·발음·번역을 붙인 내 영상을 넘겨 보며 연습해요" },
];

const INTERVAL = 3800;

export default function PhoneSimulator() {
  const [index, setIndex] = useState(0);
  const panelId = useId();
  const [paused, setPaused] = useState(false);

  // 움직임 줄이기를 켠 사람에게는 저절로 넘기지 않는다.
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % SCREENS.length), INTERVAL);
    return () => clearInterval(id);
  }, [paused, reduceMotion]);

  const screen = SCREENS[index];
  const n = SCREENS.length;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // 손으로 넘기면 그때부터 저절로 넘기지 않는다(폰에는 마우스 떠남이 없어 다시 켜지지 않는다).
  const go = (i: number, focus = false) => {
    const next = (i + n) % n;
    setIndex(next);
    setPaused(true);
    if (focus) tabs.current[next]?.focus();
  };

  // 화면을 좌우로 밀어 넘기기. 세로 스크롤은 그대로 둔다(touch-action: pan-y).
  const startX = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
  };

  // 탭 목록 키보드: ←→로 옮기고 Home·End로 처음·끝.
  const onKeyDown = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to, true);
  };

  return (
    <div
      className="flex flex-col items-center gap-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative w-[260px] sm:w-[290px] rounded-[3rem] bg-[#0b0c0e] p-[10px] shadow-[0_30px_80px_-20px_rgba(0,40,120,0.35)] ring-1 ring-black/10">
        {/* 네 장이 겹쳐 있고 투명도만 바뀌므로, 보이는 한 장만 화면 읽기에 남긴다(나머지는 aria-hidden). */}
        <div
          id={panelId}
          role="tabpanel"
          className="relative cursor-grab touch-pan-y select-none overflow-hidden rounded-[2.4rem] bg-white active:cursor-grabbing"
          style={{ aspectRatio: "660 / 1434" }}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (startX.current = null)}
        >
          {SCREENS.map((s, i) => (
            <Image
              key={s.src}
              src={s.src}
              alt={`패로킷 ${s.label} 화면`}
              aria-hidden={i !== index}
              fill
              sizes="290px"
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              draggable={false}
              className={`pointer-events-none object-cover transition-opacity duration-500 ${i === index ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
      </div>

      <div role="tablist" aria-label="앱 화면 고르기" onKeyDown={onKeyDown} className="flex gap-1.5 rounded-full bg-surface p-1">
        {SCREENS.map((s, i) => (
          <button
            key={s.src}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            aria-selected={i === index}
            aria-controls={panelId}
            tabIndex={i === index ? 0 : -1}
            onClick={() => go(i)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              i === index ? "bg-background text-foreground shadow-sm" : "text-text-2 hover:text-foreground"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      {/* 저절로 넘어갈 때마다 읽어 주면 시끄러워서, 사람이 고르거나 멈췄을 때만 알린다. */}
      <p aria-live={paused || reduceMotion ? "polite" : "off"} className="min-h-[2.75rem] max-w-[290px] text-center text-sm text-text-2">
        {screen.caption}
      </p>
    </div>
  );
}
