# Vercel 배포

## 준비된 설정

- 저장소: `https://github.com/HaewolDev/Haewol-web`
- 프레임워크: Vite
- 빌드: `npm run build`
- 출력 폴더: `dist`
- `vercel.json`이 `/projects/...`, `/members/...`, `/join/...`, `/admin` 직접 접근을 `index.html`로 연결합니다.
- `.vercelignore`가 로컬 설정, `.env` 파일, QA 캡처, 의존성 폴더와 이전 빌드 결과를 업로드에서 제외합니다.

Vercel `Haewol-Project` 팀의 `haewol` 프로젝트가 저장소와 연결되어 있습니다. 런타임은 로컬 검증과 같은 Node.js 24입니다. 공개 주소는 https://haewol-lemon.vercel.app 이며 사용자 지정 도메인은 아직 연결하지 않았습니다.

## 관리자 기능 연결

Supabase가 설정되지 않은 배포에서는 공개 페이지에 기본 예시 콘텐츠를 표시합니다. 브라우저 편집 체험은 개발 모드에서만 제공되며, 프로덕션에서는 사용할 수 없습니다.

Supabase 프로젝트와 콘텐츠 테이블, RLS, 로컬 `.env.local` 연결 및 최초 Auth 관리자 등록을 완료했습니다. 관리자 권한으로 저장과 revision 충돌 거절을 검증했습니다. Vercel Production·Development 환경에 아래 두 값을 등록하고 공개 배포했습니다. Preview 환경은 실제 콘텐츠 데이터베이스에 연결하지 않습니다. 실제 브라우저 로그인·저장·공개 홈페이지 반영까지 확인했습니다.

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

이 두 값은 브라우저용 공개 구성입니다. `service_role`, secret key 또는 관리자 비밀번호를 빌드 환경 변수에 넣지 않습니다. 접근 제어는 Supabase의 인증과 RLS 정책이 담당합니다.

## 배포 후 확인

2026-11-28 공개 배포에서 다음 흐름을 검증했습니다.

- 사용자가 직접 로그인한 관리자 화면에서 메인 소개를 수정하고 저장했습니다.
- Supabase `site_content`의 `main` 문서에 revision 1로 저장되었고, 새로 연 홈페이지에 같은 문구가 나타났습니다.
- 관리자 화면을 새로고침해도 저장된 문구와 로그인 상태가 유지되었습니다.
- 로그인 토큰 없이 공개 API를 호출해 HTTP 200과 같은 콘텐츠를 확인했습니다.
- 테스트 문구를 원본으로 복원해 revision 2로 저장했고, 홈페이지 및 공개 API에서 복원 결과를 확인했습니다.
- 관리자·홈페이지 브라우저 콘솔에 오류나 경고가 없었습니다.

홈페이지, 프로젝트 상세, 팀원 상세, 두 지원 경로, 후원 안내, `/admin`을 각각 직접 열고 새로고침합니다. 이미지·글꼴 로딩과 모바일 메뉴를 확인합니다. Supabase 연결 전에는 실제 관리자 저장이 완료됐다고 안내하지 않습니다.

공식 참고: [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite), [Vercel 프로젝트 설정](https://vercel.com/docs/project-configuration/vercel-json).
