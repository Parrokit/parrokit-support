import { cloneElement, isValidElement, type ReactNode } from "react";

// '·' 앞에서 줄이 바뀌면 다음 줄이 '·'로 시작했다('구독/·구매' — lang="ko"에선 '·' 앞도 끊는 자리라 CSS로는 못 막음).
// 낱말 잇기표(U+2060, 보이지 않음)를 앞에 붙여 '·' 앞에서만 안 끊기게 한다. 뒤에서는 그대로 끊긴다.
// 브라우저 찾기(Ctrl+F)는 이 표를 건너뛰어 '갱신·해지'로 그대로 찾힌다. 원문(docs·faqs·약관 page.tsx)은 그대로 두고 그릴 때만 바꾼다.
// 띄어 쓴 ' · '(FAQ '하루 15번 · 예문 30번')는 잇기표 대신 앞 띄어쓰기를 줄 안 바뀌는 띄어쓰기(U+00A0)로 바꾼다 —
// 띄어쓰기 뒤에 잇기표를 달면 오히려 '·'가 줄 첫머리로 내려왔다(12-16, 320px).
export const joinDot = (s: string) => s.replace(/(?<=\S)·/g, "⁠·").replace(/ ·/g, " ·");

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
