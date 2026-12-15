# 패로킷 사이트 (parrokit-support)

외국어 학습 앱 **패로킷(Parrokit)**의 소개·도움말·고객지원 사이트. https://parrokit-support.vercel.app

Next.js 16(App Router) · React 19 · Tailwind CSS v4 · 글꼴 IBM Plex Sans KR(앱과 같음).

## 페이지

| 주소 | 내용 | 글이 있는 곳 |
|---|---|---|
| `/` | 제품 소개(폰 미리보기, 기능, 구독 단계, QR·스토어 단추) | `src/app/page.tsx` |
| `/help`, `/help/[slug]` | 앱 화면 캡처로 따라 하는 단계별 도움말 10개 | `src/app/help/docs.ts`, 캡처 `public/help/` |
| `/support` | 자주 묻는 질문(검색·분류) | `src/app/support/faqs.ts` |
| `/try` | 단어 게임·따라 말하기 체험(서버 호출 없음) | `src/app/try/data.ts` |
| `/community` | 앱 커뮤니티 소개(웹에서 글은 보여 주지 않음) | `src/app/community/page.tsx` |
| `/terms`, `/privacy` | 이용약관·개인정보처리방침(현행), `/…/2026-03-21`은 이전 판 | 각 `page.tsx` |
| `/download` | QR이 가리키는 주소 — 기기를 보고 App Store·Google Play로 보냄 | `src/app/download/route.ts` |

**지우면 안 되는 주소**: `/app-ads.txt`(AdMob 판매자 확인), `/privacy`, `/terms`, `/support` — 앱과 스토어가 가리킨다.

## 글·숫자를 고칠 때

- 앱 기능·숫자(구독 단계, 패롯, 한도 등)는 앱 코드에서 확인하고 쓴다.
- 도움말 캡처를 바꾸면 그 문서의 대표 그림일 때만 `assets/og/help/`의 JPEG(공유 그림용)도 다시 만든다.
- 페이지별 공유 그림은 빌드 때 `src/components/og.tsx`로 그린다. 재료(글꼴 원본·JPEG·앵무새 PNG)는 `assets/og/` — 글꼴은 OFL이라 잘라 쓰지 않는다(`assets/og/OFL.txt`).

## 실행

```bash
npm install
npm run dev            # http://localhost:3000
npm run lint
npm run build && npm run start   # 배포판으로 확인
```

## 배포

GitHub에 푸시하면 Vercel이 배포하도록 연결해 둔다(연결·배포 브랜치는 Vercel 대시보드에서 확인). 커밋할 때 새 파일까지 넣는다 — 특히 `assets/`가 빠지면 공유 그림 빌드가 실패한다. 보안 헤더는 `next.config.ts`에 있다.
