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

// at: 같은 오류를 다시 알릴 때 바꾸는 값(아래 알림 칸 <p>의 key).
type Result = { heard: string; score: number } | { error: string; at?: number };

// 점수 둥근 막대. 80% 자리(성공선)에 작은 눈금을 둔다.
function ScoreRing({ score, passed }: { score: number; passed: boolean }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pass = SPEECH_PASS_SCORE;
  const angle = (pass * 360 - 90) * (Math.PI / 180);
  const tick = (d: number) => [44 + Math.cos(angle) * d, 44 + Math.sin(angle) * d];
  const [x1, y1] = tick(r - 7);
  const [x2, y2] = tick(r + 7);
  // 앱 speech_practice_view 점수 글처럼 통과선을 넘으면 파랑(active), 못 넘으면 옅은 색(idle) — 따라 말하기엔 빨강이 없다(12-17, 257번).
  const color = passed ? "var(--primary)" : "var(--text-2)";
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
      {/* 화면 읽기에는 옆의 sr-only 'n점'이 읽힌다. 이 숫자까지 읽히면 알림이 '47 47점'으로 겹쳤다(12-16). */}
      <p aria-hidden className="absolute inset-0 flex items-center justify-center text-2xl font-bold tabular-nums" style={{ color }}>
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
    // '듣기'는 앞 결과를 비우지 않아, 소리 내 읽기가 안 되는 브라우저에서 두 번째로 누르면 같은 글이라 알림 칸이 안 바뀌어
    // 화면 읽기가 아무 말도 안 했다(12-17, 245번). 누를 때마다 at을 바꿔 그 줄을 새로 단다.
    const fail = () => setResult({ error: "이 브라우저는 소리 내 읽기를 지원하지 않아요.", at: Date.now() });
    if (!speak(sentence.text, sentence.lang, fail)) fail();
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
    // 결과도 오류도 없이 끝나는 브라우저가 있고(사파리), 멈추기를 누르면 'aborted'가 온다 — 둘 다 아무 말도 못 들은 것이라
    // 전엔 각각 빈 칸·'쓸 수 없어요'가 남았다. 끝날 때 아무것도 못 받았으면 '소리가 들리지 않았어요'로(12-16).
    let settled = false;
    const NO_SPEECH = "소리가 들리지 않았어요. 다시 해 볼까요?";
    r.onresult = (e) => {
      settled = true;
      const heard = e.results[0]?.[0]?.transcript ?? "";
      setResult({ heard, score: speechMatchScore(sentence.text, heard) });
    };
    r.onerror = (e) => {
      if (e.error === "aborted") return;
      settled = true;
      const msg =
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "마이크 사용을 허락해 주세요. 주소창 옆 자물쇠에서 바꿀 수 있어요."
          : e.error === "no-speech"
            ? NO_SPEECH
            : "음성 인식을 쓸 수 없어요. 잠시 뒤 다시 해 보세요.";
      setResult({ error: msg });
    };
    r.onend = () => {
      if (!settled) setResult({ error: NO_SPEECH });
      setListening(false);
    };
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
  const chars = Array.from(sentence.text);
  const filled = scored ? Math.floor(scored.score * chars.length) : 0;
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
          {/* 앱처럼 점수만큼 문장 글자를 앞에서부터 파랗게 채운다(나머지는 옅게) — 얼마나 따라 했는지 문장에서 보인다(257번). */}
          <p lang={sentence.lang} className="text-xl font-bold">
            {scored ? (
              <>
                <span className="text-primary">{chars.slice(0, filled).join("")}</span>
                <span className="text-text-2">{chars.slice(filled).join("")}</span>
              </>
            ) : (
              sentence.text
            )}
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
          sizes="140px"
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
          data-print-color="" className={`rounded-2xl py-4 font-semibold text-white ${listening ? "bg-danger-fill animate-pulse motion-reduce:animate-none" : "bg-primary-fill hover:bg-primary-fill-pressed"}`}
        >
          {listening ? "듣는 중… 눌러서 멈추기" : "따라 말하기"}
        </button>
      </div>

      <div aria-live="polite" className="mt-5 min-h-16">
        {result && "error" in result ? (
          <p key={result.at} className="text-text-2">
            {result.error}
          </p>
        ) : null}
        {scored ? (
          <div className="flex items-center gap-4">
            <ScoreRing score={scored.score} passed={passed} />
            <span className="sr-only">{points}점</span>
            <div>
              {/* 앱은 따라 말할 때마다 점수만큼 친밀도 점수(85점↑ 3·60점↑ 2·그 밖 1, 한 문장 하루 6점까지)가 쌓이고, 기준을 넘을 때만
                  '문장 단계가 올랐어요'가 뜬다(sentence_activity_store practiceGain·incrementPractice). 전엔 한 번 성공에 오르는 듯 읽혀
                  '할수록'을 넣었다(12-17, 258번). */}
              <p className="font-semibold">{passed ? "성공! 앱에서는 이렇게 할수록 문장 단계가 올라가요." : "80점부터 성공이에요. 한 번 더 들어 보고 말해 봐요."}</p>
              {/* 앱처럼 작은 이름표 '내가 말한 것' 아래에 말한 글(257번). */}
              <p className="mt-1 text-xs text-text-2">내가 말한 것</p>
              <p className="text-sm">{scored.heard ? <span lang={sentence.lang}>{scored.heard}</span> : "(없음)"}</p>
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
