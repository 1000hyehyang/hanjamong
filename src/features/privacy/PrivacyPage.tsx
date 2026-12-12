import { useLayoutEffect } from "react";
import { Screen, ScreenTitle } from "../../shared/components/Screen";
import { PRIVACY_CONTACT_URL } from "../../shared/config/app-links";

export function PrivacyPage() {
  useLayoutEffect(() => {
    document.title = "한자몽 개인정보 처리방침";
    window.scrollTo(0, 0);
    return () => {
      document.title = "한자몽";
      window.scrollTo(0, 0);
    };
  }, []);

  return (
    <Screen>
      <ScreenTitle>개인정보 처리방침</ScreenTitle>
      <article className="select-text break-keep text-base leading-relaxed text-text-primary
        [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-extrabold [&_p+p]:mt-3
        [&_section]:mt-6 [&_section]:border-t [&_section]:border-border [&_section]:pt-6
        [&_ul]:my-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
        <time className="mb-4 block text-sm text-text-secondary" dateTime="2026-12-12">
          시행일 2026년 12월 12일
        </time>
        <p>
          한자몽은 회원가입 없이 이용할 수 있으며, 별도의 개인정보를 수집하지 않습니다. 학습 기록은 이용자의 기기에만 저장되며 운영자나 외부 서버로 전송되지 않습니다.
        </p>

        <section>
          <h2>1. 기기에 저장되는 정보</h2>
          <p>이어서 학습하고 복습할 수 있도록 앱 또는 브라우저에 다음 정보를 저장합니다.</p>
          <ul>
            <li>급수별·개념별 학습 위치</li>
            <li>별표를 표시한 한자와 틀린 문항 번호</li>
            <li>효과음 설정</li>
          </ul>
          <p>저장된 정보는 이용자가 삭제할 때까지 기기에 보관되며, 앱과 브라우저 간에 자동으로 동기화되지 않습니다.</p>
          <p>한자몽은 광고나 이용자 추적 도구를 사용하지 않습니다.</p>
        </section>

        <section>
          <h2>2. 학습 기록 삭제 방법</h2>
          <p>별표한 한자와 오답 기록은 각 화면에서 직접 삭제할 수 있습니다. 모든 학습 기록을 삭제하는 방법은 다음과 같습니다.</p>
          <ul>
            <li>앱: 기기 설정에서 앱 데이터를 지우거나 앱을 삭제할 수 있습니다.</li>
            <li>웹: 브라우저 설정에서 한자몽의 사이트 데이터를 삭제할 수 있습니다.</li>
          </ul>
        </section>

        <section>
          <h2>3. 웹사이트와 외부 서비스</h2>
          <p>
            웹사이트에 접속할 경우, 호스팅 서비스가 페이지를 제공하는 과정에서 IP 주소 등 접속 정보가 처리될 수 있습니다.
            앱은 학습 자료와 글꼴을 내장하고 있어 인터넷 연결 없이 이용할 수 있으며, 별도의 외부 서버로 정보를 전송하지 않습니다.
          </p>
          <p>
            설정에서 ‘오류 신고 · 건의하기’를 선택하면 외부 서비스인 Google 설문지로 이동합니다.
            설문 참여는 선택 사항이며, 제출된 정보에는 Google의 개인정보 처리방침이 적용됩니다.
          </p>
          <p>설문지에는 학습 기록이 자동으로 첨부되지 않습니다. 신고 및 건의 내용에 개인정보를 입력하지 않도록 유의해 주시기 바랍니다.</p>
        </section>

        <section>
          <h2>4. 개인정보 문의</h2>
          <p>이메일로 문의하실 경우, 접수된 이메일 주소와 문의 내용은 답변 처리를 위해서만 사용합니다. 문의 내용의 확인이나 삭제가 필요하시면 이메일로 요청하실 수 있습니다.</p>
          <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={PRIVACY_CONTACT_URL}>
            이메일로 문의하기
          </a>
        </section>

        <footer className="mt-5 border-t border-border pt-5 text-sm text-text-secondary">
          본 방침이 변경되는 경우, 변경 내용과 시행일을 이 페이지에 안내합니다.
        </footer>
      </article>
    </Screen>
  );
}
