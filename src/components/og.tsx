/* eslint-disable @next/next/no-img-element -- next/og(satori)는 <img>로만 그림을 그린다 */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// 페이지 공유 그림(1200×630): 왼쪽 글, 오른쪽 폰 속 캡처(아래가 잘리게) 또는 앵무새.
// 글꼴은 앱이 쓰는 IBM Plex Sans KR Bold 원본(assets/og, OFL — 이름이 예약돼 있어 잘라 쓰지 않는다).
// next/og는 webp를 못 읽어서 그림은 assets/og 아래 jpg·png(같은 그림을 줄인 것)를 쓴다.
export const OG_SIZE = { width: 1200, height: 630 };

const root = process.cwd();
const font = readFile(join(root, "assets/og/IBMPlexSansKR-Bold.ttf"));
const logo = readFile(join(root, "public/pa_logo.png"), "base64");

const SCREEN_W = 300;
const SCREEN_H = Math.round((SCREEN_W * 1304) / 600);
const PHONE_TOP = 70;
const VISIBLE = 630 - PHONE_TOP - 10;

function focusRatio(focus: string) {
  if (focus === "top") return 0;
  if (focus === "center") return 0.5;
  if (focus === "bottom") return 1;
  return Number.parseFloat(focus) / 100 || 0;
}

export type OgArt = { shot: string; focus?: string } | { parrot: true };

// shot: assets/og 아래 jpg 경로(예: "screens/home.jpg"). focus: 캡처의 어느 높이를 보일지(top·center·bottom·"40%").
export async function renderOg({
  brand,
  kicker,
  title,
  summary,
  art,
}: {
  brand: string;
  kicker: string;
  title: string;
  summary: string;
  art: OgArt;
}) {
  const picture =
    "parrot" in art ? (
      <img
        src={`data:image/png;base64,${await readFile(join(root, "assets/og/parrot.png"), "base64")}`}
        width={320}
        height={336}
        style={{ position: "absolute", right: 120, top: 150 }}
        alt=""
      />
    ) : (
      <div style={{ position: "absolute", right: 110, top: PHONE_TOP, display: "flex", padding: 10, borderRadius: 52, background: "#0b0c0e" }}>
        <div style={{ display: "flex", position: "relative", width: SCREEN_W, height: SCREEN_H, borderRadius: 42, overflow: "hidden" }}>
          <img
            src={`data:image/jpeg;base64,${await readFile(join(root, "assets/og", art.shot), "base64")}`}
            width={SCREEN_W}
            height={SCREEN_H}
            style={{ position: "absolute", left: 0, top: -Math.round((SCREEN_H - VISIBLE) * focusRatio(art.focus ?? "top")) }}
            alt=""
          />
        </div>
      </div>
    );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(135deg, #e8f1ff 0%, #ffffff 65%)",
          fontFamily: "Plex",
          color: "#111418",
          wordBreak: "keep-all",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 80, width: 740 }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <img src={`data:image/png;base64,${await logo}`} width={52} height={52} style={{ borderRadius: 14 }} alt="" />
            <span style={{ marginLeft: 16, fontSize: 30, color: "#5b636e" }}>{brand}</span>
          </div>
          <span style={{ marginTop: 56, fontSize: 28, color: "#0064ff" }}>{kicker}</span>
          <span style={{ marginTop: 10, fontSize: title.length > 10 ? 56 : 70, lineHeight: 1.15, letterSpacing: -1.5 }}>{title}</span>
          <span style={{ marginTop: 24, fontSize: 30, lineHeight: 1.45, color: "#5b636e" }}>{summary}</span>
        </div>
        {picture}
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Plex", data: await font, weight: 700, style: "normal" }] },
  );
}
