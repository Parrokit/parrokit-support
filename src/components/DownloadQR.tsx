import Image from "next/image";
import QRCode from "qrcode";
import { SITE_URL } from "./site";

// 빌드할 때 SVG로 만든다. 폰 카메라로 찍으면 /download가 기기에 맞는 스토어로 보낸다.
// 모양(사용자 요청 12-18): 칸은 점, 세 모서리 찾기 무늬는 둥근 네모, 가운데는 앱 아이콘의 새를 검정 실루엣으로(눈만 흰 점).
// 새는 새로 그리지 않고 앱 적응형 아이콘 앞 그림(drawable-xxxhdpi/ic_launcher_foreground.png)의 모양을 그대로 따서 칠했다
// (`public/qr_bird.png`). 가운데 칸을 비우므로 오류 정정은 H(30%) — 비우는 넓이는 약 7%.
const INK = "#111418";

function qrSvg(text: string) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "H" });
  const n = qr.modules.size;
  const dark = (r: number, c: number) => qr.modules.get(r, c) === 1;
  const inFinder = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  // 가운데 비우는 칸: 한 변이 n의 약 26%(새 자리), 홀수로 맞춰 가운데에 둔다.
  const hole = Math.round(n * 0.26) | 1;
  const lo = (n - hole) / 2;
  const inHole = (r: number, c: number) => r >= lo && r < lo + hole && c >= lo && c < lo + hole;
  const dots: string[] = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (dark(r, c) && !inFinder(r, c) && !inHole(r, c)) dots.push(`M${c + 0.5} ${r + 0.08}a0.42 0.42 0 1 0 0.001 0z`);
  const finder = (x: number, y: number) =>
    `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="1.7" fill="none" stroke="${INK}" stroke-width="1"/>` +
    `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.9" fill="${INK}"/>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" aria-hidden="true" focusable="false">` +
    `<path fill="${INK}" d="${dots.join("")}"/>` +
    finder(0, 0) +
    finder(n - 7, 0) +
    finder(0, n - 7) +
    `</svg>`
  );
}

export default async function DownloadQR({ size = 132 }: { size?: number }) {
  // 바깥 칸(role="img")이 이름을 가지므로 안의 svg는 화면 읽기에서 뺀다 — 안 빼면 이름 없는 그림이 하나 더 읽혔다(12-16).
  const svg = qrSvg(`${SITE_URL}/download`);
  return (
    // 고대비(forced-colors)에선 흰 바탕이 시스템 바탕색(어두운 색)으로 바뀌어 QR이 뒤집힌다 — 카메라가 못 읽을 수 있어 이 상자만 그대로 둔다(348).
    <div className="inline-flex rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgba(17,20,24,0.04),0_10px_30px_-16px_rgba(17,20,24,0.18)] forced-color-adjust-none forced-colors:border">
      <div className="relative" style={{ width: size, height: size }}>
        <div
          role="img"
          aria-label="패로킷 내려받기 QR 코드"
          className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        <Image
          src="/qr_bird.png"
          alt=""
          aria-hidden
          width={30}
          height={30}
          sizes="30px"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ width: "22%", height: "22%" }}
        />
      </div>
    </div>
  );
}
