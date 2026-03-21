"use client";

import Link from "next/link";
import { useState } from "react";

const Article = ({ num, title, children }: { num: string; title: string; children: React.ReactNode }) => (
  <section className="scroll-mt-24 border-b border-border/50 pb-12 mb-12 last:border-0 last:mb-0 last:pb-0">
    <h2 className="text-2xl font-bold mb-6 flex items-center gap-4 text-foreground">
      <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center text-base font-bold font-mono">
        {num}
      </span>
      {title}
    </h2>
    <div className="pl-14 text-muted-foreground font-medium leading-relaxed space-y-6">
      {children}
    </div>
  </section>
);

export default function TermsPage() {
  const versions = [
    { date: "2026.03.21", label: "현재 시행 중 (2026.03.21)" },
  ];
  
  const [currentVersion, setCurrentVersion] = useState(versions[0].date);

  return (
    <div className="min-h-screen bg-background text-foreground py-16 px-6 sm:px-12">
      <div className="max-w-4xl mx-auto">
        <nav className="mb-12 flex justify-between items-center">
          <Link href="/" className="text-brand-primary hover:underline font-bold flex items-center gap-2">
            <span>←</span> 도움말 홈으로
          </Link>
          
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">버전 선택:</span>
            <select 
              className="bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-primary/20"
              value={currentVersion}
              onChange={(e) => setCurrentVersion(e.target.value)}
            >
              {versions.map(v => (
                <option key={v.date} value={v.date}>{v.label}</option>
              ))}
            </select>
          </div>
        </nav>
        
        <header className="mb-16 border-b border-border/50 pb-12">
          <h1 className="text-4xl lg:text-5xl font-black mb-6 tracking-tight text-foreground">이용약관</h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">
            환영합니다! 여러분의 효율적인 어학 학습과 영상 시청을 돕는 Parrokit의 원활한 서비스 제공을 위해 필수적인 약관을 안내해 드립니다.
          </p>
        </header>

        <article className="max-w-none">
          
          <Article num="01" title="제1조 (목적)">
            <p>본 약관은 Parrokit(이하 “회사”)가 제공하는 미디어 분석 및 어학 쉐도잉(Shadowing) 서비스의 이용 조건 및 절차, 회사와 회원 간의 권리, 의무, 책임사항 및 기타 필요한 사항을 규정함을 목적으로 합니다.</p>
          </Article>

          <Article num="02" title="제2조 (용어의 정의)">
            <p>이 약관에서 사용하는 주요 용어의 정의는 다음과 같습니다.</p>
            <ul className="list-disc list-outside ml-4 space-y-3 text-foreground/80">
              <li><strong>서비스:</strong> 회원이 업로드한 영상에서 단순 번역을 넘어 "발음" 텍스트까지 포함된 자막을 자동 생성해 주고, 자막별 단위 반복 시청, 쇼츠(Shorts) 모드 등을 통해 쉐도잉 어학 학습을 돕는 당사의 모바일 앱 및 제반 서비스를 의미합니다.</li>
              <li><strong>회원:</strong> 본 약관에 동의하고 회사와 서비스 이용계약을 체결하여 회사가 제공하는 서비스를 이용하는 고객을 뜻합니다.</li>
              <li><strong>코인(재화):</strong> 영상의 지능형 자막 생성(번역 및 발음 처리) 서비스를 이용하기 위해 앱 내에서 결제 및 차감되는 가상의 화폐를 의미합니다.</li>
            </ul>
          </Article>

          <Article num="03" title="제3조 (서비스의 내용 및 제공)">
            <p>회사는 회원에게 아래와 같은 핵심 서비스를 제공합니다.</p>
            <ol className="list-decimal list-outside ml-4 space-y-4 text-foreground/80">
              <li className="space-y-1">
                <strong className="text-brand-primary">스마트 자막 생성 및 쉐도잉 지원</strong>
                <p className="text-muted-foreground">사용자가 업로드한 영상에 대해 원문, 번역문뿐 아니라 사용자의 실질적인 발성 연습(쉐도잉)을 돕는 <span className="underline font-bold text-foreground">발음 기호/텍스트를 자동으로 생성·동기화</span>하여 제공합니다.</p>
              </li>
              <li className="space-y-1">
                <strong>자막별 반복 학습 (라이브러리)</strong>
                <p className="text-muted-foreground">생성된 영상 데이터를 '라이브러리' 메뉴에 저장하고, 특정 자막 구간(문장 단위 등)만을 무한 반복하여 청취 및 따라 말하기 연습을 할 수 있는 플레이어를 제공합니다.</p>
              </li>
              <li className="space-y-1">
                <strong>쇼츠(Shorts) 시청 모드</strong>
                <p className="text-muted-foreground">사용자가 업로드한 긴 동영상이나 짧은 클립을 세로형 숏폼(Shorts) 인터페이스 환경에서 빠르고 끊김 없이 스와이프하며 즐길 수 있는 부가 기능을 지원합니다.</p>
              </li>
            </ol>
          </Article>

          <Article num="04" title="제4조 (유료 결제 및 코인 정책)">
            <p>자막의 지능형 분석 및 생성은 막대한 컴퓨팅 처리 비용이 발생하므로 사용자에게는 ‘코인’ 차감 방식의 유료 정책이 적용됩니다.</p>
            <ol className="list-decimal list-outside ml-4 space-y-2 text-foreground/80">
              <li>회원은 App Store가 제공하는 인앱 결제(In-App Purchase) 방식을 통해 코인을 충전할 수 있습니다.</li>
              <li>동영상 길이나 난이도에 따라 자막 변환 시 차감되는 코인의 양이 달라질 수 있으며, 차감 전 앱 내 화면을 통해 명시적으로 동의를 얻습니다.</li>
              <li>코인 구매 후 아직 사용하지 않은 잔여 코인에 대한 청약철회 및 환불은 Apple App Store의 결제 정책과 관련 전자상거래법에 의거하여 처리됩니다.</li>
            </ol>
          </Article>

          <Article num="05" title="제5조 (사용자 콘텐츠 및 저작권 의무)">
            <div className="p-6 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-200 dark:border-amber-900/50 space-y-4">
              <h3 className="text-lg font-black text-amber-700 dark:text-amber-500">주의: 영상 업로드 약관</h3>
              <p className="text-sm font-medium">사용자가 자막 생성을 위해 앱 플랫폼에 업로드하는 모든 영상물(이하 “사용자 콘텐츠”)에 대한 저작권 기반 책임은 회원 본인에게 있습니다.</p>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-2 text-sm text-amber-900/70 dark:text-amber-200/60 font-medium">
                <li>타인의 저작권, 초상권, 상표권 등 지적재산권을 침해하는 내용의 영상 업로드는 금지됩니다.</li>
                <li>음란물, 폭력물, 불법 정보 등을 업로드하여 자동 변환을 시도할 경우 계정이 즉시 제한될 수 있습니다.</li>
                <li>회사는 자막 생성 처리를 위해서만 사용자 콘텐츠를 임시적으로 처리하며, 처리 완료 후 회사 서버에 영상 원본을 영구 보관하지 않습니다.</li>
              </ul>
            </div>
          </Article>

          <Article num="06" title="제6조 (서비스의 중단 및 책임제한)">
            <ol className="list-decimal list-outside ml-4 space-y-3 text-foreground/80">
              <li>회사는 컴퓨터 등 정보통신설비의 보수점검, 교체 및 고장, 통신두절 또는 AI 모델 서버의 과부하 등 운영상 불가피한 사유가 발생한 경우 서비스 제공을 일시적으로 중단할 수 있습니다.</li>
              <li>회사는 무료로 제공되는 서비스의 일부 또는 전부 기능을 회사의 정책 및 운영 필요상 수정, 중단, 변경할 수 있으며 이에 대해 법령에 특별한 규정이 없는 한 회원에게 별도의 보상을 하지 않습니다.</li>
              <li>회원이 업로드한 영상 원본 또는 변환된 자막을 회원의 디바이스 내에서 스스로 삭제 및 분실한 경우, 회사는 이를 복구해 줄 의무가 없습니다.</li>
            </ol>
          </Article>

          <Article num="07" title="제7조 (계약해지 및 이용제한)">
            <p>회원은 언제든지 설정 메뉴 또는 고객센터를 통하여 이용계약 해지(회원탈퇴)를 신청할 수 있으며, 회사는 법령 등이 정하는 바에 따라 이를 즉시 처리하여야 합니다. 단, 회원이 본 약관의 의무(제5조 등)를 위반하는 경우 회사는 사전 통보 후 서비스 이용을 제한하거나 계약을 해지할 수 있습니다.</p>
          </Article>

          <footer className="pt-24 pb-12 text-center border-t border-border/50 mt-16">
            <div className="inline-block p-10 bg-background border border-border shadow-sm rounded-3xl">
              <p className="text-xs font-bold text-brand-primary mb-3 uppercase tracking-[0.2em]">Effective Date</p>
              <p className="text-3xl font-black text-foreground">{currentVersion}</p>
            </div>
            <p className="mt-8 text-sm text-brand-secondary font-medium italic">© 2026 Parrokit team. All rights reserved.</p>
          </footer>
        </article>
      </div>
    </div>
  );
}

