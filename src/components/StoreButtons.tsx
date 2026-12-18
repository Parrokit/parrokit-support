import { APP_STORE_URL, PLAY_STORE_URL } from "./site";

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
      <path d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.02-1.5-2.62-1.7-3.19-1.72-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.54 2.67-.39 6.62 1.1 8.79.73 1.06 1.6 2.25 2.74 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.08 2.65-2.14.84-1.23 1.18-2.42 1.2-2.48-.03-.01-2.3-.88-2.32-3.5ZM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.65-1.05 1.68-.92 2.67.97.08 1.96-.49 2.56-1.22Z" />
    </svg>
  );
}

function PlayMark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
      <path fill="#34a853" d="M3.6 2.3 13.4 12l-9.8 9.7c-.35-.2-.6-.6-.6-1.1V3.4c0-.5.25-.9.6-1.1Z" />
      <path fill="#fbbc04" d="m16.7 8.7-3.3 3.3 3.3 3.3 3.7-2.1c.8-.5.8-1.7 0-2.2l-3.7-2.3Z" />
      <path fill="#4285f4" d="M3.6 21.7c.3.2.8.2 1.2 0l11.9-6.4-3.3-3.3-9.8 9.7Z" />
      <path fill="#ea4335" d="M3.6 2.3 13.4 12l3.3-3.3L4.8 2.3c-.4-.2-.9-.2-1.2 0Z" />
    </svg>
  );
}

const base =
  "inline-flex items-center gap-3 rounded-2xl bg-foreground text-background px-5 py-3 transition-transform hover:-translate-y-0.5 focus-visible:-translate-y-0.5 forced-colors:border";

export default function StoreButtons({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <a href={APP_STORE_URL} data-print-color="" className={base} aria-label="App Store에서 패로킷 받기">
        <AppleMark />
        <span className="flex flex-col leading-tight text-left">
          <span className="text-[0.6875rem] opacity-80">App Store에서</span>
          <span className="text-base font-semibold">다운로드</span>
        </span>
      </a>
      <a href={PLAY_STORE_URL} data-print-color="" className={base} aria-label="Google Play에서 패로킷 받기">
        <PlayMark />
        <span className="flex flex-col leading-tight text-left">
          <span className="text-[0.6875rem] opacity-80">Google Play에서</span>
          <span className="text-base font-semibold">다운로드</span>
        </span>
      </a>
    </div>
  );
}
