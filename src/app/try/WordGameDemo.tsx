"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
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

// 게임 그림 — 앱 고르기 칸(_GameTile)의 앞 그림(word_game_picker_sheet.dart의 Material 아이콘)을 뜻대로 따라 그린 선 그림(12-17, 256번).
// 빈칸 short_text·뜻 고르기 checklist·듣고 hearing·OX rule·짝 style(카드 겹침)·뜻 쓰기 edit_note·스펠링 keyboard_alt.
const GAME_ICON: Record<GameId, React.ReactNode> = {
  cloze: <path d="M4 9h16M4 15h9" />,
  meaning: <path d="m3 7 2 2 4-4M3 17l2 2 4-4M13 7h8M13 17h8" />,
  listen: <path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0M15.5 8.5a3 3 0 1 0-6 0v1.5a2 2 0 0 1 0 4" />,
  ox: <path d="m3 7 2 2 4-4M14 7h7M4 15l4 4m0-4-4 4M14 17h7" />,
  match: (
    <>
      <rect x="9" y="8" width="11" height="13" rx="2" />
      <path d="M5 16V5a2 2 0 0 1 2-2h8" />
    </>
  ),
  typeMeaning: <path d="M4 6h11M4 11h8M4 16h5M13 20l.8-3.2 6-6a1.5 1.5 0 0 1 2.2 2.2l-6 6z" />,
  typeSpelling: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" />
    </>
  ),
};

const ROUND = 5;

// 앱은 고르기·쓰기·짝 맞추기 모두 틀린(헷갈린) 단어를 오늘 복습으로 당기고(word_game_play_sheet.dart onWrong → bringForward),
// 틀린 것이 있을 때만 결과에 그 말을 적는다(다 맞히면 '모두 맞혔어요!'). 체험도 틀린 것이 있을 때만, 세 꼴 모두에 같은 한 줄(12-16, 196번).
const WRONG_SPOKEN = "짝이 아니에요"; // 앱 wordMatchWrongSpoken
const WRONG_NOTE = "앱에서는 틀린 단어가 오늘 복습에 올라와요.";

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
        // 보기는 앱 wordGameTrueFalseChoices('맞아요'·'아니에요') 그대로, 차례도 그대로(12-17, 252번). 전엔 'O'·'X'였다.
        return { word: w, prompt: w.word, sub: shown, options: ["맞아요", "아니에요"], answer: right ? "맞아요" : "아니에요" };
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
            {/* 앱 _GameTile처럼 앞에 게임 그림(파랑), 끝에 › — 글은 그대로(256번). */}
            <button
              onClick={() => onPick(g.id)}
              className="flex w-full items-center gap-4 rounded-2xl bg-background p-4 text-left transition-colors hover:bg-primary-soft"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0 text-primary">
                {GAME_ICON[g.id]}
              </svg>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{g.title}</span>
                {/* 320에선 '단어 카드와 뜻 카드를 / 짝지어요.'처럼 끝 낱말 하나가 떨어졌다 — 두 줄짜리라 pretty로는 안 고쳐져 balance(470).
                    balance만 두면 '단어 카드와 뜻 / 카드를'로 '뜻 카드'가 갈려, 두 카드 이름은 nbsp로 묶는다(글자는 그대로). */}
                <span className="mt-0.5 block text-balance text-sm text-text-2">{g.description.replace(/(단어|뜻) 카드/g, "$1\u00a0카드")}</span>
              </span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0 text-text-2">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// 게임 끝 화면: 앵무새와 큰 숫자. 다 맞히면 앵무새가 한 번 통통 뛴다.
// spoken: 점수 칸 이름을 앱(_resultTitle)처럼 말로 — '8/10'은 화면 읽기가 날짜('8월 10일')로 읽을 수 있다(12-16, 241번).
// rows·onRetryWrong(12-17, 250번): 앱 WordGameResultView처럼 틀린 문제를 줄마다 '문제 → 정답'(정답은 파란 글, 폭 절반까지)으로
// 되짚고, '틀린 N문제 다시'로 틀린 것만 다시 푼다. 그때 '다시 하기'(새 판)는 테두리 단추로 아래에.
type RecapRow = { key: string; left: React.ReactNode; right: React.ReactNode };
function Result({
  big,
  label,
  note,
  cheer,
  onAgain,
  spoken,
  rows = [],
  onRetryWrong,
}: {
  big: string;
  label: string;
  note?: string;
  cheer: boolean;
  onAgain: () => void;
  spoken?: string;
  rows?: RecapRow[];
  onRetryWrong?: () => void;
}) {
  const retry = rows.length > 0 && onRetryWrong;
  // 결과가 뜨면 점수 칸으로 초점(화면 읽기가 점수를 읽고, 다음 Tab이 '다시 하기').
  const box = useFocusWhen<HTMLDivElement>(true);
  // 초점을 받는 칸이 이름 없는 div면 안의 글 전부('… 다시 하기')가 이름이 되어, 다음 Tab의 '다시 하기'를 두 번 읽었다.
  // 점수·이름표로 이름을, 덧말로 설명을 단 묶음으로 둔다(12-16).
  const id = useId();
  return (
    <div
      ref={box}
      tabIndex={-1}
      role="group"
      aria-label={spoken}
      aria-labelledby={spoken ? undefined : `${id}-big ${id}-label`}
      aria-describedby={note ? `${id}-note` : undefined}
      className="flex flex-col items-center rounded-2xl py-6 text-center focus-visible:rounded-2xl"
    >
      <Image src="/parrot.webp" alt="" width={120} height={126} sizes="120px" className={cheer ? "animate-bounce [animation-iteration-count:2] motion-reduce:animate-none" : ""} />
      <p id={`${id}-big`} className="mt-4 text-5xl font-bold tabular-nums tracking-tight text-primary">
        {big}
      </p>
      <p id={`${id}-label`} className="mt-1 text-sm font-semibold text-text-2">
        {label}
      </p>
      {note ? (
        <p id={`${id}-note`} className="mt-4 text-sm text-text-2">
          {note}
        </p>
      ) : null}
      {rows.length ? (
        <ul className="mt-4 w-full space-y-1.5 text-left text-sm">
          {rows.map((r) => (
            <li key={r.key} className="flex items-baseline gap-3 rounded-xl bg-background px-4 py-2.5">
              <span className="min-w-0 flex-1">{r.left}</span>
              <span className="max-w-[50%] text-right font-semibold text-primary">{r.right}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {retry ? (
        <div className="mt-6 flex w-full flex-col gap-2">
          <button
            onClick={onRetryWrong}
            data-print-color="" className="rounded-full bg-primary-fill px-6 py-3 font-semibold text-white hover:bg-primary-fill-pressed"
          >
            틀린 {rows.length}문제 다시
          </button>
          <button onClick={onAgain} className="rounded-full border border-border px-6 py-3 font-semibold hover:bg-primary-soft hover:text-primary forced-colors:border-[ButtonBorder]">
            다시 하기
          </button>
        </div>
      ) : (
        <button
          onClick={onAgain}
          data-print-color="" className="mt-6 rounded-full bg-primary-fill px-6 py-3 font-semibold text-white hover:bg-primary-fill-pressed"
        >
          다시 하기
        </button>
      )}
    </div>
  );
}

// 맞음·틀림 그림 — 앱 check_circle·cancel(초록·빨강)을 따른 것(12-17, 248번). 색으로만 가르면 빨강·초록을 못 가리는 사람에겐
// 정답과 고른 오답이 같아 보였다. 고대비에서도 남도록 채우지 않고 선으로만 그린다.
function ResultMark({ ok, className = "" }: { ok: boolean; className?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`shrink-0 ${ok ? "text-success" : "text-danger"} ${className}`}>
      <circle cx="12" cy="12" r="9.5" />
      {ok ? <path d="m8 12.5 2.8 2.8 5.7-5.8" /> : <path d="m9 9 6 6m0-6-6 6" />}
    </svg>
  );
}

// 답한 뒤의 '듣기' — 앱 WordGameSay(tooltip '듣기', volume_up): 빈칸 문제는 채운 예문, 나머지는 단어를 들려준다(12-17, 251번).
// 소리 내 읽기가 없는 브라우저면 두지 않는다(답한 뒤에만 그려져 서버 그림과 어긋나지 않는다).
function SayButton({ text }: { text: string }) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return (
    <button
      type="button"
      onClick={() => speak(text, "en-US")}
      aria-label="듣기"
      title="듣기"
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary hover:bg-primary-fill hover:text-white"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
      </svg>
    </button>
  );
}

function spokenProgress(progress?: string) {
  const parts = progress?.split(" / ");
  return parts?.length === 2 ? `${parts[1]} 중 ${parts[0]}` : null;
}

// progressId·live: 짝 맞추기처럼 진행이 화면의 'n / 6'으로만 바뀌는 게임에서, 그 글을 알림 칸·카드 설명으로 쓴다(새 글 없이).
function GameHeader({ title, progress, onExit, progressId, live }: { title: string; progress?: string; onExit: () => void; progressId?: string; live?: boolean }) {
  return (
    // 한 줄에 셋(82 + 가장 긴 이름 108 + 48 + 간격 24 = 262px)이 안 들어가는 폭(320px 화면 = 240px)에선 두 줄로 —
    // 위엔 '← 게임 고르기'와 진행, 아래엔 게임 이름. 전엔 셋이 저마다 두 줄로 꺾였다(12-16).
    <div className="@container mb-6">
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 @min-[16.5rem]:grid-cols-[auto_1fr_auto]">
        <button onClick={onExit} className="justify-self-start whitespace-nowrap text-sm font-semibold text-text-2 hover:text-foreground">
          ← 게임 고르기
        </button>
        <p className="col-span-2 row-start-2 whitespace-nowrap text-center font-bold @min-[16.5rem]:col-span-1 @min-[16.5rem]:col-start-2 @min-[16.5rem]:row-start-1">
          {title}
        </p>
        <p id={progressId} aria-live={live ? "polite" : undefined} className="min-w-12 whitespace-nowrap text-right text-sm font-semibold text-text-2">
          {/* 화면 읽기에는 앱(wordGameProgressSpoken)처럼 '10 중 3'으로 — '3 / 10'은 '3 슬래시 10'이나 날짜로 읽힌다(241번). */}
          {spokenProgress(progress) ? (
            <>
              <span aria-hidden>{progress}</span>
              <span className="sr-only">{spokenProgress(progress)}</span>
            </>
          ) : (
            progress
          )}
        </p>
      </div>
    </div>
  );
}

function ChoiceGame({ game, onExit }: { game: ChoiceId; onExit: () => void }) {
  const title = GAMES.find((g) => g.id === game)!.title;
  const [questions, setQuestions] = useState(() => makeQuestions(game));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<Question[]>([]);
  // 이 기기에서 소리 내 읽기가 안 되면(기능 없음·목소리 없음) '듣고 고르기'도 단어를 글로 보여 준다 — 안 그러면 풀 수가 없다.
  const [noVoice, setNoVoice] = useState(false);
  const done = index >= questions.length;
  // 문제가 바뀔 때마다(처음 포함) 문제 칸으로 초점 — '다음'을 누르면 그 단추가 사라지기 때문.
  const questionBox = useFocusWhen<HTMLDivElement>(!done, index);
  const feedbackId = useId();
  // 듣고 고르기는 앱처럼(SpeakControls autoPlay) 문제가 뜨면 단어를 스스로 읽는다(251번). 게임·'다음'을 누른 직후라 브라우저가
  // 소리를 막지 않는다. 막히거나 목소리가 없어도 여기선 조용히 넘기고, '소리 듣기'를 누를 때 알린다(그때 글로 보인다).
  const listenWord = game === "listen" && !done ? questions[index].word.word : null;
  useEffect(() => {
    if (listenWord) speak(listenWord, "en-US");
  }, [listenWord, index, questions]);

  if (done) {
    return (
      <div>
        <GameHeader title={title} onExit={onExit} />
        <Result
          big={`${score}/${questions.length}`}
          // 다 맞히면 앱 결과 덧말('모두 맞혔어요!')로 — 이름표 자리를 바꿀 뿐 글은 안 는다(12-17, 249번).
          label={score === questions.length ? "모두 맞혔어요!" : "맞힌 문제"}
          spoken={`${questions.length}문제 중 ${score}개 맞혔어요`}
          note={score < questions.length ? WRONG_NOTE : undefined}
          cheer={score === questions.length}
          // 앱 rows: 빈칸은 (채운 예문, 단어), 나머지는 (단어, 뜻) — 듣기는 reveal(단어), OX는 recap(단어, 뜻).
          rows={missed.map((m) => ({
            key: m.word.word,
            left: <span lang="en">{game === "cloze" ? m.word.example : m.word.word}</span>,
            right: game === "cloze" ? <span lang="en">{m.word.word}</span> : m.word.meaning,
          }))}
          // 앱 _retryWrong: 틀린 것만, 보기 자리는 섞어서(방금 본 정답 자리를 기억해 고르지 않게).
          onRetryWrong={() => {
            setQuestions(missed.map((m) => ({ ...m, options: game === "ox" ? m.options : shuffle(m.options) })));
            setMissed([]);
            setIndex(0);
            setScore(0);
            setPicked(null);
          }}
          onAgain={() => {
            setQuestions(makeQuestions(game));
            setMissed([]);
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
    else setMissed((m) => [...m, q]);
  };
  const next = () => {
    setPicked(null);
    setIndex((i) => i + 1);
  };

  return (
    <div>
      <GameHeader title={title} progress={`${index + 1} / ${questions.length}`} onExit={onExit} />
      {/* 문제 칸(tabIndex -1, 역할 없음)과 바로 뒤 보기 칸의 순서를 .claude/qa/gamedom.mjs의 GRID가 쓴다(436) — 사이에 요소를 끼우면 도구가 보기를 못 찾는다. */}
      <div ref={questionBox} tabIndex={-1} className="rounded-2xl bg-background p-6 text-center focus-visible:rounded-2xl">
        {game === "listen" ? (
          <>
            <button
              onClick={() => {
                if (!speak(q.word.word, "en-US", () => setNoVoice(true))) setNoVoice(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-5 py-3 font-semibold text-primary"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
              </svg>
              소리 듣기
            </button>
            {/* 답한 뒤엔 앱 reveal처럼 들은 단어를 보인다(12-17, 253번). 자리는 처음부터 잡아 둔다 — 답할 때 단어 줄이 새로 생겨
                보기·'다음'이 52px 밀렸다가 다음 문제에서 되올라갔다(앱도 minHeight로 미리 잡는다, 254번). 답하기 전엔 빈칸 글자만
                두고 화면 읽기에선 숨긴다(답이 새지 않게). */}
            <p lang="en" aria-hidden={noVoice || picked !== null ? undefined : true} className="mt-4 text-3xl font-bold">
              {noVoice || picked !== null ? q.word.word : "\u00a0"}
            </p>
          </>
        ) : game === "cloze" && picked !== null ? (
          // 앱 reveal(예문 전체)처럼 답한 뒤엔 빈칸을 채운 예문으로 — 채운 단어는 빈칸이 있던 자리라 파랗게(253번).
          <p lang="en" className="text-lg font-bold sm:text-xl">
            {q.word.example.split(new RegExp(`\\b(${q.word.word})\\b`, "i")).map((part, i) =>
              i % 2 === 1 ? (
                <span key={i} className="text-primary">
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </p>
        ) : (
          <p lang="en" className={`font-bold ${game === "cloze" ? "text-lg sm:text-xl" : "text-3xl"}`}>{q.prompt}</p>
        )}
        {q.sub ? <p className={`mt-3 ${game === "ox" ? "text-2xl font-bold text-primary" : "text-text-2"}`}>{q.sub}</p> : null}
      </div>

      {/* OX도 앱(_ChoiceTile 목록)처럼 보기를 한 줄씩 — 두 칸으로 나눴을 땐 320px에서 귀퉁이 ✓가 '아니에요'에 겹쳤다(252번). */}
      <div className="mt-4 grid gap-2">
        {q.options.map((o) => {
          const isAnswer = picked !== null && o === q.answer;
          const isWrongPick = picked === o && o !== q.answer;
          return (
            <button
              key={o}
              lang={game === "cloze" ? "en" : undefined}
              onClick={() => choose(o)}
              disabled={picked !== null}
              data-result={isAnswer ? "correct" : isWrongPick ? "wrong" : undefined}
              // 앱 _ChoiceTile처럼: 글은 본문색 그대로, 정답·고른 오답은 옅은 바탕·테두리에 오른쪽 ✓·✗, 나머지 보기는 옅게(248번).
              // 전엔 글까지 초록·빨강으로 칠했다.
              className={`relative flex items-center gap-2 rounded-2xl border px-4 py-4 font-semibold transition-colors ${
                isAnswer
                  ? "border-success bg-success-soft"
                  : isWrongPick
                    ? "border-danger bg-danger-soft"
                    : picked !== null
                      ? "border-transparent bg-background text-text-2"
                      : "border-transparent bg-background hover:bg-primary-soft"
              } text-left`}
            >
              <span className="flex-1">{o}</span>
              {isAnswer || isWrongPick ? <ResultMark ok={isAnswer} /> : null}
              {/* 정답·고른 오답은 색으로만 보인다 — 화면 읽기에는 앱(wordGameChoiceCorrectSpoken·WrongSpoken)처럼 말로(241번). */}
              {isAnswer ? <span lang="ko" className="sr-only">, 정답</span> : isWrongPick ? <span lang="ko" className="sr-only">, 틀린 답</span> : null}
            </button>
          );
        })}
      </div>

      {/* 알림 칸은 늘 두고 안만 바꾼다(새로 생긴 칸은 화면 읽기 프로그램이 놓친다). */}
      <div aria-live="polite">
        {picked ? (
          <div className="mt-5 flex items-center justify-between gap-4">
            <p id={feedbackId} className={`font-semibold ${picked === q.answer ? "text-success" : "text-danger"}`}>
              {/* OX는 앱 wrongNote·rightNote처럼: '정답은 아니에요'는 말이 안 돼 틀리면 '맞는 짝이에요'·'뜻은 X', 틀린 짝을 맞혔으면
                  '뜻은 X'를 덧붙인다. 단어는 위 문제 칸에 있으니 '단어 · 뜻' 덧줄은 OX에선 뺀다(같은 말 두 번)(252번). */}
              {picked === q.answer ? (
                "맞았어요"
              ) : game === "ox" ? (
                q.answer === "맞아요" ? "맞는 짝이에요" : `뜻은 ${q.word.meaning}`
              ) : (
                <>
                  정답은 <span lang={game === "cloze" ? "en" : undefined}>{q.answer}</span>
                </>
              )}
              {/* 전엔 모든 게임에 '단어 · 뜻' 덧줄을 붙였다 — 단어는 문제 칸(답한 뒤 채운 예문·들은 단어)에, 뜻은 ✓ 보기나 예문 해석에
                  이미 있어 같은 말 두 번이라 뺐다(앱 답 줄도 '맞았어요!'·'정답은 X'뿐). OX의 틀린 짝만 제 뜻을 덧붙인다(253번).
                  앞에 빈칸 글자 — 여백(ml)만이면 화면 읽기·'다음' 설명이 붙여 읽는다. */}
              {game === "ox" && picked === q.answer && q.answer === "아니에요" ? (
                <span className="ml-1.5 font-normal text-text-2"> 뜻은 {q.word.meaning}</span>
              ) : null}
            </p>
            {/* 보기 단추가 비활성으로 바뀌면 초점이 사라지므로 '다음'으로 옮긴다. 초점이 옮겨지면 화면 읽기가 위 알림을
                끊고 '다음, 단추'만 읽을 수 있어, 결과 글을 이 단추의 설명으로 이어 둔다(12-16). */}
            {game === "listen" ? null : <SayButton text={game === "cloze" ? q.word.example : q.word.word} />}
            <button autoFocus aria-describedby={feedbackId} onClick={next} data-print-color="" className="shrink-0 rounded-full bg-foreground px-5 py-2.5 font-semibold text-background">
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

// 틀린 답에 '거의 맞았어요'를 붙일지 — 앱 typedAnswerIsClose(12-16, 243번): 글자 하나가 다르거나·빠졌거나·더 있거나,
// 이웃한 두 글자가 뒤바뀌었다. 4글자보다 짧은 정답은 안 본다(cat과 cut). 맞은 것으로 치지는 않는다.
const CLOSE_MIN_LENGTH = 4;
function typedIsClose(typed: string, answer: string) {
  const a = [...normalizeTyped(typed)];
  const b = [...normalizeTyped(answer)];
  if (b.length < CLOSE_MIN_LENGTH) return false;
  if (a.length === b.length) {
    const differ = a.flatMap((c, i) => (c !== b[i] ? [i] : []));
    if (differ.length === 1) return true;
    return differ.length === 2 && differ[1] === differ[0] + 1 && a[differ[0]] === b[differ[1]] && a[differ[1]] === b[differ[0]];
  }
  const [longer, shorter] = a.length > b.length ? [a, b] : [b, a];
  let skipped = false;
  for (let i = 0, j = 0; i < longer.length; i++) {
    if (j < shorter.length && longer[i] === shorter[j]) j++;
    else if (skipped) return false;
    else skipped = true;
  }
  return true;
}

// 정답에서 짚을 글자의 자리 — 앱 missedAnswerLetters·_missedIn: 두 글에 차례대로 같이 든 글자(가장 길게)를 맞게 적은 것으로
// 치고 정답의 나머지를 돌려준다. 맞게 적은 글자가 절반도 안 되면(다른 말) 짚지 않는다. 체험 단어는 낱뜻 하나·덧말 없음이라
// 앱의 낱뜻 차례 바꾸기·덧말 빼기는 옮기지 않았다.
const IGNORED_IN_TYPED = /[\s\p{P}\p{S}\u0300-\u036f]/u;
const foldLetter = (c: string) => c.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
function missedLetters(typed: string, answer: string) {
  const want = [...answer].flatMap((c, at) => (IGNORED_IN_TYPED.test(c) ? [] : [[at, foldLetter(c)] as const]));
  const got = [...typed].filter((c) => !IGNORED_IN_TYPED.test(c)).map(foldLetter);
  const n = want.length, m = got.length;
  if (n > 80 || m > 80) return new Set<number>();
  const same = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      same[i][j] = want[i][1] === got[j] ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
  const missed = new Set<number>();
  for (let i = 0, j = 0; i < n; ) {
    if (j < m && want[i][1] === got[j]) {
      i++;
      j++;
    } else if (j < m && same[i][j + 1] > same[i + 1][j]) j++;
    else missed.add(want[i++][0]);
  }
  return same[0][0] * 2 < n ? new Set<number>() : missed;
}

// 첫 글자 힌트 — 앱 firstLetterHint·firstLetterHintSpoken(244번): 첫 글자만 두고 나머지는 '·'로 가린다. 띄어쓰기·부호는 그대로
// (몇 낱말·몇 글자인지 보인다). 적을 글자가 하나뿐이면 힌트가 없다. 화면 읽기에는 가린 표를 하나씩 읽지 않게 말로.
function firstLetterHint(answer: string) {
  let letters = 0;
  let out = "";
  for (const c of answer.trim()) {
    const code = c.codePointAt(0)!;
    if (code >= 0x300 && code <= 0x36f) {
      if (letters === 1) out += c;
    } else if (IGNORED_IN_TYPED.test(c)) out += c;
    else out += letters++ === 0 ? c : "·";
  }
  return letters < 2 ? "" : out.replace(/\s+/g, " ").replace(/ (?=[,;、，；])/g, "").trim();
}
function firstLetterHintSpoken(answer: string) {
  const letters = [...answer.trim()].filter((c) => !IGNORED_IN_TYPED.test(c));
  return letters.length < 2 ? "" : `첫 글자 ${letters[0]}, 모두 ${letters.length}글자`;
}

function TypingGame({ game, onExit }: { game: TypingId; onExit: () => void }) {
  const title = GAMES.find((g) => g.id === game)!.title;
  const [words, setWords] = useState(() => shuffle(WORDS).slice(0, ROUND));
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  // 틀렸을 때만 쓰는 매김 덧정보(앱 typing_sheet의 close·missed).
  const [close, setClose] = useState(false);
  const [missed, setMissed] = useState<Set<number>>(() => new Set());
  const [hinted, setHinted] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [wrongWords, setWrongWords] = useState<SampleWord[]>([]);

  if (index >= words.length) {
    return (
      <div>
        <GameHeader title={title} onExit={onExit} />
        <Result
          big={`${score}/${words.length}`}
          label={score === words.length ? "모두 맞혔어요!" : "맞힌 문제"}
          spoken={`${words.length}문제 중 ${score}개 맞혔어요`}
          note={score < words.length ? WRONG_NOTE : undefined}
          cheer={score === words.length}
          // 앱 rows (문제 글, 정답): 뜻 그대로 쓰기는 (단어, 뜻), 스펠링 쓰기는 (뜻, 단어).
          rows={wrongWords.map((m) => ({
            key: m.word,
            left: game === "typeMeaning" ? <span lang="en">{m.word}</span> : m.meaning,
            right: game === "typeMeaning" ? m.meaning : <span lang="en">{m.word}</span>,
          }))}
          onRetryWrong={() => {
            setWords(wrongWords);
            setWrongWords([]);
            setIndex(0);
            setScore(0);
            setTyped("");
            setChecked(null);
          }}
          onAgain={() => {
            setWords(shuffle(WORDS).slice(0, ROUND));
            setWrongWords([]);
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
    setClose(!ok && typedIsClose(typed, answer));
    setMissed(ok ? new Set() : missedLetters(typed, answer));
    if (ok) setScore((v) => v + 1);
    else setWrongWords((m) => [...m, w]);
  };
  // 앱 _giveUp: 매기기 전에만, 정답을 보이고 틀린 것으로 센다. 누른 단추가 사라지니 초점은 입력칸으로(Enter면 '다음').
  const giveUp = () => {
    if (checked !== null) return;
    setChecked(false);
    setClose(false);
    setMissed(new Set());
    setWrongWords((m) => [...m, w]);
    input.current?.focus();
  };
  const next = () => {
    setIndex((i) => i + 1);
    setTyped("");
    setChecked(null);
    setHinted(false);
  };
  const hint = firstLetterHint(answer);

  return (
    <div>
      <GameHeader title={title} progress={`${index + 1} / ${words.length}`} onExit={onExit} />
      <div className="rounded-2xl bg-background p-6 text-center">
        <p lang={game === "typeMeaning" ? "en" : undefined} className="text-3xl font-bold">
          {prompt}
        </p>
        {/* 앱처럼 문제 아래 파란 글로, 글자 사이를 띄워. 화면 읽기에는 아래 알림 칸이 말로 읽는다. */}
        {hinted && hint ? (
          <p aria-hidden lang={game === "typeSpelling" ? "en" : undefined} className="mt-2 text-xl font-semibold tracking-[0.2em] text-primary">
            {hint}
          </p>
        ) : null}
      </div>
      <form
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (checked === null) submit();
          else next();
        }}
      >
        <div className="relative">
          <input
            ref={input}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            readOnly={checked !== null}
            data-result={checked === null ? undefined : checked ? "correct" : "wrong"}
            autoFocus
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            // 앱 입력칸은 자리 글(inputHint '뜻을 적어요'·'단어를 적어요')을 화면 읽기가 이름으로 읽는다. 이름은 앱 말 그대로,
            // 보이는 자리 글은 짧게('뜻'·'단어') 둔다 — 글을 늘리지 않으려고(12-16, 202번).
            aria-label={game === "typeMeaning" ? "뜻을 적어요" : "단어를 적어요"}
            // 스펠링 쓰기는 영어를 적는다 — 일부 폰 자판이 이 값을 보고 언어를 고른다.
            lang={game === "typeSpelling" ? "en" : "ko"}
            placeholder={game === "typeMeaning" ? "뜻" : "단어"}
            // 앱처럼 입력칸은 한 줄을 다 쓰고 단추는 아랫줄(244번) — 전엔 '확인'과 한 줄이었고, 입력칸의 제 너비(20자 ≈ 229px)가
            // 최소 너비로 잡혀 320px에서 판이 40px 밀려 w-0을 줬었다(192번). 오른쪽은 첫 글자 단추 자리.
            // 초점 링은 틈 없이 테두리에 붙여 한 줄로(413) — 틈을 두면 1px 테두리와 2px 링이 겹줄로 보였고, 매긴 뒤엔(초점이 칸에 남는다)
            // 빨강·초록 테두리 밖에 파란 링이 둘렸다. 링 색도 그때의 테두리 색을 따른다. 매긴 칸은 읽기 전용이라 깜빡이는 커서를 감춘다.
            className={`w-full rounded-2xl border py-3.5 pl-4 text-lg font-semibold focus-visible:outline-offset-0 ${(checked === null && hint) || checked !== null ? "pr-14" : "pr-4"} ${
              checked === null
                ? "border-transparent bg-background focus:border-primary contrast-more:not-focus:border-border"
                : checked
                  ? "border-success bg-success-soft caret-transparent outline-success"
                  : "border-danger bg-danger-soft caret-transparent outline-danger"
            }`}
          />
          {/* 매긴 뒤엔 전구 자리에 앱 suffixIcon처럼 ✓·✗(248번). 맞음·틀림 말은 아래 알림 칸이 한다. */}
          {checked !== null ? <ResultMark ok={checked} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" /> : null}
          {checked === null && hint ? (
            // 앱 입력칸 끝의 전구(tooltip '첫 글자 보기'). 한 번 보면 켜진 전구로 잠긴다 — 잠긴 단추에서 초점이 떨어지지 않게 입력칸으로.
            <button
              type="button"
              onClick={() => {
                setHinted(true);
                input.current?.focus();
              }}
              disabled={hinted}
              aria-label="첫 글자 보기"
              title="첫 글자 보기"
              className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-text-2 hover:bg-primary-soft hover:text-primary disabled:text-primary disabled:hover:bg-transparent"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path
                  d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"
                  fill={hinted ? "currentColor" : "none"}
                  fillOpacity={0.25}
                />
                <path d="M9 18h6M10 22h4" />
              </svg>
            </button>
          ) : null}
        </div>
        {/* 앱처럼 매기기 전엔 '모르겠어요'(3분의 1)와 '확인'(3분의 2), 매긴 뒤엔 '다음'만. */}
        <div className="mt-2 flex gap-2">
          {checked === null ? (
            <button
              type="button"
              onClick={giveUp}
              className="flex-1 whitespace-nowrap rounded-2xl border border-border px-2 py-3 font-semibold text-text-2 hover:bg-primary-soft hover:text-primary forced-colors:border-[ButtonBorder]"
            >
              모르겠어요
            </button>
          ) : null}
          <button
            type="submit"
            disabled={checked === null && !typed.trim()}
            data-print-color="" className="flex-[2] rounded-2xl bg-foreground py-3 font-semibold text-background disabled:opacity-40"
          >
            {checked === null ? "확인" : "다음"}
          </button>
        </div>
      </form>
      <div className="mt-3 flex items-start gap-2">
      <div aria-live="polite" className="min-h-6 flex-1 self-center text-sm">
        {checked === null ? (
          hinted && hint ? <p className="sr-only">{firstLetterHintSpoken(answer)}</p> : null
        ) : checked ? (
          <p className="font-semibold text-success">맞았어요</p>
        ) : (
          <p className="font-semibold text-danger">
            {/* 앱 _feedbackText·wordGameMarkedAnswerSpans: 한 글자 차이면 '거의 맞았어요 · ', 정답에서 틀린 글자는 굵게+옅은 빨강
                바탕(글자는 본문색 — 옅은 빨강 위 빨간 글자는 흐리다), 화면 읽기엔 '틀린 글자 a, b'(243번). */}
            {close ? "거의 맞았어요 · " : null}정답은{" "}
            <span lang={game === "typeSpelling" ? "en" : undefined}>
              {[...answer].map((c, i) =>
                missed.has(i) ? (
                  <span key={i} className="rounded-[3px] bg-danger/20 font-extrabold text-foreground forced-colors:bg-[Mark] forced-colors:text-[MarkText]">
                    {c}
                  </span>
                ) : (
                  c
                ),
              )}
            </span>
            {missed.size ? (
              <span className="sr-only">
                {` · 틀린 글자 ${[...answer].filter((_, i) => missed.has(i)).join(", ")}`}
              </span>
            ) : null}
          </p>
        )}
      </div>
      {/* 앱 쓰기 게임도 매긴 뒤 단어를 들려주는 '듣기'를 둔다(say = 단어). 알림 칸 밖에 둬 알림이 단추 이름까지 읽지 않게. */}
      {checked !== null ? <SayButton text={w.word} /> : null}
      </div>
    </div>
  );
}

type Card = { id: string; text: string; pair: string };

// 앱(word_game.dart wordMatchPairCount, word_game_match_sheet.dart 3열)과 같게 6짝·3열 — 전엔 4짝·2열이었다(12-16).
const MATCH_PAIRS = 6;

function makeCards(): Card[] {
  const picked = shuffle(WORDS).slice(0, MATCH_PAIRS);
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
  const progressId = useId();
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
  // 고르기 화면에서 이 게임을 누르거나 '다시 하기'를 누르면 그 단추가 사라져 초점이 body로 떨어졌다(다른 게임은 문제 칸·입력칸으로
  // 옮긴다). 카드를 새로 깔 때마다 첫 카드로 옮긴다.
  useEffect(() => {
    grid.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [cards]);
  // 앱(word_game_match_sheet.dart)처럼 판을 깐 때부터 초를 센다 — 전엔 첫 카드를 누른 때부터라 앱보다 적게 나왔다(12-16, 197번).
  useEffect(() => {
    started.current = nowMs();
  }, [cards]);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 화면 읽기에만 들리는 말(아래 sr-only 칸). 맞추면 비워 지난 '짝이 아니에요'가 남아 읽히지 않게 한다.
  const [said, setSaid] = useState("");

  // 앱 _tap과 같은 규칙(197번): 틀린 짝이 빨갛게 보이는 동안에도 바로 다음 카드를 고를 수 있고(전엔 0.6초 막혔다),
  // 같은 쪽(단어·단어, 뜻·뜻)을 이어 누르면 고른 카드만 바뀐다 — 전엔 이것도 실수로 세어 1초를 더했다.
  const tap = (card: Card) => {
    if (matched.includes(card.pair)) return;
    if (selected === null) {
      setSelected(card.id);
      setWrong([]);
      return;
    }
    if (selected === card.id) {
      setSelected(null);
      return;
    }
    const first = cards.find((c) => c.id === selected)!;
    if (first.id.startsWith("w-") === card.id.startsWith("w-")) {
      setSelected(card.id);
      return;
    }
    if (first.pair === card.pair) {
      const next = [...matched, card.pair];
      setMatched(next);
      setSelected(null);
      setSaid("");
      if (next.length === cards.length / 2 && started.current !== null) {
        // 앱은 Duration.inSeconds(버림)로 센다.
        setSeconds(Math.floor((nowMs() - started.current) / 1000));
      }
    } else {
      setMistakes((m) => m + 1);
      setWrong([first.id, card.id]);
      setSaid((s) => (s === WRONG_SPOKEN ? `${WRONG_SPOKEN}\u00a0` : WRONG_SPOKEN));
      setSelected(null);
      // 앱 wordMatchWrongFlash 700ms. 앞 깜빡임이 새 틀린 짝을 일찍 지우지 않게 앞 것을 끈다.
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
      wrongTimer.current = setTimeout(() => setWrong([]), 700);
    }
  };

  const reset = () => {
    setCards(makeCards());
    setSelected(null);
    setMatched([]);
    setMistakes(0);
    setSeconds(null);
    setSaid("");
    started.current = null;
  };

  return (
    <div>
      <GameHeader title="카드 짝 맞추기" progress={`${matched.length} / ${cards.length / 2}`} onExit={onExit} progressId={progressId} live />
      {/* 틀린 짝은 빨간 깜빡임으로만 보여 화면 읽기엔 아무 말이 없었다(12-16, 240번). 앱(wordMatchWrongSpoken)처럼 '짝이 아니에요'를
          들려준다 — 화면에는 안 보인다. 맞춘 짝은 위 'n / 6'이 이미 알려서 따로 말하지 않는다. 같은 말이 이어지면 다시 읽도록
          끝에 빈칸 하나를 넣었다 뺐다 한다. */}
      {done ? null : (
        <p aria-live="polite" className="sr-only">
          {said}
        </p>
      )}
      {done ? (
        // 앱처럼 실수 한 번에 1초를 더한다
        <Result
          big={`${(seconds ?? 0) + mistakes}초`}
          label={mistakes ? `실수 ${mistakes}번(+${mistakes}초)` : "실수 없이"}
          // 화면 읽기엔 앱이 끝에 읽어 주는 말('6쌍을 모두 맞췄어요. 실수 2번(+2초) · 12초')처럼(249번).
          spoken={`${MATCH_PAIRS}쌍을 모두 맞췄어요. ${mistakes ? `실수 ${mistakes}번(+${mistakes}초)` : "실수 없이"} · ${(seconds ?? 0) + mistakes}초`}
          note={mistakes ? WRONG_NOTE : undefined}
          cheer={mistakes === 0}
          onAgain={reset}
        />
      ) : (
        <div ref={grid} className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(max(3.5rem,calc((100%_-_1rem)/3)),1fr))]">
          {/* 앱처럼 3열 — 다만 한 칸이 3.5rem보다 좁아지면(320 폭에 브라우저 글자를 키운 때) 2열로. 3열 그대로면 '솔직/한'·'crowde/d'처럼
              낱말이 중간에서 쪼개졌다(340). 기본 글자에선 320 폭도 3열 그대로. */}
          {cards.map((c) => {
            const isMatched = matched.includes(c.pair);
            const isSelected = selected === c.id;
            const isWrong = wrong.includes(c.id);
            const isWord = c.id.startsWith("w-");
            return (
              <button
                key={c.id}
                lang={isWord ? "en" : undefined}
                onClick={() => tap(c)}
                disabled={isMatched}
                // 고른 카드는 파란 테두리로만 보였다 — 화면 읽기에도 '눌림'으로 알린다. .claude/qa/gamedom.mjs가 이 속성으로 카드 칸을 찾는다(436).
                aria-pressed={isSelected}
                data-result={isWrong ? "wrong" : undefined}
                // 짝을 맞추면 초점이 남은 첫 카드로 옮겨져 위 'n / 6' 알림이 끊길 수 있다 — 한 쌍이라도 맞춘 뒤엔
                // 카드마다 진행을 설명으로 붙여, 옮겨 간 카드에서도 '1 / 6'이 들리게 한다.
                aria-describedby={matched.length ? progressId : undefined}
                // 앱처럼 단어 카드는 굵게, 뜻 카드는 보통 굵기로 — 어느 쪽 카드인지 보인다.
                className={`min-h-16 rounded-2xl border px-1.5 py-3 text-sm [overflow-wrap:anywhere] transition-all ${isWord ? "font-bold [container-type:inline-size]" : "font-normal"} ${
                  isMatched
                    ? "border-transparent bg-background/40 text-text-3 opacity-50"
                    : isWrong
                      ? "border-danger bg-danger-soft text-danger"
                      : isSelected
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-transparent bg-background hover:bg-primary-soft"
                }`}
              >
                {/* 긴 단어는 앱(_fittedCardStyle)처럼 카드 폭에 맞게 글자를 줄인다 — 320px 폭 3열에서 suggestion이 'suggesti/on'으로 끊겼다.
                    굵은 영문 한 글자 ≈ 0.53em(잰 값 0.51), m·w는 ≈ 0.85em — 0.55로 여유를 두고 m·w는 따로 센다: 평균으로만 세면 글자를 키운 때
                    'crowde/d'처럼 마지막 글자가 넘어갔다(340). */}
                {isWord ? (
                  <span style={{ fontSize: `min(0.875rem, ${(100 / [...c.text].reduce((em, ch) => em + (/[mwMW]/.test(ch) ? 0.85 : 0.55), 0)).toFixed(1)}cqi)` }}>{c.text}</span>
                ) : (
                  c.text
                )}
                {/* 맞춘 카드는 옅어질 뿐이라 화면 읽기엔 '흐리게'만 들렸다 — 앱(wordMatchDoneSpoken)처럼 '짝지음'을 덧붙인다(12-17, 255번). */}
                {isMatched ? (
                  <span lang="ko" className="sr-only">
                    , 짝지음
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
