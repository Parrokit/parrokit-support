import type { Metadata } from "next";
import WordGameDemo from "./WordGameDemo";
import ShadowingDemo from "./ShadowingDemo";
import StoreButtons from "@/components/StoreButtons";
import PhoneFrame from "@/components/PhoneFrame";

export const metadata: Metadata = {
  title: "체험해 보기",
  description: "패로킷의 단어 게임과 따라 말하기를 브라우저에서 바로 해 보세요.",
  alternates: { canonical: "/try" },
};

export default function TryPage() {
  return (
    <div className="page-container py-14 sm:py-20 short:py-6">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-primary">체험</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">앱 받기 전에 맛보기</h1>
          {/* 둘째 문장('앱에서는 내 영상에서 모은 문장과 단어로 해요')을 뺐다(12-16, 199번): 단어 게임 칸의 '앱에서는 내가 모은 단어로…'·
              맨 아래 '내 영상으로 해 보고 싶다면'과 같은 안내였고, 앱은 문장·단어를 직접 추가할 수도 있어 '영상에서 모은'은 좁았다. */}
          <p className="mt-3 text-text-2">앱의 단어 게임과 따라 말하기를 여기서 해 볼 수 있어요.</p>
        </div>

        <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-6 lg:gap-10">
          {/* aria-labelledby="try-games"는 .claude/qa/gamedom.mjs가 체험 게임 구역을 찾는 고리다(436) — 바꾸면 도구 여덟이 같이 고친다. */}
          <section aria-labelledby="try-games">
            <h2 id="try-games" className="text-center text-xl font-bold print:break-after-avoid">
              단어 게임
            </h2>
            <div className="mt-5">
              <PhoneFrame>
                <WordGameDemo />
              </PhoneFrame>
            </div>
          </section>
          <section aria-labelledby="try-shadowing" className="print:break-inside-avoid">
            <h2 id="try-shadowing" className="text-center text-xl font-bold">
              따라 말하기
            </h2>
            <div className="mt-5">
              <PhoneFrame>
                <ShadowingDemo />
              </PhoneFrame>
            </div>
          </section>
        </div>

        <section className="mt-20 rounded-3xl bg-surface p-8 text-center forced-colors:border print:break-inside-avoid">
          <h2 className="text-xl font-bold">내 영상으로 해 보고 싶다면</h2>
          <StoreButtons className="mt-5 justify-center" />
        </section>
      </div>
    </div>
  );
}
