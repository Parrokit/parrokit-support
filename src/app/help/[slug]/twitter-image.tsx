// 트위터·X 미리보기도 공유 그림과 같다.
import { HELP_DOCS } from "../docs";
import { OG_SIZE, renderHelpOg } from "./helpOg";

export const alt = "패로킷 도움말";
export const size = OG_SIZE;
export const contentType = "image/png";

// 빌드 때 문서마다 미리 만들어 둔다(요청 때 파일을 읽지 않게).
export const dynamicParams = false;
export function generateStaticParams() {
  return HELP_DOCS.map((d) => ({ slug: d.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return renderHelpOg((await params).slug);
}
