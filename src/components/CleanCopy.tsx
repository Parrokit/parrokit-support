"use client";

import { useEffect } from "react";

// 화면 글의 '·' 앞 잇기표(U+2060)와 ' ·' 앞 붙임 띄어쓰기(U+00A0)는 줄바꿈만을 위한 것이라(joinDots), 복사할 때 걷어 낸다.
// 그대로 두면 붙여 넣은 글이 FAQ 검색·다른 앱 검색에서 원문과 안 맞았다(12-16: '패롯·크래커'를 복사해 검색하면 0개).
const clean = (s: string) => s.replace(/⁠/g, "").replace(/ |&nbsp;/g, " ");

export default function CleanCopy() {
  useEffect(() => {
    const onCopy = (e: ClipboardEvent) => {
      const sel = document.getSelection();
      // 입력칸 안에서 고른 글은 getSelection()에 안 잡혀(빈 글) 그대로 둔다.
      if (!sel || sel.isCollapsed || !e.clipboardData) return;
      const text = sel.toString();
      if (!/[⁠ ]/.test(text)) return;
      const box = document.createElement("div");
      for (let i = 0; i < sel.rangeCount; i++) box.appendChild(sel.getRangeAt(i).cloneContents());
      e.clipboardData.setData("text/plain", clean(text));
      // 표 안에서 고르면 조각이 <thead>·<tr>부터라 <table>이 빠진다 — 브라우저 기본 복사처럼 감싸야 시트에 칸대로 붙는다(309).
      const html = /^\s*<(thead|tbody|tfoot|tr|th|td)[\s>]/i.test(box.innerHTML) ? `<table>${box.innerHTML}</table>` : box.innerHTML;
      e.clipboardData.setData("text/html", clean(html));
      e.preventDefault();
    };
    document.addEventListener("copy", onCopy);
    return () => document.removeEventListener("copy", onCopy);
  }, []);
  return null;
}
