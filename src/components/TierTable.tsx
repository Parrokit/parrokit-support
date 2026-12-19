import { joinDot } from "./joinDots";

// 줄 묶기(groupTierLines)와 형식(LINE)은 tierLines.ts — 그리기 없는 순수 함수라 node 단위 시험이 바로 읽게 옮겼다(485).
import type { TierRow } from "./tierLines";
export { groupTierLines, type TierRow, type TierGroup } from "./tierLines";

export default function TierTable({ rows, parrotLabel }: { rows: TierRow[]; parrotLabel: string }) {
  // 머리는 두 줄: '하루'가 뜻·발음·원문과 예문 두 칸을 덮는다(320 폭에서 '하루 뜻·발음·원문'이 네 줄로 꺾이고 표가 넘쳤다).
  // 칸 사이는 폰에서 좁게. 머리 글은 joinDot으로 '·'가 줄 첫머리에 오지 않게(320에서 '뜻·발음 / ·원문'으로 꺾였다) — '·' 뒤에서 꺾인다.
  const th = "pb-1 pr-2 align-bottom font-semibold sm:pr-3";
  const td = "py-1.5 pr-2 sm:pr-3";
  return (
    // 넓은 칸에서 열이 멀리 퍼지면 줄을 따라 읽기 어려워 표 폭을 32rem에서 멈춘다.
    // @container: 표가 놓인 칸 폭(폰 375의 도움말 팁 상자 안은 253px)을 재어 머리 한 칸을 그 폭에서만 한 줄로(360).
    <div className="@container max-w-lg overflow-x-auto">
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="text-xs text-text-3">
          <tr>
            <th scope="col" rowSpan={2} className={th}>
              <span className="sr-only">단계</span>
            </th>
            <th scope="col" rowSpan={2} className={th}>
              {parrotLabel}
            </th>
            <th scope="col" rowSpan={2} className={th}>
              서버 백업
            </th>
            <th scope="colgroup" colSpan={2} className="pb-0.5 font-semibold">
              하루
            </th>
          </tr>
          <tr>
            {/* 칸이 15rem(240px) 이상이면 한 줄 — 375에서 '뜻·발음· / 원문'으로 꺾여 머리가 세 줄(55px)이었고, 한 줄이면 두 줄(39px)에
                옆 넘침 없음(360). 그보다 좁은 320·큰 글자에선 전처럼 '·' 뒤에서 꺾인다. */}
            <th scope="col" className={`${th} @min-[15rem]:whitespace-nowrap`}>
              {joinDot("뜻·발음·원문")}
            </th>
            <th scope="col" className="pb-1 align-bottom font-semibold">
              예문
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-t border-border/60">
              <th scope="row" className={`whitespace-nowrap font-semibold text-foreground ${td}`}>
                {r.name}
              </th>
              <td className={td}>{r.parrot}</td>
              <td className={td}>{r.backup}</td>
              <td className={td}>{r.fill}</td>
              <td className="py-1.5">{r.example}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
