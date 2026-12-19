import { cloneElement, isValidElement, type ReactNode } from "react";

// '·' 앞에서 줄이 바뀌면 다음 줄이 '·'로 시작했다('구독/·구매' — lang="ko"에선 '·' 앞도 끊는 자리라 CSS로는 못 막음).
// 낱말 잇기표(U+2060, 보이지 않음)를 앞에 붙여 '·' 앞에서만 안 끊기게 한다. 뒤에서는 그대로 끊긴다.
// 브라우저 찾기(Ctrl+F)는 이 표를 건너뛰어 '갱신·해지'로 그대로 찾힌다. 원문(docs·faqs·약관 page.tsx)은 그대로 두고 그릴 때만 바꾼다.
// 띄어 쓴 ' · '(FAQ '하루 15번 · 예문 30번')는 잇기표 대신 앞 띄어쓰기를 줄 안 바뀌는 띄어쓰기(U+00A0)로 바꾼다 —
// 띄어쓰기 뒤에 잇기표를 달면 오히려 '·'가 줄 첫머리로 내려왔다(12-16, 320px).
// 앱 화면에 나오는 두 낱말 이름('내 문장'·'구매 복원' 등)은 줄 끝에서 둘로 갈리지 않게 띄어쓰기를 nbsp로(373, 앱 lib 화면 글에서 확인한 것만).
// 375에서 FAQ·도움말·약관에 11곳, 1280 도움말 목록에 1곳이 '구매 / 복원'처럼 갈렸다. 안 들어가면 body overflow-wrap:anywhere로 꺾인다.
// .claude/qa/namesplit.mjs의 NAMES와 같은 목록.
const APP_NAMES = ["내 문장", "내 단어", "내 영상", "구매 복원", "오늘 복습", "단어 게임", "따라 말하기", "구독 관리", "자동 자막", "단어 시험지",
  "커뮤니티 약속", "공유 문장", "서버 백업", "구독 패롯", "뜻 고르기", "듣고 고르기", "카드 짝 맞추기", "예문 빈칸 채우기", "스펠링 쓰기",
  "뜻 그대로 쓰기", "OX 퀴즈", "인증 메일 재전송", "앱 정보", "광고 제거", "패롯 충전",
  // 스토어 이름도 한 덩어리로(440) — 1280 FAQ 해지 답·375 약관에서 'Google / Play'·'App / Store'가 줄 끝에서 갈렸다(3곳).
  "Google Play", "App Store"];
const NAME_RE = new RegExp([...APP_NAMES].sort((x, y) => y.length - x.length).join("|"), "g");
// 앱 경로('더보기 > 상품 > '구독'', '아이폰은 설정 > 맨 위 내 이름 > 구독')는 '>' 뒤에서만 줄이 바뀌게 한다(452).
// 전엔 375 해지 답에서 '맨 위 / 내 이름'처럼 한 단계 안에서, 또는 '>'가 줄 첫머리로 갈렸다. 글자는 그대로 — 한 단계 안의 띄어쓰기와
// '>' 앞 띄어쓰기만 nbsp로. 첫 단계는 '…은/는/면' 같은 말·쉼표·글 처음 뒤부터, 끝 단계는 따옴표를 닫을 때·쉼표·마침표·
// 조사로 끝나는 낱말(…에서·…을)까지. 도움말 단계 글·팁도 이 함수를 거친다.
const SEP = " > ";
const LEAD_END = /(?:[은는면고나도]|,)$/; // 이 낱말 뒤부터 첫 단계('…도'는 453 — '단어도 보관함 > …')
const LEAD_WORDS = new Set(["먼저", "바로", "다시", "꼭"]); // 이 말도 첫 단계에 안 넣는다(453 — '먼저 더보기 > …')
const TAIL_END = /(?:에서|을|를|에|도|로)$/; // 끝 단계가 이 낱말에서 끝남
function joinPath(s: string) {
  if (!s.includes(SEP)) return s;
  const segs = s.split(SEP);
  const headWords = segs[0].split(" ");
  let k = headWords.length - 1;
  while (k > 0 && !LEAD_END.test(headWords[k - 1]) && !LEAD_WORDS.has(headWords[k - 1])) k--;
  const before = headWords.slice(0, k).join(" ");
  const first = headWords.slice(k).join("\u00a0");
  const tail = segs[segs.length - 1];
  let end: number;
  if (tail.startsWith("'")) {
    end = tail.indexOf("'", 1) + 1; // 닫는 따옴표까지
    if (end === 0) end = tail.length;
  } else {
    const words = tail.split(" ");
    let n = 0;
    for (; n < words.length; n++) if (/[,.]$/.test(words[n]) || TAIL_END.test(words[n])) break;
    end = words.slice(0, Math.min(n + 1, words.length)).join(" ").length;
  }
  const last = tail.slice(0, end).replaceAll(" ", "\u00a0");
  const after = tail.slice(end);
  const middle = segs.slice(1, -1).map((m) => m.replaceAll(" ", "\u00a0"));
  return `${before}${before ? " " : ""}${[first, ...middle, last].join("\u00a0> ")}${after}`;
}
// 한 글에 경로가 여럿이면(해지 답: '더보기 > …에서 하거나, 아이폰은 설정 > …') 쉼표·문장마다 나눠 본다.
const joinPaths = (s: string) => s.split(/(?<=[,.?!] )/).map(joinPath).join("");
export const joinDot = (s: string) => joinPaths(s).replace(/(?<=\S)·/g, "⁠·").replace(/ ·/g, " ·").replace(NAME_RE, (n) => n.replaceAll(" ", "\u00a0"));

// 글 조각(문자열)만 바꾼다. 태그(<p>·<li>…) 안은 따라 들어가고, 컴포넌트(Table·Link) 안은 건드리지 않는다.
export function joinDots(node: ReactNode): ReactNode {
  if (typeof node === "string") return joinDot(node);
  if (Array.isArray(node)) return node.map(joinDots);
  if (isValidElement<{ children?: ReactNode }>(node) && typeof node.type === "string" && node.props.children !== undefined) {
    const kids = node.props.children;
    return Array.isArray(kids) ? cloneElement(node, undefined, ...kids.map(joinDots)) : cloneElement(node, undefined, joinDots(kids));
  }
  return node;
}
