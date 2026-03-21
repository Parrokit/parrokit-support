"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, useEffect } from "react";

function SupportContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    setCurrentPage(1);
    setExpandedId(null);
  }, [query]);

  const faqs = [
    { id: 1, category: "이용", q: "로그인이 되지 않아요.", a: "비밀번호 찾기를 통해 재설정하거나 당사 고객센터 이메일로 가입하신 계정 정보를 남겨주시면 빠르게 조치해 드립니다." },
    { id: 2, category: "결제", q: "환불 신청은 어떻게 하나요?", a: "설정 > 구독 관리 메뉴에서 Apple의 환불 규정에 따라 즉시 환불 신청이 가능합니다." },
    { id: 3, category: "오류", q: "앱이 자꾸 종료됩니다.", a: "최신 버전으로 업데이트를 진행하시거나 캐시 데이터를 삭제한 후 기기를 재부팅해 보시길 권장합니다." },
    { id: 4, category: "이용", q: "데이터 백업은 자동으로 되나요?", a: "기본적인 회원정보(코인 등)만 서버에 저장되며, 개별 동영상 정보나 자막 데이터는 기기 로컬 환경에 보관되므로 기기 변경 시 반드시 직접 백업을 진행해 주셔야 합니다." },
    { id: 5, category: "결제", q: "자막 자동 생성 시 코인은 얼마나 차감되나요?", a: "영상 길이를 기준으로 계산되며, 30초당 1코인이 차감됩니다." },
    { id: 6, category: "기능", q: "영어 외에 다른 언어도 쉐도잉 자막이 생성되나요?", a: "현재 영어, 스페인어, 일본어, 중국어 등 전 세계 주요 국가의 자동 번역 및 발음(쉐도잉용) 표기 서비스를 완벽히 지원하고 있습니다." },
    { id: 7, category: "기능", q: "업로드 가능한 동영상 용량과 길이는 얼마인가요?", a: "정확한 AI 발음 추출과 쾌적한 쉐도잉 환경을 위해, 업로드 가능한 동영상 길이는 최대 5분 이내로 제한하고 있습니다." },
    { id: 8, category: "기능", q: "쇼츠(Shorts) 모드는 어떻게 이용하나요?", a: "앱 하단의 네비게이션 바(네비바)에 쇼츠 메뉴가 바로 나와 있습니다. 탭하시면 쇼츠 형태로 영상을 바로 감상하실 수 있습니다." },
    { id: 9, category: "기능", q: "자막 싱크가 아주 미세하게 안 맞아요.", a: "음절 단위로 복잡한 언어의 경우 싱크가 살짝 어긋날 수 있습니다. 이럴 땐 편집창에서 수동으로 조절하실 수 있습니다." },
    { id: 10, category: "기능", q: "자막 구간별 반복 재생은 어떻게 하나요?", a: "해당 영상 시청 중 [반복 재생] 버튼을 누르시면, 현재 구간의 자막이 무한으로 반복되어 확실한 쉐도잉 연습을 도웁니다." },
    { id: 11, category: "이용", q: "새로운 폰으로 바꿨는데 코인은 그대로 유지되나요?", a: "네! 동일한 계정으로 로그인하시면 보유하신 코인 정보는 연동되지만 영상 데이터는 로컬에 있으므로 재설치 전 기기 이전(백업)을 수행하셔야 합니다." },
    { id: 12, category: "오류", q: "영상 업로드 후 로딩 화면에서 멈췄어요.", a: "보통 일시적인 통신 오류일 수 있습니다. 앱을 완전히 종료하신 후 네트워크 연결 상태를 확인하고, 영상을 삭제 후 다시 업로드해 주세요." },
  ];

  const filteredFaqs = query 
    ? faqs.filter(faq => 
        faq.q.toLowerCase().includes(query.toLowerCase()) || 
        faq.a.toLowerCase().includes(query.toLowerCase())
      )
    : faqs;

  const itemsPerPage = 5;
  const totalPages = Math.max(1, Math.ceil(filteredFaqs.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentFaqs = filteredFaqs.slice(startIndex, startIndex + itemsPerPage);

  const toggleAccordion = (id: number) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    setExpandedId(null);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  return (
    <>
      <header className="mb-20 text-center">
        <h1 className="text-5xl font-extrabold mb-4">고객지원 센터</h1>
        <p className="text-xl text-muted-foreground">
          {query ? (
            <span><strong className="text-brand-primary">'{query}'</strong> 검색 결과입니다.</span>
          ) : (
            "도움이 필요하신 내용을 찾아보세요."
          )}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-12 mb-20 items-start">
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">자주 묻는 질문 (FAQ) <span className="text-brand-primary text-base ml-2 bg-brand-primary/10 px-3 py-1 rounded-full">{filteredFaqs.length}건</span></h2>
            {query && (
              <Link href="/support" className="text-sm font-bold text-brand-primary px-3 py-1 bg-brand-primary/10 rounded-full hover:bg-brand-primary/20 transition-colors">
                전체보기
              </Link>
            )}
          </div>
          
          <div className="bg-background rounded-2xl border border-border shadow-sm overflow-hidden">
            {currentFaqs.length > 0 ? (
              <div className="divide-y divide-border">
                {currentFaqs.map((faq) => {
                  const isExpanded = expandedId === faq.id;
                  return (
                    <div key={faq.id} className="transition-all hover:bg-muted/50">
                      <button 
                        onClick={() => toggleAccordion(faq.id)}
                        className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 outline-none"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-bold text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full shrink-0">
                            {faq.category}
                          </span>
                          <span className={`text-lg transition-colors ${isExpanded ? 'font-bold text-brand-primary' : 'font-medium text-foreground'}`}>
                            {faq.q}
                          </span>
                        </div>
                        <svg 
                          className={`w-6 h-6 text-muted-foreground shrink-0 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} 
                          fill="none" 
                          viewBox="0 0 24 24" 
                          stroke="currentColor" 
                          strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      <div 
                        className={`overflow-hidden transition-all duration-300 ease-in-out bg-brand-primary/5 rounded-b-xl ${
                          isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                        }`}
                      >
                        <div className="px-6 py-6 pb-8 border-t border-brand-primary/10">
                          <p className="text-muted-foreground leading-relaxed pl-[4.5rem]">
                            <span className="font-bold text-brand-primary absolute -ml-8 tracking-tighter">A. </span>
                            {faq.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-16 text-center">
                <span className="text-4xl block mb-4">🤔</span>
                <p className="font-bold text-foreground mb-2">일치하는 답변을 찾지 못했어요.</p>
                <p className="text-sm text-muted-foreground leading-relaxed">다른 키워드를 검색하시거나 1:1 문의하기를 이용해 주세요.</p>
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-border disabled:opacity-30 disabled:cursor-not-allowed hover:bg-muted font-bold transition-all"
              >
                ←
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold transition-all ${
                      currentPage === pageNum 
                        ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/20 scale-105' 
                        : 'hover:bg-muted text-muted-foreground'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-border disabled:opacity-30 disabled:cursor-not-allowed hover:bg-muted font-bold transition-all"
              >
                →
              </button>
            </div>
          )}
        </section>

        <section className="sticky top-24">
          <h2 className="text-2xl font-bold mb-8">1:1 문의하기</h2>
          <div className="p-8 rounded-[2rem] bg-brand-primary/5 border border-brand-primary/20 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700 pointer-events-none" />
            
            <p className="mb-8 text-lg font-medium relative z-10 text-foreground">문제가 해결되지 않았나요? 저희 팀에게 직접 문의해 주세요. 최대한 빠르게 24시간 이내에 답변을 드립니다.</p>
            
            <div className="space-y-4 relative z-10">
              <a 
                href="mailto:cnsqodla2056@gmail.com"
                className="flex items-center justify-center gap-3 w-full py-4 bg-brand-primary text-white font-bold rounded-2xl hover:brightness-110 shadow-lg shadow-brand-primary/20 transition-all active:scale-[0.98]"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                이메일로 문의하기
              </a>
              <div className="text-center text-sm font-bold text-brand-primary/70 pt-4 px-2">
                cnsqodla2056@gmail.com
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-background text-foreground py-16 px-6 sm:px-12">
      <div className="max-w-6xl mx-auto">
        <nav className="mb-12">
          <Link href="/" className="text-brand-primary hover:underline font-bold flex items-center gap-2">
            <span>←</span> 도움말 홈으로
          </Link>
        </nav>
        
        <Suspense fallback={<div className="text-center py-20 text-muted-foreground animate-pulse font-bold">FAQ 및 데이터를 불러오는 중...</div>}>
          <SupportContent />
        </Suspense>

        <footer className="mt-24 pt-12 border-t border-border/50 text-center text-sm font-medium text-muted-foreground">
          © 2026 Parrokit team. All rights reserved.
        </footer>
      </div>
    </div>
  );
}

