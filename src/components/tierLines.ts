// 구독 단계 넷을 견주어 읽게 작은 표로(12-17, 307번). FAQ·도움말 글은 '라이트: 패롯 100 · 서버 백업 10GB · 뜻·발음·원문 하루 15번
// · 예문 하루 30번' 같은 줄 그대로 두고(검색·구조화 데이터·숫자 점검이 그 글을 읽는다) 그릴 때만 표로 바꾼다.
// 칸 이름은 첫 줄에 적힌 말을 그대로 쓴다 — 글이 늘지 않고, 같은 말이 네 줄에 되풀이되지 않는다.
export type TierRow = { name: string; parrot: string; backup: string; fill: string; example: string };

const LINE = /^(라이트|플러스|프로|맥스): ((?:구독 )?패롯) (\d+) · (?:서버 백업 )?(\d+GB) · (?:뜻·발음·원문 )?하루 (\d+번) · (?:예문 하루 )?(\d+번)$/;

// 글 줄들에서 이어진 단계 줄(둘 이상)을 묶는다. 나머지는 글 줄 그대로.
export type TierGroup = { parrotLabel: string; rows: TierRow[]; lines: string[] };
export function groupTierLines(lines: string[]): (string | TierGroup)[] {
  const out: (string | TierGroup)[] = [];
  for (const line of lines) {
    const m = LINE.exec(line);
    const last = out[out.length - 1];
    if (!m) out.push(line);
    else {
      const row = { name: m[1], parrot: m[3], backup: m[4], fill: m[5], example: m[6] };
      if (typeof last === "object") {
        last.rows.push(row);
        last.lines.push(line);
      } else out.push({ parrotLabel: m[2], rows: [row], lines: [line] });
    }
  }
  // 한 줄뿐이면 견줄 것이 없으니 글 줄로 되돌린다.
  return out.flatMap((x) => (typeof x === "object" && x.rows.length < 2 ? x.lines : [x]));
}
