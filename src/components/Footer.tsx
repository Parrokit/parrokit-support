import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-background pt-20 pb-12 mt-auto relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-[40rem] h-[20rem] bg-brand-primary/5 rounded-[100%] blur-[80px] -z-10 pointer-events-none" />

      <div className="page-container flex flex-col items-center text-center">
        <Link href="/" className="flex items-center gap-3 text-2xl font-black mb-10 group opacity-80 hover:opacity-100 transition-opacity">
          <Image 
            src="/pa_logo.png" 
            alt="Parrokit Logo" 
            width={32} 
            height={32} 
            className="rounded-[0.6rem] object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
          />
          <span className="group-hover:text-brand-primary transition-colors duration-300">Parrokit</span>
          <span className="text-brand-primary font-bold hidden sm:inline-block">Support</span>
        </Link>
        
        <div className="flex flex-wrap justify-center gap-x-12 gap-y-4 text-sm font-bold text-muted-foreground mb-12">
          <Link href="/support" className="hover:text-brand-primary transition-colors">고객지원</Link>
          <Link href="/terms" className="hover:text-brand-primary transition-colors">이용약관</Link>
          <Link href="/privacy" className="hover:text-brand-primary transition-colors">개인정보처리방침</Link>
          <a href="mailto:cnsqodla2056@gmail.com" className="hover:text-brand-primary transition-colors">이메일 문의</a>
        </div>
        
        <p className="text-sm text-muted-foreground font-medium opacity-50">
          © 2026 Parrokit team. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

