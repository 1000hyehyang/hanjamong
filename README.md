# 내가 쓰려고 만든 대한상공회의소 한자 3급 공부 사이트

3~9급 한자 1,800자와 기출 중심의 619문항을 수록했습니다. 3~4급과 7~9급 문제는 각각 묶어서 연습합니다. 세션 점수는 정답률을 100점으로 환산한 값입니다.

## 실행과 검증

Node.js 22.23 이상을 기준으로 합니다. `npm ci`로 의존성을 설치한 뒤 `npm run dev`로 실행합니다.

| 명령 | 용도 |
|---|---|
| `npm test` | 배정한자·문항·해설·검색·학습 기록 회귀 검사 |
| `npm run lint` | ESLint 검사 |
| `npm run build` | 브라우저와 설치형 PWA용 웹 빌드 생성 (`dist/`) |
| `npm run assets:native` | 기존 웹 아이콘과 로고로 Android 및 iOS 아이콘과 시작 이미지 생성 |
| `npm run cap:sync` | 서비스 워커 없는 앱 전용 빌드 생성 후 Android와 iOS에 복사 (`dist-native/`) |
| `npx cap open android` | 동기화한 프로젝트를 Android Studio로 열기 |
| `npx cap open ios` | macOS에서 동기화한 프로젝트를 Xcode로 열기 |

Android는 JDK 21과 SDK 36 환경에서 `android` 폴더의 `.\gradlew.bat :app:assembleDebug`로 디버그 APK를 만들 수 있습니다. iOS는 Swift Package Manager를 사용합니다. 웹 코드나 데이터를 변경한 후 네이티브 빌드 전에 다시 동기화하세요. 학습 기록과 효과음 설정은 현재 앱이나 브라우저에만 저장됩니다.

## 앱 리소스와 배포

- 처음 내려받았거나 웹 코드와 자료를 변경했다면 `npm run cap:sync`를 실행하세요. Android와 iOS의 아이콘과 시작 화면은 동기화할 때 [마스코트](./public/web-app-manifest-512x512.png)와 [로고](./public/hanjamong-logo.svg)로 생성합니다. 기기별 PNG는 Git에 포함하지 않습니다.
- [개인정보 처리방침](./src/features/privacy/PrivacyPage.tsx)의 공개 경로는 `/privacy.html`입니다. [문의 링크](./src/shared/config/app-links.ts)와 `VITE_`로 시작하는 설정값은 사용자에게 공개됩니다. 비밀 키나 인증 정보를 넣지 마세요. 서명 키와 인증서는 저장소 밖에서 관리하세요.
- `public/`은 Git에서 제외한 파일도 앱에 그대로 포함할 수 있습니다. 개발 서버와 빌드가 시작될 때 [공개 파일 검사](./scripts/check-public-assets.ts)가 주요 키 파일명과 개인 키 표시를 확인합니다.
- 운영자는 2026년 12월 12일 기출·독해, 창원단감 글꼴과 효과음 4개의 앱 배포 권한을 확인했습니다. Noto Serif KR은 [SIL Open Font License](./public/noto-serif-kr-license.txt)와 함께 배포합니다.
- 스토어 제출 전 앱 ID와 서명, 비로그인 상태의 문의 경로, 설문 수집 항목과 보관 기간을 확인하세요. Android와 iOS 실기기에서 오프라인 첫 실행, 학습 기록, 오답 복습과 개인정보 처리방침을 확인하세요.

![](https://eaalkymxyfskjojh.public.blob.vercel-storage.com/portfolio/hanjamong/hanjamong.png)
![한자몽 학습 화면 1](https://eaalkymxyfskjojh.public.blob.vercel-storage.com/portfolio/hanjamong/1.png)
![한자몽 학습 화면 2](https://eaalkymxyfskjojh.public.blob.vercel-storage.com/portfolio/hanjamong/2.png)
![한자몽 학습 화면 3](https://eaalkymxyfskjojh.public.blob.vercel-storage.com/portfolio/hanjamong/3.png)
![한자몽 학습 화면 4](https://eaalkymxyfskjojh.public.blob.vercel-storage.com/portfolio/hanjamong/4.png)
