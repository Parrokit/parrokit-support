import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/70 backdrop-blur-xl border-b border-border/60 transition-all">
      <div className="page-container h-[4.5rem] flex items-center justify-between">
        <Link href="/" className="text-2xl font-black tracking-tighter flex items-center gap-3 group">
          <Image 
            src="/pa_logo.png" 
            alt="Parrokit Logo" 
            width={32} 
            height={32} 
            className="rounded-[0.6rem] object-cover shadow-sm group-hover:scale-105 group-hover:shadow-[0_0_15px_rgba(79,187,245,0.4)] transition-all duration-300"
          />

          <span className="group-hover:text-brand-primary transition-colors duration-300">Parrokit</span>
          <span className="text-brand-primary font-bold hidden sm:inline-block">Support</span>
        </Link>
        
        <div className="flex items-center gap-6 sm:gap-10 text-sm font-bold text-muted-foreground tracking-wide">
          <Link href="/support" className="hover:text-brand-primary transition-colors">고객지원</Link>
          <Link href="/terms" className="hover:text-brand-primary transition-colors">이용약관</Link>
          <Link href="/privacy" className="hover:text-brand-primary transition-colors">개인정보처리방침</Link>
        </div>
      </div>
    </nav>
  );
}

