// 체험 데모를 앱 화면처럼 보이게 감싸는 폰 틀. 폰으로 볼 때(sm 미만)는 틀 없이 둥근 칸만.
export default function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full sm:w-[380px] sm:rounded-[3.2rem] sm:bg-[#0b0c0e] sm:p-3 sm:shadow-[0_40px_80px_-30px_rgba(0,30,80,0.45)] forced-colors:border">
      <div className="relative overflow-hidden rounded-[2rem] bg-surface sm:h-[720px] sm:rounded-[2.6rem]">
        <div aria-hidden className="hidden h-12 items-center justify-between px-8 text-sm font-semibold sm:flex">
          <span>9:41</span>
          <span className="h-7 w-24 rounded-full bg-[#0b0c0e]" />
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-[3px] bg-foreground/80" />
          </span>
        </div>
        <div className="sm:h-[calc(100%-3rem)] sm:overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
