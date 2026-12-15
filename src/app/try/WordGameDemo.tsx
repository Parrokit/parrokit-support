"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { WORDS, shuffle, speak, type SampleWord } from "./data";

// 키보드로 하는 사람을 위해: 화면이 바뀌어 누르던 단추가 사라지면 초점이 body로 떨어져, 다음 Tab이 엉뚱한 곳(아래
// '따라 말하기')으로 갔다. 새로 나타난 칸으로 초점을 옮긴다. 마우스로 누른 뒤엔 테두리가 보이지 않는다(focus-visible).
function useFocusWhen<T extends HTMLElement>(on: boolean, key?: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (on) ref.current?.focus();
  }, [on, key]);
  return ref;
}

type GameId = "cloze" | "meaning" | "listen" | "ox" | "match" | "typeMeaning" | "typeSpelling";
type ChoiceId = Exclude<GameId, "match" | "typeMeaning" | "typeSpelling">;
type TypingId = "typeMeaning" | "typeSpelling";

// 이름과 설명은 앱의 단어 게임 고르기 화면(word_game_picker_sheet.dart)과 같다.
const GAMES: { id: GameId; title: string; description: string }[] = [
  { id: "cloze", title: "예문 빈칸 채우기", description: "예문에서 빠진 단어를 맞혀요." },
  { id: "meaning", title: "뜻 고르기", description: "단어를 보고 알맞은 뜻을 골라요." },
  { id: "listen", title: "듣고 고르기", description: "소리를 듣고 알맞은 뜻을 골라요." },
  { id: "ox", title: "OX 퀴즈", description: "단어와 뜻이 맞는 짝인지 골라요." },
  { id: "match", title: "카드 짝 맞추기", description: "단어 카드와 뜻 카드를 짝지어요." },
  { id: "typeMeaning", title: "뜻 그대로 쓰기", description: "단어를 보고 뜻을 빠짐없이 적어요." },
  { id: "typeSpelling", title: "스펠링 쓰기", description: "뜻을 보고 단어를 철자대로 적어요." },
];

const ROUND = 5;

// 누를 때만 부르는 시계. 렌더 중에는 쓰지 않는다.
function nowMs() {
  return performance.now();
}

type Question = {
  word: SampleWord;
  prompt: string;
  sub?: string;
  options: string[];
  answer: string;
};

function blankOut(example: string, word: string) {
  return example.replace(new RegExp(`\\b${word}\\b`, "i"), "_____");
}

function makeQuestions(game: ChoiceId): Question[] {
  return shuffle(WORDS)
    .slice(0, ROUND)
    .map((w) => {
      const others = shuffle(WORDS.filter((o) => o.word !== w.word)).slice(0, 3);
      if (game === "cloze") {
        return {
          word: w,
          prompt: blankOut(w.example, w.word),
          sub: w.exampleMeaning,
          options: shuffle([w.word, ...others.map((o) => o.word)]),
          answer: w.word,
        };
      }
      if (game === "ox") {
        const right = Math.random() < 0.5;
        const shown = right ? w.meaning : others[0].meaning;
        return { word: w, prompt: w.word, sub: shown, options: ["O", "X"], answer: right ? "O" : "X" };
      }
      return {
        word: w,
        prompt: game === "listen" ? "" : w.word,
        options: shuffle([w.meaning, ...others.map((o) => o.meaning)]),
        answer: w.meaning,
      };
    });
}

export default function WordGameDemo() {
  const [game, setGame] = useState<GameId | null>(null);
  // 게임에서 '← 게임 고르기'로 돌아왔을 때만 목록 제목으로 초점을 옮긴다(처음 페이지를 열 땐 건드리지 않는다).
  const [returned, setReturned] = useState(false);
  const exit = () => {
    setGame(null);
    setReturned(true);
  };

  return (
    <div className="p-5">
      {game === null ? (
        <Picker onPick={setGame} focusTitle={returned} />
      ) : game === "match" ? (
        <MatchGame onExit={exit} />
      ) : game === "typeMeaning" || game === "typeSpelling" ? (
        <TypingGame key={game} game={game} onExit={exit} />
      ) : (
        <ChoiceGame key={game} game={game} onExit={exit} />
      )}
    </div>
  );
}

function Picker({ onPick, focusTitle }: { onPick: (g: GameId) => void; focusTitle: boolean }) {
  const title = useFocusWhen<HTMLHeadingElement>(focusTitle);
  return (
    <div>
      <h3 ref={title} tabIndex={-1} className="text-lg font-bold">
        게임을 골라 보세요
      </h3>
      <p className="mt-1 text-sm text-text-2">샘플 단어 {WORDS.length}개로 해 봐요. 앱에서는 내가 모은 단어로 7가지 게임을 해요.</p>
      <ul className="mt-5 space-y-2">
        {GAMES.map((g) => (
          <li key={g.id}>
            <button
              onClick={() => onPick(g.id)}
              className="w-full rounded-2xl bg-background p-4 text-left transition-colors hover:bg-primary-soft"
            >
              <span className="block font-semibold">{g.title}</span>
              <span className="mt-0.5 block text-sm text-text-2">{g.description}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// 게임 끝 화면: 앵무새와 큰 숫자. 다 맞히면 앵무새가 한 번 통통 뛴다.
function Result({ big, label, note, cheer, onAgain }: { big: string; label: string; note?: string; cheer: boolean; onAgain: () => void }) {
  // 결과가 뜨면 점수 칸으로 초점(화면 읽기가 점수를 읽고, 다음 Tab이 '다시 하기').
  const box = useFocusWhen<HTMLDivElement>(true);
  return (
    <div ref={box} tabIndex={-1} className="flex flex-col items-center rounded-2xl py-6 text-center focus-visible:rounded-2xl">
      <Image src="/parrot.webp" alt="" width={120} height={126} className={cheer ? "animate-bounce [animation-iteration-count:2] motion-reduce:animate-none" : ""} />
      <p className="mt-4 text-5xl font-bold tabular-nums tracking-tight text-primary">{big}</p>
      <p className="mt-1 text-sm font-semibold text-text-2">{label}</p>
      {note ? <p className="mt-4 text-sm text-text-2">{note}</p> : null}
      <button
        onClick={onAgain}
        data-print-color="" className="mt-6 rounded-full bg-primary-fill px-6 py-3 font-semibold text-white hover:bg-primary-fill-pressed"
      >
        다시 하기
      </button>
    </div>
  );
}

function GameHeader({ title, progress, onExit }: { title: string; progress?: string; onExit: () => void }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-3">
      <button onClick={onExit} className="text-sm font-semibold text-text-2 hover:text-foreground">
        ← 게임 고르기
      </button>
      <p className="font-bold">{title}</p>
      <p className="min-w-12 text-right text-sm font-semibold text-text-2">{progress}</p>
    </div>
  );
}

function ChoiceGame({ game, onExit }: { game: ChoiceId; onExit: () => void }) {
  const title = GAMES.find((g) => g.id === game)!.title;
  const [questions, setQuestions] = useState(() => makeQuestions(game));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const done = index >= questions.length;
  // 문제가 바뀔 때마다(처음 포함) 문제 칸으로 초점 — '다음'을 누르면 그 단추가 사라지기 때문.
  const questionBox = useFocusWhen<HTMLDivElement>(!done, index);

  if (done) {
    return (
      <div>
        <GameHeader title={title} onExit={onExit} />
        <Result
          big={`${score}/${questions.length}`}
          label="맞힌 문제"
          note="앱에서는 틀린 단어가 오늘 복습에 올라와요."
          cheer={score === questions.length}
          onAgain={() => {
            setQuestions(makeQuestions(game));
            setIndex(0);
            setScore(0);
            setPicked(null);
          }}
        />
      </div>
    );
  }

  const q = questions[index];
  const choose = (option: string) => {
    if (picked) return;
    setPicked(option);
    if (option === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    setPicked(null);
    setIndex((i) => i + 1);
  };

  return (
    <div>
      <GameHeader title={title} progress={`${index + 1} / ${questions.length}`} onExit={onExit} />
      <div ref={questionBox} tabIndex={-1} className="rounded-2xl bg-background p-6 text-center focus-visible:rounded-2xl">
        {game === "listen" ? (
          <button
            onClick={() => speak(q.word.word)}
            className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-5 py-3 font-semibold text-primary"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
            </svg>
            소리 듣기
          </button>
        ) : (
          <p lang="en" className={`font-bold ${game === "cloze" ? "text-lg sm:text-xl" : "text-3xl"}`}>{q.prompt}</p>
        )}
        {q.sub ? <p className={`mt-3 ${game === "ox" ? "text-2xl font-bold text-primary" : "text-text-2"}`}>{q.sub}</p> : null}
      </div>

      <div className={`mt-4 grid gap-2 ${game === "ox" ? "grid-cols-2" : ""}`}>
        {q.options.map((o) => {
          const isAnswer = picked !== null && o === q.answer;
          const isWrongPick = picked === o && o !== q.answer;
          return (
            <button
              key={o}
              lang={game === "cloze" ? "en" : undefined}
              onClick={() => choose(o)}
              disabled={picked !== null}
              className={`rounded-2xl border px-4 py-4 font-semibold transition-colors ${
                isAnswer
                  ? "border-[#15803d] bg-[#ecfdf5] text-[#15803d]"
                  : isWrongPick
                    ? "border-highlight bg-[#fef2f2] text-highlight"
                    : "border-transparent bg-background hover:bg-primary-soft"
              } ${game === "ox" ? "text-3xl" : ""}`}
            >
              {o}
            </button>
          );
        })}
      </div>

      {/* 알림 칸은 늘 두고 안만 바꾼다(새로 생긴 칸은 화면 읽기 프로그램이 놓친다). */}
      <div aria-live="polite">
        {picked ? (
          <div className="mt-5 flex items-center justify-between gap-4">
            <p className={`font-semibold ${picked === q.answer ? "text-[#15803d]" : "text-highlight"}`}>
              {picked === q.answer ? (
                "맞았어요"
              ) : (
                <>
                  정답은 <span lang={game === "cloze" ? "en" : undefined}>{q.answer}</span>
                </>
              )}
              <span className="ml-2 font-normal text-text-2">
                <span lang="en">{q.word.word}</span> · {q.word.meaning}
              </span>
            </p>
            {/* 보기 단추가 비활성으로 바뀌면 초점이 사라지므로 '다음'으로 옮긴다. */}
            <button autoFocus onClick={next} data-print-color="" className="shrink-0 rounded-full bg-foreground px-5 py-2.5 font-semibold text-background">
              다음
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ── 쓰기 게임 ─────────────────────────────────────────────
// 채점은 앱(lib/core/content/word_game.dart의 typedAnswerMatches·typedAnswerFits)과 같은 규칙:
// 대소문자·띄어쓰기·문장 부호·악센트는 보지 않고, 전각 글자는 반각으로 본다.
// 뜻은 낱뜻(쉼표 등으로 나뉜 것) 하나만 적어도, 끝만 다른 꼴('긴장한'에 '긴장하다')로 적어도 맞고(앱 typedMeaningPartFits),
// 괄호 덧말·'~을' 같은 틀 표시는 안 적어도 된다.
// 단어 앞의 to(to borrow)는 있든 없든 같다.
function normalizeTyped(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .replace(/[\s\p{P}\p{S}]/gu, "");
}

function madeOfAll(text: string, parts: string[]): boolean {
  if (parts.length === 0) return text.length === 0;
  return parts.some((p, i) => text.startsWith(p) && madeOfAll(text.slice(p.length), parts.filter((_, j) => j !== i)));
}

const SEPARATORS = /[,;/·、，；／]/;

// 앱 word_game.dart의 받침 다루기(koreanMeaningRoot·koreanMeaningRoots)를 옮긴 것.
function finalOf(code: number) {
  return code < 0xac00 || code > 0xd7a3 ? -1 : (code - 0xac00) % 28;
}

function withFinal(text: string, to: number) {
  const last = text.charCodeAt(text.length - 1);
  const from = finalOf(last);
  return from < 0 ? text : text.slice(0, -1) + String.fromCharCode(last - from + to);
}

function rootOf(part: string) {
  if (part.length >= 2) {
    for (const end of ["다", "은", "는"]) if (part.endsWith(end)) return part.slice(0, -1);
  }
  return part && finalOf(part.charCodeAt(part.length - 1)) === 4 ? withFinal(part, 0) : part;
}

function rootsOf(part: string) {
  const roots = new Set([rootOf(part)]);
  if (part.length < 2) {
    if (part && finalOf(part.charCodeAt(0)) === 4) roots.add(withFinal(part, 8)).add(withFinal(part, 27));
    return roots;
  }
  const stem = part.slice(0, -1);
  const stemFinal = finalOf(stem.charCodeAt(stem.length - 1));
  if (part.endsWith("운")) {
    if (stemFinal === 0) roots.add(withFinal(stem, 17));
  } else if (part.endsWith("는")) {
    if (stemFinal === 0) roots.add(withFinal(stem, 8));
  } else if (part.endsWith("은")) {
    if (stemFinal === 0) roots.add(withFinal(stem, 19));
    if (stemFinal === 8) roots.add(withFinal(stem, 7));
  } else if (finalOf(part.charCodeAt(part.length - 1)) === 4) {
    roots.add(withFinal(part, 8)).add(withFinal(part, 27));
  }
  return roots;
}

function meaningFits(typed: string, answer: string) {
  const got = normalizeTyped(typed);
  if (got === normalizeTyped(answer)) return true;
  const plain = answer.replace(/\([^)]*\)/g, "").replace(/(?<![^\s,;])[~～〜]\S*/g, "");
  const parts = plain.split(SEPARATORS).map(normalizeTyped).filter(Boolean);
  if (parts.length > 0 && parts.length <= 6 && madeOfAll(got, parts)) return true;
  const pieces = typed.split(SEPARATORS).map(normalizeTyped).filter(Boolean);
  const roots = new Set(parts.flatMap((p) => [...rootsOf(p)]));
  return (
    pieces.length > 0 &&
    pieces.every(
      (p) => parts.includes(p) || (/[가-힣]/.test(p) && !rootsOf(p).has(p) && [...rootsOf(p)].some((r) => roots.has(r))),
    )
  );
}

function spellingFits(typed: string, answer: string) {
  const bare = (t: string) => t.replace(/^\s*to\s+(?=\S)/i, "");
  return normalizeTyped(bare(typed)) === normalizeTyped(bare(answer));
}

function TypingGame({ game, onExit }: { game: TypingId; onExit: () => void }) {
  const title = GAMES.find((g) => g.id === game)!.title;
  const [words, setWords] = useState(() => shuffle(WORDS).slice(0, ROUND));
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);

  if (index >= words.length) {
    return (
      <div>
        <GameHeader title={title} onExit={onExit} />
        <Result
          big={`${score}/${words.length}`}
          label="맞힌 문제"
          cheer={score === words.length}
          onAgain={() => {
            setWords(shuffle(WORDS).slice(0, ROUND));
            setIndex(0);
            setScore(0);
            setTyped("");
            setChecked(null);
          }}
        />
      </div>
    );
  }

  const w = words[index];
  const prompt = game === "typeMeaning" ? w.word : w.meaning;
  const answer = game === "typeMeaning" ? w.meaning : w.word;
  const submit = () => {
    if (checked !== null || !typed.trim()) return;
    const ok = game === "typeMeaning" ? meaningFits(typed, answer) : spellingFits(typed, answer);
    setChecked(ok);
    if (ok) setScore((v) => v + 1);
  };
  const next = () => {
    setIndex((i) => i + 1);
    setTyped("");
    setChecked(null);
  };

  return (
    <div>
      <GameHeader title={title} progress={`${index + 1} / ${words.length}`} onExit={onExit} />
      <div className="rounded-2xl bg-background p-6 text-center">
        <p lang={game === "typeMeaning" ? "en" : undefined} className="text-3xl font-bold">
          {prompt}
        </p>
      </div>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (checked === null) submit();
          else next();
        }}
      >
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          readOnly={checked !== null}
          autoFocus
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label={game === "typeMeaning" ? "뜻 적기" : "단어 적기"}
          // 스펠링 쓰기는 영어를 적는다 — 일부 폰 자판이 이 값을 보고 언어를 고른다.
          lang={game === "typeSpelling" ? "en" : "ko"}
          placeholder={game === "typeMeaning" ? "뜻" : "단어"}
          className={`min-w-0 flex-1 rounded-2xl border px-4 py-3.5 text-lg font-semibold outline-none ${
            checked === null
              ? "border-transparent bg-background focus:border-primary"
              : checked
                ? "border-[#15803d] bg-[#ecfdf5] text-[#15803d]"
                : "border-highlight bg-[#fef2f2] text-highlight"
          }`}
        />
        <button
          type="submit"
          disabled={checked === null && !typed.trim()}
          data-print-color="" className="shrink-0 rounded-2xl bg-foreground px-5 font-semibold text-background disabled:opacity-40"
        >
          {checked === null ? "확인" : "다음"}
        </button>
      </form>
      <div aria-live="polite" className="mt-3 min-h-6 text-sm">
        {checked === null ? null : checked ? (
          <p className="font-semibold text-[#15803d]">맞았어요</p>
        ) : (
          <p className="font-semibold text-highlight">
            정답은 <span lang={game === "typeSpelling" ? "en" : undefined}>{answer}</span>
          </p>
        )}
      </div>
    </div>
  );
}

type Card = { id: string; text: string; pair: string };

function makeCards(): Card[] {
  const picked = shuffle(WORDS).slice(0, 4);
  return shuffle(
    picked.flatMap((w) => [
      { id: `w-${w.word}`, text: w.word, pair: w.word },
      { id: `m-${w.word}`, text: w.meaning, pair: w.word },
    ]),
  );
}

function MatchGame({ onExit }: { onExit: () => void }) {
  const [cards, setCards] = useState(makeCards);
  const [selected, setSelected] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const started = useRef<number | null>(null);
  const [seconds, setSeconds] = useState<number | null>(null);
  const done = matched.length === cards.length / 2;
  // 짝을 맞춘 카드는 잠겨서 초점이 떨어진다. 그러면 남은 카드 중 첫 장으로 옮긴다(키보드로 이어 하도록).
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = grid.current;
    if (!el || done || !matched.length) return;
    const active = document.activeElement as HTMLButtonElement | null;
    if (active && el.contains(active) && !active.disabled) return;
    if (active && active !== document.body && !el.contains(active)) return;
    el.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
  }, [matched, done]);

  const tap = (card: Card) => {
    if (matched.includes(card.pair) || wrong.length) return;
    if (started.current === null) started.current = nowMs();
    if (selected === null) {
      setSelected(card.id);
      return;
    }
    if (selected === card.id) {
      setSelected(null);
      return;
    }
    const first = cards.find((c) => c.id === selected)!;
    if (first.pair === card.pair) {
      const next = [...matched, card.pair];
      setMatched(next);
      setSelected(null);
      if (next.length === cards.length / 2 && started.current !== null) {
        setSeconds(Math.round((nowMs() - started.current) / 1000));
      }
    } else {
      setMistakes((m) => m + 1);
      setWrong([first.id, card.id]);
      setSelected(null);
      setTimeout(() => setWrong([]), 600);
    }
  };

  const reset = () => {
    setCards(makeCards());
    setSelected(null);
    setMatched([]);
    setMistakes(0);
    setSeconds(null);
    started.current = null;
  };

  return (
    <div>
      <GameHeader title="카드 짝 맞추기" progress={`${matched.length} / ${cards.length / 2}`} onExit={onExit} />
      {done ? (
        // 앱처럼 실수 한 번에 1초를 더한다
        <Result
          big={`${(seconds ?? 0) + mistakes}초`}
          label={mistakes ? `실수 ${mistakes}번(+${mistakes}초)` : "실수 없이"}
          cheer={mistakes === 0}
          onAgain={reset}
        />
      ) : (
        <div ref={grid} className="grid grid-cols-2 gap-2">
          {cards.map((c) => {
            const isMatched = matched.includes(c.pair);
            const isSelected = selected === c.id;
            const isWrong = wrong.includes(c.id);
            return (
              <button
                key={c.id}
                lang={c.id.startsWith("w-") ? "en" : undefined}
                onClick={() => tap(c)}
                disabled={isMatched}
                className={`min-h-20 rounded-2xl border px-3 py-4 font-semibold transition-all ${
                  isMatched
                    ? "border-transparent bg-background/40 text-text-3 opacity-50"
                    : isWrong
                      ? "border-highlight bg-[#fef2f2] text-highlight"
                      : isSelected
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-transparent bg-background hover:bg-primary-soft"
                }`}
              >
                {c.text}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
