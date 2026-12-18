import type { Metadata } from "next";
import { Article, LegalPage, Table } from "@/components/legal";
import { CONTACT_EMAIL, contactMailto } from "@/components/site";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "패로킷(Parrokit) 개인정보처리방침 (2026년 12월 1일 시행)",
  alternates: { canonical: "/privacy" },
};

const versions = [
  { href: "/privacy", label: "현행 · 2026.12.01", current: true },
  { href: "/privacy/2026-03-21", label: "이전 판 · 2026.03.21" },
];

const ol = "list-decimal list-outside ml-5 space-y-2 text-foreground/80";
const ul = "list-disc list-outside ml-5 space-y-2 text-foreground/80";
const h3 = "text-base font-bold text-foreground pt-2";

export default function PrivacyPage() {
  return (
    <LegalPage
      title="개인정보처리방침"
      intro="Parrokit(이하 “회사”)는 「개인정보 보호법」 및 관련 법령에 따라 이용자의 개인정보를 보호하고, 개인정보와 관련한 고충을 신속하게 처리할 수 있도록 다음과 같이 개인정보처리방침을 수립·공개합니다."
      effective="2026년 12월 1일"
      announced="2026년 11월 24일"
      versions={versions}
    >
      <Article num="01" title="제1조 (개인정보의 처리 목적)">
        <ol className={ol}>
          <li><strong>회원가입 및 관리</strong>: 회원 식별, 본인 확인, 계정 관리</li>
          <li><strong>서비스 제공</strong>: 학습 기능, 클립 보관, 자동 자막·예문·음성 생성, 커뮤니티 운영</li>
          <li><strong>유료 서비스 관리</strong>: 구독 상태 확인, 패롯 지급·회수, 사용 한도 관리</li>
          <li><strong>광고 제공</strong>: 보상형 광고 및 맞춤형 광고 제공</li>
          <li><strong>민원 처리</strong>: 문의·불만 처리 및 공지사항 전달</li>
          <li><strong>서비스 개선 및 안정성 확보</strong>: 오류 분석, 부정 이용 방지</li>
        </ol>
      </Article>

      <Article num="02" title="제2조 (처리하는 개인정보 항목)">
        <h3 className={h3}>1. 회원가입 시</h3>
        <Table
          head={["구분", "항목"]}
          rows={[
            ["이메일 가입", "이메일 주소, 비밀번호(암호화 저장)"],
            ["소셜 로그인", "Google, Apple, Kakao, Naver 계정의 고유 식별자·이메일·프로필 정보 중 제공동의한 항목"],
            ["공통", "닉네임, 프로필 사진(이용자가 등록한 경우)"],
          ]}
        />
        <h3 className={h3}>2. 서비스 이용 과정에서 생성되는 정보</h3>
        <ul className={ul}>
          <li>학습 기록: 문장·단어 목록, 연습·듣기 횟수, 친밀도, 복습 진도, 학습 달력</li>
          <li>이용자 콘텐츠: 클립 영상과 자막, 메모, 커뮤니티 게시글·댓글</li>
          <li>재화 내역: 패롯·크래커 잔액과 지급·사용 장부</li>
          <li>음성: 따라 말하기 시 기기의 음성 인식 기능으로 처리되며, 회사는 음성 녹음 파일을 서버에 저장하지 않습니다</li>
        </ul>
        <h3 className={h3}>3. 자동 수집 항목</h3>
        <ul className={ul}>
          <li>접속 로그, 기기 정보(OS·기기 모델), 앱 버전, 오류 기록</li>
          <li><strong>광고 식별자</strong>(iOS IDFA / Android 광고 ID): 광고 제공과 부정 보상 방지를 위해 Google AdMob을 통해 수집됩니다</li>
        </ul>
        <h3 className={h3}>4. 결제 시</h3>
        <p>
          결제는 <strong>Apple App Store 또는 Google Play의 인앱결제</strong>로만 이루어집니다. 회사는 카드번호, 유효기간,
          CVC, 계좌번호 등 금융정보를 <strong>수집하거나 보관하지 않습니다.</strong> 회사가 받아 보관하는 것은 다음과 같은
          구독·구매 상태 정보입니다.
        </p>
        <ul className={ul}>
          <li>구독 상품과 단계, 구독 시작·종료 시각, 갱신·해지·환불 여부</li>
          <li>스토어가 발급한 거래 식별자</li>
        </ul>
      </Article>

      <Article num="03" title="제3조 (개인정보의 보유 및 이용 기간)">
        <Table
          head={["항목", "보유 기간"]}
          rows={[
            ["계정 정보·학습 기록·이용자 콘텐츠", "회원 탈퇴 시 지체 없이 삭제"],
            ["커뮤니티 게시글·댓글", "이용자가 삭제할 때까지(탈퇴 후에도 남을 수 있음)"],
            ["결제·구독 기록", "「전자상거래법」에 따라 5년"],
            ["접속 로그", "「통신비밀보호법」에 따라 3개월"],
            ["자동 자막 생성을 위해 업로드된 음성 파일", "처리 완료 후 즉시 삭제(남은 파일은 매일 정리하며 최대 1일)"],
          ]}
        />
        <p>법령에 따라 보존 의무가 있는 경우 해당 기간 동안 보관합니다.</p>
      </Article>

      <Article num="04" title="제4조 (개인정보 처리의 위탁)">
        <p>회사는 서비스 제공을 위해 다음과 같이 개인정보 처리를 위탁하고 있습니다.</p>
        <Table
          head={["수탁업체", "위탁 업무", "제공되는 정보"]}
          rows={[
            ["Google LLC (Firebase)", "회원 인증, 데이터베이스, 파일 저장, 푸시 알림, 앱 분석·오류 보고", "계정 식별자, 이메일, 학습 기록, 이용자 콘텐츠, 로그"],
            ["Google LLC (AdMob)", "광고 제공 및 보상형 광고 검증", "광고 식별자, 기기 정보, 계정 식별자"],
            ["Google LLC (Gemini)", "뜻·발음·예문 생성, 영상 생성", "이용자가 입력한 문장·단어 등 요청 내용"],
            ["OpenAI, L.L.C.", "영상 음성 인식(Whisper) 및 자막 번역", "자막을 만들 음성 데이터와 인식된 텍스트"],
            ["ElevenLabs, Inc.", "문장 음성 생성(TTS)", "음성으로 만들 문장 텍스트"],
            ["Google LLC (Cloud Text-to-Speech)", "문장 음성 생성(TTS)", "음성으로 만들 문장 텍스트"],
            ["Cloudflare, Inc. (R2)", "클립 영상·자막 파일 저장(구독 이용자)", "영상 파일, 자막 파일, 계정 식별자"],
            ["RevenueCat, Inc.", "구독·결제 상태 관리", "계정 식별자, 구독 상태, 스토어 거래 식별자"],
          ]}
        />
        <p>회사는 수탁업체가 관련 법령을 준수하도록 관리·감독합니다.</p>
      </Article>

      <Article num="05" title="제5조 (개인정보의 국외 이전)">
        <p>제4조의 수탁업체는 모두 해외에 소재하며, 서비스 제공을 위해 개인정보가 국외로 이전됩니다.</p>
        <Table
          head={["이전받는 자", "국가", "이전 일시·방법", "이전 목적"]}
          rows={[
            ["Google LLC", "미국 등", "서비스 이용 시 네트워크를 통한 전송", "인증·저장·분석·광고·AI 처리"],
            ["OpenAI, L.L.C.", "미국", "자동 자막 요청 시 전송", "음성 인식·번역"],
            ["ElevenLabs, Inc.", "미국", "음성 생성 요청 시 전송", "음성 합성"],
            ["Cloudflare, Inc.", "미국 등", "파일 업로드 시 전송", "파일 저장"],
            ["RevenueCat, Inc.", "미국", "결제·구독 발생 시 전송", "구독 상태 관리"],
          ]}
        />
        <p>이용자는 국외 이전을 거부할 수 있으나, 거부 시 회원가입·AI 기능·결제 등 서비스의 전부 또는 일부를 이용할 수 없습니다.</p>
      </Article>

      <Article num="06" title="제6조 (개인정보의 제3자 제공)">
        <ol className={ol}>
          <li>회사는 이용자의 개인정보를 제3자에게 제공하지 않습니다.</li>
          <li>다만 이용자가 사전에 동의한 경우 또는 법령에 근거한 요청이 있는 경우에는 그러하지 않습니다.</li>
          <li>이용자가 커뮤니티에 공개한 문장·게시글·닉네임·프로필 사진은 다른 이용자에게 노출됩니다.</li>
        </ol>
      </Article>

      <Article num="07" title="제7조 (맞춤형 광고와 거부 방법)">
        <ol className={ol}>
          <li>회사는 Google AdMob을 통해 광고를 제공하며, 광고 식별자가 맞춤형 광고에 이용될 수 있습니다.</li>
          <li>
            이용자는 단말기 설정에서 언제든지 맞춤형 광고를 거부할 수 있습니다.
            <ul className={`${ul} mt-2`}>
              <li><strong>iOS</strong>: 설정 &gt; 개인정보 보호 및 보안 &gt; 추적 &gt; “앱이 추적 요청” 끄기</li>
              <li><strong>Android</strong>: 설정 &gt; 개인정보 보호 &gt; 광고 &gt; 광고 ID 삭제</li>
            </ul>
          </li>
          <li>국외 이전을 포함한 AdMob의 데이터 처리는 Google의 정책을 따릅니다.</li>
        </ol>
      </Article>

      <Article num="08" title="제8조 (이용자와 법정대리인의 권리·의무 및 행사 방법)">
        <ol className={ol}>
          <li>이용자는 언제든지 개인정보 열람·정정·삭제·처리정지를 요구할 수 있습니다.</li>
          <li>닉네임·프로필 사진은 앱 내 프로필 편집에서, 계정 삭제는 “더보기 &gt; 회원탈퇴”에서 직접 할 수 있습니다.</li>
          <li>그 밖의 요청은 아래 문의처로 접수하며, 회사는 법령에 따라 지체 없이 조치합니다.</li>
          <li>만 14세 미만 아동의 경우 법정대리인이 권리를 행사할 수 있습니다.</li>
        </ol>
      </Article>

      <Article num="09" title="제9조 (개인정보의 파기)">
        <ol className={ol}>
          <li>회사는 보유기간 만료 또는 처리 목적 달성 시 지체 없이 개인정보를 파기합니다.</li>
          <li>전자적 파일은 복구할 수 없는 방법으로 영구 삭제하며, 종이 문서는 분쇄 또는 소각합니다.</li>
        </ol>
      </Article>

      <Article num="10" title="제10조 (개인정보의 안전성 확보 조치)">
        <ol className={ol}>
          <li>비밀번호의 단방향 암호화 저장(Firebase Authentication)</li>
          <li>전송 구간 암호화(HTTPS/TLS)</li>
          <li>서버 접근 권한 관리 및 보안 규칙을 통한 접근 통제</li>
          <li>유료 재화·구독 상태는 서버에서만 변경되도록 제한</li>
          <li>저장된 파일은 서명된 일회용 주소를 통해서만 접근 허용</li>
          <li>접근 기록 보관 및 이상 행위 모니터링</li>
        </ol>
      </Article>

      <Article num="11" title="제11조 (개인정보 보호책임자)">
        <ul className={ul}>
          <li>개인정보 보호책임자: Parrokit 운영자</li>
          <li>
            이메일:{" "}
            <a className="text-brand-primary hover:underline" href={contactMailto()}>
              {CONTACT_EMAIL}
            </a>
          </li>
        </ul>
        <p>이용자는 개인정보 침해에 관한 상담을 아래 기관에 문의할 수 있습니다.</p>
        <ul className={ul}>
          <li>개인정보분쟁조정위원회 (1833-6972, <a className="text-brand-primary hover:underline" href="https://www.kopico.go.kr">www.kopico.go.kr</a>)</li>
          <li>개인정보침해신고센터 (118, <a className="text-brand-primary hover:underline" href="https://privacy.kisa.or.kr">privacy.kisa.or.kr</a>)</li>
          <li>대검찰청 사이버수사과 (1301, <a className="text-brand-primary hover:underline" href="https://www.spo.go.kr">www.spo.go.kr</a>)</li>
          <li>경찰청 사이버수사국 (182, <a className="text-brand-primary hover:underline" href="https://ecrm.police.go.kr">ecrm.police.go.kr</a>)</li>
        </ul>
      </Article>

      <Article num="12" title="제12조 (개인정보처리방침의 변경)">
        <p>
          본 방침을 변경하는 경우 변경 내용과 시행일자를 서비스 내에 사전 공지합니다. 이용자에게 불리한 변경의 경우 30일 전에
          공지합니다.
        </p>
      </Article>
    </LegalPage>
  );
}
