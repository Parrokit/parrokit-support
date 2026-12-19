import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_KR } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import DownloadQR from "@/components/DownloadQR";
import Footer from "@/components/Footer";
import CleanCopy from "@/components/CleanCopy";

// 앱(IBMPlexSansKR)과 같은 글꼴.
const plex = IBM_Plex_Sans_KR({
  // 500은 위 메뉴에만 쓰여서 뺐다. 한글 글꼴은 굵기 하나에 조각 파일이 90여 개라 굵기 수가 곧 CSS·내려받기 양이다.
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-plex",
  display: "swap",
  // 한글 조각에는 subset 이름이 없어 preload를 켜 두면 굵기마다 조각 전부(187개, 약 1.6MB)를 페이지마다 먼저 받았다.
  // 끄면 브라우저가 화면에 실제로 쓰인 글자의 unicode-range 조각만 받는다.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://parrokit-support.vercel.app"),
  title: {
    default: "패로킷 — 좋아하는 영상으로 하는 외국어 공부",
    template: "%s · 패로킷",
  },
  description:
    "영상에 AI 자막을 붙이고, 문장은 따라 말하며, 단어는 게임과 복습으로 익히는 외국어 학습 앱 패로킷(Parrokit)의 소개와 도움말입니다.",
  applicationName: "패로킷",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "패로킷",
  },
  twitter: { card: "summary_large_image" },
  other: {
    "apple-itunes-app": "app-id=6751800510",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0f12" },
  ],
};

const APP_MODE =
  "try{if(/[?&]app=1(&|$)/.test(location.search))sessionStorage.setItem('pk-app','1');if(sessionStorage.getItem('pk-app')==='1')document.documentElement.setAttribute('data-app','')}catch(e){}" +
  // 443 — 처음 # 이동은 바로, 그 뒤 누르기는 부드럽게(globals.css html[data-ready]). 0.3초는 브라우저의 load 때 # 다시 맞추기와 FAQ의 두 그림 뒤 재이동(439)을 지나서.
  "addEventListener('load',function(){setTimeout(function(){document.documentElement.setAttribute('data-ready','')},300)});";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // data-app은 아래 머리 글이 그리기 전에 붙인다(앱 안 웹뷰 표시, 349) — 서버 HTML엔 없으니 html의 속성 차이는 무시한다.
    // data-scroll-behavior="smooth"는 Next에 '쪽을 옮길 때만 부드러운 스크롤을 잠깐 끄라'는 표시(448·449) — 없으면 Link로 옮길 때 새 쪽이
    // 앞 쪽 높이(5349px)에서 맨 위로, 또는 #step-6까지 0.7~1.5초 미끄러졌다. 같은 쪽 안 # 누르기(목차)는 Next가 안 건드려 그대로 부드럽다.
    <html lang="ko" className={`${plex.variable} h-full antialiased`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* 앱이 약관·방침을 앱 안 웹뷰로 열 때 주소 끝에 ?app=1을 붙이면, 앱 제목줄과 겹치는 사이트 머리글·바닥글·판 목록을 숨긴다
            (globals.css html[data-app]). 그 창에서 다른 쪽으로 옮겨도 유지되게 sessionStorage에 남긴다. */}
        <script dangerouslySetInnerHTML={{ __html: APP_MODE }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-primary-fill focus:px-4 focus:py-2 focus:text-white">
          본문으로 건너뛰기
        </a>
        <Navbar qr={<DownloadQR size={112} />} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <CleanCopy />
      </body>
    </html>
  );
}
