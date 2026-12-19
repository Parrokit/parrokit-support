// '제3조 (개인정보의 보유 및 이용 기간)'을 번호와 제목으로 나눠, 제목이 둘째 줄로 가면 '제3조' 밑이 아니라 제목 첫 글자에
// 맞춰 선다(361). 번호 칸 폭을 고정하면 1280 옆 목차가 16줄→18줄로 늘어 번호 뒤에 바로 붙인다(줄 수 그대로).
// 띄어쓰기는 번호 칸 안에 남겨 화면 읽기·복사엔 '제3조 (…)' 그대로.
export default function TocLabel({ label }: { label: string }) {
  const m = /^(제\d+조) (.+)$/.exec(label);
  if (!m) return label;
  return (
    <span className="flex">
      <span className="shrink-0 whitespace-pre">{`${m[1]} `}</span>
      {/* 두 줄이면 고르게 — 옛 판 약관 옆 목차가 '(서비스의 중단 및 / 책임제한)'처럼 끝에 한 낱말만 남았다(402). 줄 수는 그대로. */}
      <span className="min-w-0 text-balance">{m[2]}</span>
    </span>
  );
}
