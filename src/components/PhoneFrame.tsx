// 체험 데모를 앱 화면처럼 보이게 감싸는 폰 틀. 폰으로 볼 때(sm 미만)는 틀 없이 둥근 칸만.
// 인쇄(12-16, 238번): 높이 720px 고정·안쪽 스크롤이면 종이엔 보이는 만큼만 찍혀 게임 목록이 장을 넘어 잘렸고, 그림자는 회색 얼룩으로
// 찍혔다. 인쇄 땐 높이를 내용만큼, 그림자 없이, 틀 바탕이 안 찍혀 혼자 뜨는 '9:41' 줄도 뺀다.
// 화면 높이(12-18, 322): 720px 고정이면 1024×768·1280×800 창에서 틀(744px)이 머리글 아래 남는 높이를 넘어, 게임하며 쪽과 틀을
// 둘 다 내려야 했다. 창 높이 − 7rem(머리글·틀 테두리·숨 쉴 틈)에 맞추고 560~720px 사이로 둔다. 안쪽은 전처럼 틀 안에서 내린다.
// 768~1023(377): 두 폰을 나란히 두려고 340px — 380px 둘(760)이 칸(704)에 안 들어가 위아래로 쌓여 쪽이 2216px였다.
// 가로 폰(높이 500 아래, 461): 틀이 560px 아래로 안 줄어 높이 390 창에서 584px — 틀 안 게임 목록(863px)을 틀 안에서 내리고
// 틀 아래쪽은 쪽을 내려야 보여 두 번 밀었다. 게임 한 판(문제·보기 넷 456px)도 머리글 아래 326px에 안 든다. 그래서 폰(sm 미만)처럼
// 높이를 내용만큼, 안쪽 스크롤 없이 쪽 하나로만 내리고, 꾸밈인 '9:41' 줄(48px)은 뺀다.
export default function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full sm:w-[380px] md:max-lg:w-[340px] sm:rounded-[3.2rem] sm:bg-[#0b0c0e] sm:p-3 sm:shadow-[0_40px_80px_-30px_rgba(0,30,80,0.45)] forced-colors:border print:shadow-none">
      <div className="relative overflow-hidden rounded-[2rem] bg-surface sm:h-[min(720px,max(560px,calc(100svh-7rem)))] sm:rounded-[2.6rem] short:h-auto print:h-auto">
        <div aria-hidden className="hidden h-12 items-center justify-between px-8 text-sm font-semibold sm:flex short:hidden print:!hidden">
          <span>9:41</span>
          <span className="h-7 w-24 rounded-full bg-[#0b0c0e]" />
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-[3px] bg-foreground/80" />
          </span>
        </div>
        <div className="sm:h-[calc(100%-3rem)] sm:overflow-y-auto short:h-auto short:overflow-visible print:h-auto print:overflow-visible">{children}</div>
      </div>
    </div>
  );
}
