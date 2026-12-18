import Image from "next/image";
import QRCode from "qrcode";
import { SITE_URL } from "./site";

// 빌드할 때 SVG로 만든다. 폰 카메라로 찍으면 /download가 기기에 맞는 스토어로 보낸다.
// 가운데에 앱 아이콘을 얹으므로 오류 정정을 H(30%)로 둔다. 아이콘은 한 변 22%(넓이 약 5%) — 브라우저 BarcodeDetector로 읽히는 것 확인(12-15).
// 가운데 아이콘은 흑백으로 — QR 전체를 검정·흰색 한 벌로 맞춘다(사용자 요청 12-18). 아이콘 파일은 다른 로고와 같은 것을 쓴다.
export default async function DownloadQR({ size = 132 }: { size?: number }) {
  const svg = await QRCode.toString(`${SITE_URL}/download`, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "H",
    color: { dark: "#111418", light: "#ffffff" },
  });
  // 바깥 칸(role="img")이 이름을 가지므로 안의 svg는 화면 읽기에서 뺀다 — 안 빼면 이름 없는 그림이 하나 더 읽혔다(12-16).
  const quietSvg = svg.replace("<svg ", '<svg aria-hidden="true" focusable="false" ');
  return (
    <div className="inline-flex rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgba(17,20,24,0.04),0_10px_30px_-16px_rgba(17,20,24,0.18)]">
      <div className="relative" style={{ width: size, height: size }}>
        <div role="img" aria-label="패로킷 내려받기 QR 코드" className="h-full w-full" dangerouslySetInnerHTML={{ __html: quietSvg }} />
        <span
          aria-hidden
          className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[22%] bg-white p-[3%]"
          style={{ width: "26%", height: "26%" }}
        >
          <Image src="/pa_logo.png" alt="" width={28} height={28} sizes="36px" className="h-full w-full rounded-[20%] grayscale" />
        </span>
      </div>
    </div>
  );
}
