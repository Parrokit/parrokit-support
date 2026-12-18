// 체험용 샘플. 앱의 단어 게임·따라 말하기를 브라우저에서 맛보기만 한다(서버 호출 없음).
export type SampleWord = {
  word: string;
  meaning: string;
  example: string; // 단어가 그대로 들어간 예문
  exampleMeaning: string;
};

export const WORDS: SampleWord[] = [
  { word: "nervous", meaning: "긴장한", example: "I always get nervous before a big interview.", exampleMeaning: "큰 면접 전에는 늘 긴장돼." },
  { word: "schedule", meaning: "일정", example: "Let me check my schedule for tomorrow.", exampleMeaning: "내일 일정 좀 확인해 볼게." },
  { word: "suggestion", meaning: "제안", example: "Thanks for the suggestion, I'll try it.", exampleMeaning: "제안 고마워, 해 볼게." },
  { word: "borrow", meaning: "빌리다", example: "Can I borrow your pen for a second?", exampleMeaning: "펜 잠깐 빌려도 돼?" },
  { word: "honest", meaning: "솔직한", example: "To be honest, I didn't like the ending.", exampleMeaning: "솔직히 말하면 결말이 별로였어." },
  { word: "crowded", meaning: "붐비는", example: "The train was really crowded this morning.", exampleMeaning: "오늘 아침 기차가 정말 붐볐어." },
  { word: "forget", meaning: "잊다", example: "Don't forget to bring your umbrella.", exampleMeaning: "우산 챙기는 거 잊지 마." },
  { word: "delicious", meaning: "맛있는", example: "This soup is delicious!", exampleMeaning: "이 수프 정말 맛있다!" },
];

export type SampleSentence = { text: string; meaning: string; lang: string };

export const SENTENCES: SampleSentence[] = [
  { text: "Can I get a latte, please?", meaning: "라테 한 잔 주시겠어요?", lang: "en-US" },
  { text: "Where were we?", meaning: "우리 어디까지 얘기했더라?", lang: "en-US" },
  { text: "I'll let you know tomorrow.", meaning: "내일 알려 줄게.", lang: "en-US" },
  { text: "It's on the tip of my tongue.", meaning: "말이 혀끝에서 맴돌아.", lang: "en-US" },
];

// 앱의 lib/core/speech/speech_match.dart를 그대로 옮긴 것.
export const SPEECH_PASS_SCORE = 0.8;

function normalizeForMatch(text: string) {
  return text.toLowerCase().replace(/[\s\p{P}\p{S}]/gu, "");
}

function commonLength(a: string[], b: string[]) {
  let previous = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const current = new Array<number>(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      current[j] = a[i - 1] === b[j - 1] ? previous[j - 1] + 1 : Math.max(previous[j], current[j - 1]);
    }
    previous = current;
  }
  return previous[b.length];
}

export function speechMatchScore(target: string, heard: string) {
  const a = Array.from(normalizeForMatch(target));
  const b = Array.from(normalizeForMatch(heard));
  if (a.length === 0 || b.length === 0) return 0;
  const coverage = commonLength(a, b) / a.length;
  const allowed = a.length * 1.5 + 2;
  const penalty = b.length <= allowed ? 1 : allowed / b.length;
  return coverage * penalty;
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// 소리가 안 나면 false(읽기 기능이 아예 없을 때) 또는 onFail(목소리가 없어 읽기가 실패했을 때)로 알린다 —
// 전엔 둘째 경우가 아무 일 없이 끝나 '듣고 고르기'를 할 수 없었다(12-16).
export function speak(text: string, lang = "en-US", onFail?: () => void) {
  const synth = typeof window === "undefined" ? undefined : window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === "undefined") return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.9;
  // 다른 소리로 끊긴 것(canceled·interrupted)은 실패가 아니다.
  u.onerror = (e) => {
    if (e.error !== "canceled" && e.error !== "interrupted") onFail?.();
  };
  synth.speak(u);
  return true;
}
