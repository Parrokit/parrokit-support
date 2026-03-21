"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/support?q=${encodeURIComponent(query)}`);
    }
  };

  const cards = [
    {
      title: "고객지원",
      subtitle: "Support Center",
      description: "자주 묻는 질문과 1:1 문의를 통해 궁금하신 점을 빠르게 해결해 드립니다.",
      href: "/support",
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      )
    },
    {
      title: "이용약관",
      subtitle: "Terms of Service",
      description: "Parrokit 서비스 이용 시 사용자분들이 확인하셔야 할 필수적인 서비스 정책입니다.",
      href: "/terms",
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    {
      title: "개인정보처리방침",
      subtitle: "Privacy Policy",
      description: "이용자의 소중한 개인정보와 서비스 사용 데이터를 안전하게 보호하는 방법입니다.",
      href: "/privacy",
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      )
    }
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative px-6 py-24 md:py-32 overflow-hidden border-b border-border/40">
        {/* Subtle Background Gradients matching logo tones */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[40rem] h-[40rem] bg-brand-primary/10 rounded-full blur-[100px] -z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[30rem] h-[30rem] bg-brand-accent/20 rounded-full blur-[100px] -z-10 pointer-events-none opacity-70" />
        
        <div className="page-container text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass border border-brand-primary/20 text-xs font-bold uppercase tracking-widest text-brand-secondary mb-4 bg-brand-primary/5 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-brand-primary animate-pulse shadow-[0_0_10px_rgba(79,187,245,0.7)]" />
            Parrokit Help Center
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-[1.15]">
            안녕하세요.<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-secondary via-brand-primary to-brand-accent">
              어떻게 도와드릴까요?
            </span>
          </h1>
          
          <p className="max-w-xl mx-auto text-lg text-muted-foreground leading-relaxed font-medium">
            Parrokit 서비스를 보다 원활하게 이용하실 수 있도록<br className="hidden sm:block" />
            꼭 필요한 정보와 고객 지원을 제공합니다.
          </p>

          <div className="max-w-2xl mx-auto pt-8">
            <form onSubmit={handleSearch} className="relative group/search">
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="도움이 필요한 키워드를 검색해 보세요..." 
                className="w-full h-16 pl-8 pr-16 rounded-[1.25rem] bg-background/80 backdrop-blur-md border border-border outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all text-lg font-medium shadow-sm"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-3 text-brand-primary hover:bg-brand-primary/10 rounded-xl transition-all">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Navigation Cards */}
      <section className="section-spacing bg-gradient-to-b from-background to-muted/30">
        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {cards.map((card, i) => (
              <Link 
                key={i} 
                href={card.href}
                className="group p-10 card flex flex-col items-start bg-background shadow-sm hover:shadow-2xl hover:shadow-brand-primary/10 border-border hover:border-brand-primary/30 transition-all duration-300 relative overflow-hidden"
              >
                {/* Decor hover blob */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-brand-primary/10 transition-colors" />

                <div className="w-16 h-16 rounded-[1.25rem] bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                  {card.icon}
                </div>
                
                <h3 className="text-2xl font-black mb-1 text-foreground group-hover:text-brand-primary transition-colors flex flex-col gap-1">
                  <span>{card.title}</span>
                  <span className="text-sm font-bold tracking-wider text-muted-foreground uppercase">{card.subtitle}</span>
                </h3>
                
                <p className="mt-4 text-muted-foreground leading-relaxed font-medium text-sm">
                  {card.description}
                </p>
                
                <div className="mt-8 flex items-center gap-2 font-bold text-brand-primary opacity-0 group-hover:opacity-100 transition-all -translate-x-4 group-hover:translate-x-0">
                  자세히 보기 
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-spacing text-center border-t border-border bg-brand-primary/5 overflow-hidden relative">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        
        <div className="page-container relative z-10">
          <h2 className="text-3xl font-black mb-4">원하는 답변을 찾지 못하셨나요?</h2>
          <p className="text-muted-foreground mb-10 max-w-lg mx-auto leading-relaxed font-medium">
            Parrokit 고객지원팀에 직접 문의를 남겨주시면,<br />
            가장 빠르고 정확하게 안내해 드리겠습니다.
          </p>
          <Link href="/support" className="inline-flex h-14 items-center gap-3 px-10 bg-brand-secondary text-white rounded-[1.25rem] font-bold hover:bg-brand-secondary/90 transition-all active:scale-95 shadow-xl shadow-brand-secondary/20">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            1:1 이메일 문의하기
          </Link>
        </div>
      </section>
    </div>
  );
}



