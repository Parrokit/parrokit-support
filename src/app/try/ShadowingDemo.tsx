"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { SENTENCES, SPEECH_PASS_SCORE, speak, speechMatchScore } from "./data";

// 브라우저 음성 인식(크롬·사파리). 타입은 표준에 아직 없어서 필요한 만큼만 적는다.
type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function createRecognition(): Recognition | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

type Result = { heard: string; score: number } | { error: string };

// 점수 둥근 막대. 80% 자리(성공선)에 작은 눈금을 둔다.
function ScoreRing({ score, passed }: { score: number; passed: boolean }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pass = SPEECH_PASS_SCORE;
  const angle = (pass * 360 - 90) * (Math.PI / 180);
  const tick = (d: number) => [44 + Math.cos(angle) * d, 44 + Math.sin(angle) * d];
  const [x1, y1] = tick(r - 7);
  const [x2, y2] = tick(r + 7);
  // 앱의 성공 색(app_colors success #15803D)과 같게 — 흰 바탕 글로 읽기 편한 쪽.
  const color = passed ? "#15803d" : "#ef4444";
  return (
    <div className="relative h-[88px] w-[88px] shrink-0">
      <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden>
        <circle cx="44" cy="44" r={r} fill="none" stroke="currentColor" strokeWidth="8" className="text-foreground/10" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, score)))}
          transform="rotate(-90 44 44)"
          className="transition-[stroke-dashoffset] duration-700"
        />
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-foreground/40" />
      </svg>
      <p className="absolute inset-0 flex items-center justify-center text-2xl font-bold tabular-nums" style={{ color }}>
        {Math.round(score * 100)}
      </p>
    </div>
  );
}

export default function ShadowingDemo() {
  const [index, setIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const recognition = useRef<Recognition | null>(null);
  const sentence = SENTENCES[index];

  const pick = (i: number) => {
    recognition.current?.stop();
    setIndex(i);
    setResult(null);
  };

  const listen = () => {
    if (!speak(sentence.text, sentence.lang)) setResult({ error: "이 브라우저는 소리 내 읽기를 지원하지 않아요." });
  };

  const record = () => {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const r = createRecognition();
    if (!r) {
      setResult({ error: "이 브라우저는 음성 인식을 지원하지 않아요. 크롬이나 사파리에서 해 보세요. 앱에서는 바로 돼요." });
      return;
    }
    r.lang = sentence.lang;
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const heard = e.results[0]?.[0]?.transcript ?? "";
      setResult({ heard, score: speechMatchScore(sentence.text, heard) });
    };
    r.onerror = (e) => {
      const msg =
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "마이크 사용을 허락해 주세요. 주소창 옆 자물쇠에서 바꿀 수 있어요."
          : e.error === "no-speech"
            ? "소리가 들리지 않았어요. 다시 해 볼까요?"
            : "음성 인식을 쓸 수 없어요. 잠시 뒤 다시 해 보세요.";
      setResult({ error: msg });
    };
    r.onend = () => setListening(false);
    recognition.current = r;
    setResult(null);
    setListening(true);
    // start()가 바로 던지면(이미 다른 인식이 돌고 있거나 브라우저가 막을 때) onend가 오지 않아
    // 단추가 '듣는 중'에 굳었다. 그 자리에서 풀고 알린다.
    try {
      r.start();
    } catch {
      recognition.current = null;
      setListening(false);
      setResult({ error: "음성 인식을 쓸 수 없어요. 잠시 뒤 다시 해 보세요." });
    }
  };

  const scored = result && "score" in result ? result : null;
  const points = scored ? Math.round(scored.score * 100) : 0;
  const passed = scored ? scored.score >= SPEECH_PASS_SCORE : false;

  return (
    <div className="p-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="문장 고르기">
        {SENTENCES.map((s, i) => (
          <button
            key={s.text}
            onClick={() => pick(i)}
            aria-pressed={i === index}
            data-print-color="" className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              i === index ? "bg-foreground text-background" : "bg-background text-text-2 hover:text-foreground"
            }`}
          >
            {/* 보이는 건 번호만. 화면 읽기에는 '문장 1, Can I get a latte, please?'처럼 문장까지(영어는 영어 목소리로). */}
            <span aria-hidden>{i + 1}</span>
            <span className="sr-only">
              문장 {i + 1}, <span lang={s.lang}>{s.text}</span>
            </span>
          </button>
        ))}
      </div>

      {/* 앱 홈처럼: 말풍선 아래 앵무새 */}
      <div className="mt-6 flex flex-col items-center">
        <div className="relative max-w-full rounded-2xl bg-background px-5 py-4 text-center shadow-[0_8px_24px_-12px_rgba(17,20,24,0.25)]">
          <p lang={sentence.lang} className="text-xl font-bold">
            {sentence.text}
          </p>
          <p className="mt-1 text-sm text-text-2">{sentence.meaning}</p>
          <span aria-hidden className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-background" />
        </div>
        {/* 데스크톱에선 첫 화면에 보이는 가장 큰 그림(LCP)이라 늦게 불러오기를 끈다(느린 4G에서 3.2초 걸렸다). 원본 19KB짜리 작은 그림. */}
        <Image
          src="/parrot.webp"
          alt=""
          width={140}
          height={147}
          loading="eager"
          className={`mt-4 ${listening ? "animate-bounce motion-reduce:animate-none" : ""}`}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button onClick={listen} className="rounded-2xl bg-background py-4 font-semibold transition-colors hover:bg-primary-soft hover:text-primary">
          듣기
        </button>
        <button
          onClick={record}
          data-print-color="" className={`rounded-2xl py-4 font-semibold text-white ${listening ? "bg-highlight animate-pulse motion-reduce:animate-none" : "bg-primary-fill hover:bg-primary-fill-pressed"}`}
        >
          {listening ? "듣는 중… 눌러서 멈추기" : "따라 말하기"}
        </button>
      </div>

      <div aria-live="polite" className="mt-5 min-h-16">
        {result && "error" in result ? <p className="text-text-2">{result.error}</p> : null}
        {scored ? (
          <div className="flex items-center gap-4">
            <ScoreRing score={scored.score} passed={passed} />
            <span className="sr-only">{points}점</span>
            <div>
              <p className="font-semibold">{passed ? "성공! 앱에서는 이렇게 문장 단계가 올라가요." : "80점부터 성공이에요. 한 번 더 들어 보고 말해 봐요."}</p>
              <p className="text-sm text-text-2">
                들은 말: <span lang={sentence.lang}>{scored.heard || "(없음)"}</span>
              </p>
            </div>
          </div>
        ) : null}
      </div>
      <p className="mt-3 text-xs text-text-3">
        점수는 앱과 같은 방식으로 원문과 얼마나 비슷한지 매겨요. 음성은 브라우저의 음성 인식이 처리하고 패로킷 서버로 보내지 않아요.
      </p>
    </div>
  );
}
