import { Article, LegalPage, Table } from "@/components/legal";

export const metadata = {
  title: "개인정보처리방침 (이전 판 · 2026.03.21)",
  // 설명을 두지 않으면 홈 설명을 물려받아, 이 주소를 공유하면 홈 소개가 뜬다(62차 150).
  description: "패로킷(Parrokit) 개인정보처리방침 이전 판 (2026년 3월 21일 시행)",
  robots: { index: false },
};

const versions = [
  { href: "/privacy", label: "현행 · 2026.12.01" },
  { href: "/privacy/2026-03-21", label: "이전 판 · 2026.03.21", current: true },
];

// 2026.03.21 판 원문. 글은 그대로 두고 모양만 지금 판(LegalPage)에 맞췄다(2026-12-15).
export default function PrivacyPageArchive() {
  return (
    <LegalPage
      title="개인정보처리방침 (이전 판)"
      intro="Parrokit(이하 “회사”)는 「개인정보 보호법」 및 관련 법령에 따라 이용자의 개인정보를 보호하고, 관련 고충을 원활하게 처리할 수 있도록 다음과 같이 개인정보처리방침을 수립·공개합니다."
      effective="2026년 3월 21일"
      versions={versions}
    >
      <Article num="01" title="제1조 (개인정보의 처리 목적)">
        <p>회사는 다음의 목적을 위하여 개인정보를 처리하며, 다음 목적 이외의 용도로는 이용하지 않습니다.</p>
        <ul className="list-decimal list-outside ml-4 space-y-2 text-foreground/80">
          <li><strong>회원가입 및 관리:</strong> 회원 식별, 본인 확인, 계정 관리, 서비스 제공에 필요한 기본 기능 수행</li>
          <li><strong>서비스 제공:</strong> 콘텐츠 처리, 이용자 요청 기능의 제공 및 운영</li>
          <li><strong>결제 처리:</strong> 유료 서비스 이용에 따른 결제, 환불, 정산 및 거래 내역 관리</li>
          <li><strong>민원 처리:</strong> 문의·불만 처리 및 고지사항 전달</li>
          <li><strong>서비스 개선 및 안정성 확보:</strong> 서비스 오류 분석, 이용기록 기반 품질 개선</li>
        </ul>
      </Article>

      <Article num="02" title="제2조 (처리하는 개인정보 항목)">
        <p>회사는 서비스 제공을 위하여 다음의 개인정보를 처리합니다.</p>
        <ol className="list-decimal list-outside ml-4 space-y-4 text-foreground/80">
          <li className="space-y-1">
            <strong>회원가입 시 수집 항목:</strong>
            <p className="text-muted-foreground font-normal">이메일 주소, 비밀번호(암호화 저장)</p>
          </li>
          <li className="space-y-1">
            <strong>결제 시 수집·연동되는 항목 (App Store 인앱 결제):</strong>
            <p className="text-muted-foreground font-normal">회사는 유료 서비스 결제 시 Apple의 App Store 인앱 결제(In-App Purchase) 시스템을 통하여 처리합니다. 회사는 이용자의 민감한 결제 정보(신용카드 번호, 계좌 정보 등)를 직접 수집하거나 저장하지 않으며, Apple 측으로부터 전달받는 거래 식별 번호, 영수증 데이터, 결제 상태 등 서비스 제공에 필요한 최소한의 정보만을 연동하여 처리합니다.</p>
          </li>
          <li className="space-y-1">
            <strong>자동 수집 항목(서비스 이용 시):</strong>
            <p className="text-muted-foreground font-normal">접속 기록, 로그 데이터, 오류 기록</p>
            <div className="mt-2 flex items-start gap-3 rounded-2xl bg-primary-soft p-4 text-primary">
              <span aria-hidden className="text-xl">ℹ️</span>
              <span>단, <strong>영상 파일 및 영상 관련 메타데이터</strong>는 회사 서버에 저장되지 않습니다.</span>
            </div>
          </li>
        </ol>
      </Article>

      <Article num="03" title="제3조 (개인정보의 처리 및 보유 기간)">
        <ol className="list-decimal list-outside ml-4 space-y-2 text-foreground/80">
          <li><strong>회원가입 정보:</strong> 회원 탈퇴 시 즉시 삭제</li>
          <li><strong>결제 관련 정보:</strong> 「전자상거래법」에 따라 5년간 보관</li>
          <li><strong>서비스 이용 로그:</strong> 분석 목적 달성 후 즉시 또는 일정 기간 후 삭제</li>
          <li>회사는 법령에 따라 보존 의무가 있는 경우 해당 기간 동안 정보를 보관할 수 있습니다.</li>
        </ol>
      </Article>

      <Article num="04" title="제4조 (개인정보의 제3자 제공)">
        <ol className="list-decimal list-outside ml-4 space-y-2 text-foreground/80">
          <li>회사는 원칙적으로 이용자의 개인정보를 제3자에게 제공하지 않습니다.</li>
          <li className="space-y-2">
            다만 다음의 경우는 예외로 합니다.
            <ul className="list-[lower-alpha] list-outside ml-6 space-y-1 text-muted-foreground font-normal">
              <li>이용자가 사전에 동의한 경우</li>
              <li>법령에 근거한 요청이 있는 경우</li>
              <li>결제 처리 및 환불, 구독 관리 등을 위해 불가피하게 앱 마켓 사업자(Apple Inc. 등)에 최소한의 정보가 제공되는 경우</li>
            </ul>
          </li>
        </ol>
      </Article>

      <Article num="05" title="제5조 (개인정보 처리의 위탁)">
        <p>회사는 서비스 제공 및 원활한 유료 구독 서비스 결제 처리를 위하여 다음과 같이 개인정보 처리업무를 위탁하고 있습니다. 위탁 계약 체결 또는 시스템 연동 시, 관련 법령에 따른 보호 조치 및 안전성 확보를 위해 최선을 다하고 있습니다.</p>
        <Table
          head={["수탁업체", "위탁업무 내용", "제공/연동되는 정보"]}
          rows={[
            [
              "Apple Inc.",
              "App Store 인앱 결제(In-App Purchase) 처리, 결제 승인 확인 및 구독 상태 연동 등",
              <>
                거래 고유 식별자, 영수증(Receipt) 데이터, 구매 상세 내역
                <br />
                <span className="text-[0.8em] font-semibold text-text-2">※ 민감한 신용카드/계좌 정보는 직접 제공되거나 저장되지 않습니다.</span>
              </>,
            ],
          ]}
        />
      </Article>

      <Article num="06" title="제6조 (정보주체의 권리·의무 및 행사 방법)">
        <ol className="list-decimal list-outside ml-4 space-y-2 text-foreground/80">
          <li className="space-y-2">
            이용자는 회사에 대해 다음 각 호의 요청을 할 수 있습니다.
            <ul className="list-[lower-alpha] list-outside ml-6 space-y-1 text-muted-foreground font-normal">
              <li>개인정보 열람</li>
              <li>개인정보 정정</li>
              <li>개인정보 삭제</li>
              <li>개인정보 처리 정지</li>
            </ul>
          </li>
          <li>위 권리 행사는 서면, 이메일 등의 방법으로 신청할 수 있으며, 회사는 법령에 따라 지체 없이 조치합니다.</li>
          <li>이용자가 비밀번호 등 자신의 정보 관리에 소홀하여 발생한 손해에 대하여 회사는 책임을 지지 않습니다.</li>
        </ol>
      </Article>

      <Article num="07" title="제7조 (개인정보의 파기 절차 및 방법)">
        <ol className="list-decimal list-outside ml-4 space-y-2 text-foreground/80">
          <li>회사는 개인정보 보유기간 만료, 처리 목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체 없이 해당 정보를 파기합니다.</li>
          <li className="space-y-2">
            파기 절차 및 방법은 다음과 같습니다.
            <ul className="list-[lower-alpha] list-outside ml-6 space-y-1 text-muted-foreground font-normal">
              <li><strong>전자적 파일:</strong> 복구 및 재생이 불가능한 기술적 방법으로 영구 삭제</li>
              <li><strong>종이 문서(해당 시):</strong> 분쇄 또는 소각하여 파기</li>
            </ul>
          </li>
        </ol>
      </Article>

      <Article num="08" title="제8조 (개인정보의 안전성 확보 조치)">
        <p>회사는 개인정보의 안전성 확보를 위해 다음과 같은 조치를 적용합니다.</p>
        <ol className="list-decimal list-outside ml-4 space-y-2 text-foreground/80">
          <li>비밀번호의 단방향 암호화 저장</li>
          <li>접근 권한 관리 및 접근통제 시스템 운영</li>
          <li>로그 관리 및 이상 행위 모니터링</li>
          <li>영상 파일 및 영상 메타데이터 비저장 정책 운영</li>
        </ol>
      </Article>

      <Article num="09" title="제9조 (개인정보 보호책임자)">
        <p>회사는 개인정보 처리에 관한 업무를 총괄하여 책임지고, 정보주체의 불만 처리 및 피해 구제를 위해 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.</p>
        <ul className="list-disc list-outside ml-4 space-y-2 mt-4 text-foreground/80">
          <li><strong>개인정보 보호책임자:</strong> Parrokit 운영자</li>
          <li><strong>연락처:</strong> cnsqodla2056@gmail.com</li>
        </ul>
      </Article>

      <Article num="10" title="제10조 (영상 데이터 관련 고지)">
        <ol className="list-decimal list-outside ml-4 space-y-2 text-foreground/80">
          <li>회사는 영상 파일 및 영상의 세부 메타데이터를 <strong>서버에 저장하지 않으며</strong>, 자막 생성 등 서비스 제공을 위한 기술적 처리 과정에서만 일시적으로 이용합니다.</li>
          <li>처리 완료된 영상 데이터는 <strong>즉시 삭제</strong>되며, 회사는 해당 데이터를 복구하거나 보관하지 않습니다.</li>
          <li>이용자가 영상 파일을 삭제하거나 보관하지 않아 발생하는 문제에 대해 회사는 책임을 지지 않습니다.</li>
        </ol>
      </Article>

      <Article num="11" title="제11조 (개인정보처리방침의 변경)">
        <p>회사는 본 개인정보처리방침을 개정하는 경우 개정 내용 및 시행일자를 서비스 내 공지사항에 게시하여 이용자가 쉽게 확인할 수 있도록 합니다.</p>
      </Article>
    </LegalPage>
  );
}
