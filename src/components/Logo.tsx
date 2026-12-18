import { getImageProps } from "next/image";

// 머리글·바닥의 로고. 밝은 화면엔 앱 아이콘, 어두운 화면엔 앱의 다크 아이콘(iOS가 다크 모드에서 쓰는 것)을 <picture>로 —
// 맞는 쪽 파일 하나만 받는다. 인쇄는 밝게 나오니 화면(screen)일 때만 다크(283).
// sizes는 QR 가운데 로고와 같은 36px라 밝은 화면에선 셋이 같은 파일을 쓴다(279).
export default function Logo({ size, className, eager }: { size: number; className?: string; eager?: boolean }) {
  const common = { alt: "", width: size, height: size, sizes: "36px" };
  const {
    props: { srcSet: darkSrcSet },
  } = getImageProps({ ...common, src: "/pa_logo_dark.png" });
  const { props } = getImageProps({ ...common, src: "/pa_logo.png", loading: eager ? "eager" : "lazy" });
  return (
    <picture>
      <source media="screen and (prefers-color-scheme: dark)" srcSet={darkSrcSet} sizes="36px" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- getImageProps로 만든 img, alt는 props 안에 "" */}
      <img {...props} className={className} />
    </picture>
  );
}
