import { Fragment } from "react";

// 글 속에 그냥 적힌 메일 주소·웹 주소만 눌리게 한다. 글은 그대로 둔다.
// 메일을 먼저 본다 — 'gmail.com'이 웹 주소로 먼저 잡히지 않게.
const PATTERN =
  /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})|((?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:com|co\.kr|kr|net|org|io)(?:\/[^\s,)]*)?)/gi;

export default function Linkify({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(PATTERN)) {
    const at = m.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    const [whole, mail] = m;
    parts.push(
      mail ? (
        <a key={at} href={`mailto:${mail}`} className="font-semibold text-primary underline-offset-2 hover:underline">
          {whole}
        </a>
      ) : (
        <a
          key={at}
          href={whole.startsWith("http") ? whole : `https://${whole}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary underline-offset-2 hover:underline"
        >
          {whole}
        </a>
      ),
    );
    last = at + whole.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}
