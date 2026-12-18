import { Fragment } from "react";
import { joinDot } from "./joinDots";
import { CONTACT_EMAIL, contactMailto } from "./site";

// 글 속에 그냥 적힌 메일 주소·웹 주소만 눌리게 한다. 평소에도 옅은 밑줄을 둔다 — 링크 파랑과 둘레 회색 글의 밝기 대비가
// 1.03:1(밝은)·1.51:1(다크)이라 색만으로는 구별이 안 됐다(12-16, 231번, WCAG 1.4.1 G183은 3:1). 글은 그대로 두고, '·' 앞 줄바꿈만 막는다(joinDots).
// 메일을 먼저 본다 — 'gmail.com'이 웹 주소로 먼저 잡히지 않게.
const PATTERN =
  /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})|((?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:com|co\.kr|kr|net|org|io)(?:\/[^\s,)]*)?)/gi;

export default function Linkify({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(PATTERN)) {
    const at = m.index ?? 0;
    if (at > last) parts.push(joinDot(text.slice(last, at)));
    const [whole, mail] = m;
    parts.push(
      mail ? (
        <a key={at} href={mail === CONTACT_EMAIL ? contactMailto() : `mailto:${mail}`} className="font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary">
          {whole}
        </a>
      ) : (
        <a
          key={at}
          href={whole.startsWith("http") ? whole : `https://${whole}`}
          // 같은 창으로 연다(12-16, 230번). 사이트의 다른 바깥 링크(스토어·방침의 신고 기관)는 모두 같은 창인데 이것만
          // 새 창이었고, 화면 읽기에 '새 창'이라는 알림도 없었다. 돌아오기는 뒤로 가기로(검색어·칩은 주소에 남는다, 205·206번).
          className="font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
        >
          {whole}
        </a>
      ),
    );
    last = at + whole.length;
  }
  if (last < text.length) parts.push(joinDot(text.slice(last)));
  return <Fragment>{parts}</Fragment>;
}
