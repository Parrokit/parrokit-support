// 검색엔진용 구조화 데이터(JSON-LD). 화면에는 아무것도 그리지 않는다.
// '<'를 이스케이프해 글 안의 '</script>'가 태그를 닫지 못하게 한다(Next 문서 권장).
export default function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
