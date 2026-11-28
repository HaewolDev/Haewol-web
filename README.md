# 해월 HAEWOL

해파리의 보라·민트빛을 담은 게임개발팀 공식 웹사이트입니다. React + TypeScript + Vite와 Supabase를 사용합니다.

- 공개 사이트: https://haewol-lemon.vercel.app
- 관리자: https://haewol-lemon.vercel.app/admin
- GitHub의 `main` 브랜치 변경 사항은 Vercel `haewol` 프로젝트에 자동 배포됩니다.

## 로컬 실행

Node.js 22.12 이상(이 작업에서는 24 사용)이 필요합니다.

```powershell
npm install
npm run dev
```

브라우저에서 http://127.0.0.1:5173 을 엽니다.

```powershell
npm test
npm run build
npm run preview
```

`preview`는 프로덕션 빌드 확인용이며 로컬 편집 체험을 제공하지 않습니다. 편집 체험은 `npm run dev`로 실행하세요.

## 페이지

| 주소 | 내용 |
| --- | --- |
| `/` | 해파리 아트워크, 프로젝트, 팀 소개, 모집 안내 |
| `/projects` | 진행 상태 필터와 프로젝트 목록 |
| `/projects/:id` | 프로젝트 상세 |
| `/library` | 소설·그림·음악·개발일지 자료실, 분류·검색·정렬 |
| `/library/:id` | 게시물 본문, 그림 원본 보기, 음악 재생·감상 링크 |
| `/admin?tab=archive` | 로그인 후 자료실 게시물 작성·수정·삭제 |
| `/about` | 해월 소개 |
| `/members` | 팀원 목록 |
| `/members/:id` | 개인 프로필 |
| `/join` | 해월·해월 IGT 팀원 지원 안내, FAQ |
| `/join/haewol` | 해월 팀원 지원 |
| `/join/igt` | 해월 IGT(인디게임팀) 팀원 지원 |
| `/support` | 후원 준비 중 안내, 사이트 공유 |
| `/admin` | 로그인 및 콘텐츠 편집 |

현재 프로젝트와 팀원은 **화면 구성용 예시**입니다. 실제 인물이나 개발 실적으로 표시하지 않습니다. 모집 접수는 기본적으로 닫혀 있고, 계좌·결제 기능은 없습니다.

## 로컬 편집 체험

Supabase 환경 변수가 없는 개발 환경에서만 아래 체험을 사용할 수 있습니다. 현재 작업 폴더는 `.env.local`로 실제 Supabase에 연결되어 있으므로 `/admin`에서 관리자 로그인 화면이 열립니다.

1. 개발 서버에서 `/admin`을 방문합니다.
2. **로컬 편집 체험하기**를 선택합니다.
3. 프로젝트, 프로필, 자료실, 연혁, 모집 안내, 공식 채널을 편집합니다.
4. **변경 사항 저장**을 누르고 **사이트 보기**에서 확인합니다.

이 모드의 저장 범위는 **현재 브라우저의 현재 주소**입니다. `localhost`와 `127.0.0.1`의 저장 공간도 다릅니다. 실제 관리자 인증이 아니며, 다른 방문자에게 동기화되지 않습니다. 프로덕션 빌드에서는 자동으로 제외됩니다. Supabase가 설정되면 로컬 체험 대신 실제 로그인만 제공됩니다.

### 첫 로딩 콘텐츠와 소개 문구

- `src/data/content-snapshot.json`은 2026-11-29에 서버의 `site_content` revision 25에서 가져온 공개 콘텐츠입니다. 로컬 기본값으로 보관하며, 서버 연결 환경에서는 최신 콘텐츠를 다 불러온 뒤 본문을 표시합니다. 로딩 중에는 로딩 안내만, 실패하면 재시도 버튼을 표시합니다.
- 홈 제목·소개와 팀 소개 제목·본문·선언문(`heroTitle`, `heroDescription`, `teamTitle`, `teamIntro`, `manifesto`)은 이 파일의 로컬 값으로 고정합니다. 서버 응답이나 JSON 백업으로 덮어쓰지 않으며, 수정하려면 로컬 파일을 편집합니다.
- 관리자에서 **홈 · 팀 소개** 편집 항목을 제거했습니다. 연혁은 별도의 **연혁** 메뉴에서 편집합니다.
- 프로필 이미지 URL은 기존 공개 Storage 주소를 유지합니다.

- 프로젝트와 팀원 추가·삭제, 콘텐츠 JSON 백업·가져오기를 지원합니다.
- 저장하지 않은 상태에서 페이지를 이동하면 확인 창을 표시합니다.
- 원격 저장 시 revision을 비교하여 다른 관리자의 수정 내용을 덮어쓰지 않도록 합니다.
- 관리자 → **팀원 프로필**에서 **사진 올리기 / 사진 변경**으로 JPG·PNG·WebP 파일(최대 5MB)을 업로드하고 미리 볼 수 있습니다. **변경 사항 저장** 후 목록과 상세 화면에 반영됩니다. **사진 삭제** 후 저장하면 기본 해파리 이미지로 돌아갑니다. 로컬 편집 체험에서는 이미지 URL 입력만 지원합니다.
- 프로필 사진은 Supabase Storage의 `profile-photos` 공개 버킷에 저장하며, 등록된 관리자만 업로드할 수 있습니다. 새 환경에서는 `supabase/schema.sql` 실행 후 `supabase/profile-photos.sql`도 실행하세요. 기존 환경은 후자만 실행하면 됩니다. 이전 사진 파일은 공개된 프로필과 JSON 백업을 보호하기 위해 자동 삭제하지 않습니다.
- 지원서는 두 모집 유형에 각각 연결하는 외부 폼 방식입니다. URL을 등록하고 **지원 접수 시작**을 켜야 실제 지원 버튼이 활성화됩니다.

## 실제 관리자 로그인 연결

### 자료실 게시하기

1. `/admin?tab=archive`에서 관리자 계정으로 로그인하고 **게시물 추가**를 누릅니다.
2. **소설 / 그림 / 음악 / 개발일지** 중 분류를 선택하고 제목, 작성자, 게시 날짜를 입력합니다.
3. 소설·개발일지는 본문을 작성합니다(최대 50,000자, 빈 줄로 문단 구분). 그림은 JPG·PNG·WebP(최대 5MB)를 올리거나 이미지 URL을 입력하고 이미지 설명을 적습니다. 음악은 MP3·WAV·OGG·M4A(최대 20MB)를 올리거나 외부 감상 링크를 입력합니다. 모든 분류에 표지와 관련 링크를 추가할 수 있습니다.
4. **미리보기**로 확인한 뒤 **변경 사항 저장**을 누르면 자료실에 공개됩니다. 날짜는 목록 정렬용이며 예약 게시 기능은 아닙니다.

- 게시물은 기존 `site_content`의 `archive` 배열에 저장됩니다. 이전 콘텐츠와 백업에 이 필드가 없으면 빈 자료실로 불러옵니다. 자료실 포함 JSON 백업 가져오기는 최대 20MB를 지원합니다.
- 파일은 Supabase Storage의 `archive-media` 공개 버킷에 저장되며 등록된 관리자만 업로드할 수 있습니다. 업로드한 파일 URL은 저장 전에도 공개 접근 가능합니다. 비공개 초안 저장 기능은 없습니다.
- 현재 연결된 Supabase 프로젝트에는 버킷과 업로드 정책을 적용했습니다. 새 환경에서는 `supabase/schema.sql` 다음에 `supabase/archive-media.sql`을 실행합니다. 권한 검증은 `supabase/verify-archive-media.sql`이며 검증 데이터는 롤백됩니다.
- 게시물 삭제나 파일 연결 해제는 **변경 사항 저장** 후 반영됩니다. 기존 게시물·백업의 링크를 보호하기 위해 저장소의 원본 파일은 자동 삭제하지 않습니다.
- 검색어·분류·정렬은 URL에 유지되어 상세 화면에서 목록으로 돌아와도 같은 조건을 볼 수 있습니다. 음악은 자동 재생하지 않습니다.
- 현재 자료실 소스는 로컬 작업 폴더에 구현되었으며 이번 작업에서 공개 사이트로 배포하지 않았습니다.

### 새 환경 설정

현재 `Haewol_Org`의 서울 리전 `haewol` 프로젝트에 테이블과 RLS를 적용하고, 로컬 환경 변수를 연결했습니다. 최초 관리자 Auth 계정도 등록했습니다. 아래 절차는 새 환경을 구성할 때의 참고용입니다. 기존 프로젝트에서는 `schema.sql`을 다시 실행하지 마세요.

1. Supabase 프로젝트를 생성합니다.
2. SQL Editor에서 `supabase/schema.sql`을 **한 번** 실행합니다. 공개 콘텐츠 테이블, 관리자 목록, RLS 정책이 생성됩니다.
3. Authentication → Users에서 관리자 계정을 생성합니다. 공개 회원가입은 사용하지 않습니다. 필요하지 않으면 Supabase 설정에서 회원가입을 비활성화하세요.
4. 관리자 계정의 UUID를 복사하여 SQL Editor에서 등록합니다.

   ```sql
   insert into public.admins (user_id) values ('관리자_AUTH_USER_UUID');
   ```

5. `.env.example`을 `.env.local`로 복사하고 프로젝트 URL과 **publishable key**를 입력합니다. 기존 프로젝트의 anon key도 클라이언트용 키입니다. `service_role` 또는 secret key를 입력하면 안 됩니다.

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
   ```

6. 개발 서버를 재시작하고 `/admin`에서 로그인합니다.
7. 로컬에서 작성한 콘텐츠는 먼저 JSON 백업으로 내보낸 후 실제 관리자 화면에서 가져와 저장하세요. 서버 콘텐츠는 첫 저장 전까지 기본 예시를 표시합니다.

RLS는 방문자의 읽기만 허용하고, 등록된 관리자만 콘텐츠를 만들거나 수정하도록 제한합니다. 관리자 목록은 클라이언트에서 변경할 수 없습니다. 공개 콘텐츠 문서에는 비공개 메모, 지원서, 개인정보를 넣지 마세요.

설계 참고: [Supabase 비밀번호 로그인](https://supabase.com/docs/guides/auth/passwords), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Impeccable

공식 [pbakaus/impeccable](https://github.com/pbakaus/impeccable)의 Codex 스킬 4.11.1을 `C:/Users/user/.codex/skills/impeccable`에 설치했습니다. 프로젝트 컨텍스트 로딩, polish·craft-floor 지침, 데스크톱·모바일 화면 캡처, 소스 탐지 검사를 실행했습니다.

```powershell
& "$env:USERPROFILE\.codex\skills\impeccable\scripts\impeccable.cmd" context --target src/App.tsx
& "$env:USERPROFILE\.codex\skills\impeccable\scripts\impeccable.cmd" shot http://127.0.0.1:5173/ --viewport 1440x1000,390x844 --full --out .qa/home
```

제품 맥락은 `PRODUCT.md`, 실제 디자인 규칙은 `DESIGN.md`, 화면 방향은 `docs/direction.md`에 기록했습니다.

## Motion Ref 애니메이션

[joepUI/motion-ref-skill](https://github.com/joepUI/motion-ref-skill)을 `C:/Users/user/.codex/skills/motion-ref-skill`에 설치하고 적용했습니다. 내부 스킬 이름은 `motion-ref`입니다. 이후 Codex를 재시작하면 새 스킬이 목록에 반영됩니다.

- 첫 화면의 해파리·빛 움직임과 제목 순차 등장
- 프로젝트·팀원·모집 목록의 제한된 순차 등장
- 버튼 피드백, 모바일 메뉴, FAQ 펼침·접힘, 관리자 확인창
- 시스템의 움직임 줄이기와 사이트 내 중지 버튼, 브라우저 설정 유지

추가 런타임 의존성은 없습니다. 동작과 조정 위치는 `docs/motion.md`, 구현은 `src/motion.tsx`와 `src/motion.css`에 있습니다.

## 이후 공개 준비

- 실제 프로젝트·팀원 정보, 이미지, 지원서 URL, 공식 채널을 등록합니다.
- 첨부 이미지를 공식 사이트에 공개할 사용 권한을 확인합니다.
- 도메인을 구입한 후 사이트 메타데이터와 공유 이미지를 확정합니다.
- Vercel 빌드와 SPA 경로 설정은 `vercel.json`에 준비되어 있습니다. 연결 절차와 관리자 기능의 배포 조건은 `docs/deployment.md`를 참고하세요.

Supabase의 공개 콘텐츠 API와 이메일 로그인 서비스 응답을 확인했습니다. 방문자 읽기, 비관리자 쓰기 차단, 관리자 목록 보호, 자기 권한 승격 차단을 실제 데이터베이스에서 검증했습니다. 등록된 관리자 권한으로 콘텐츠 저장 및 오래된 revision 거절도 확인했습니다. `supabase/verify-access.sql`과 `supabase/verify-admin.sql`로 재검증할 수 있으며 SQL 테스트 내용은 롤백됩니다. Vercel 공개 배포와 주요 페이지 응답을 확인했고, 실제 관리자 로그인 후 저장 → Supabase 데이터 → 새 홈페이지 반영 → 관리자 새로고침 유지까지 검증했습니다. 화면 테스트 문구는 원래 내용으로 복원해 다시 저장했으며, 로그인하지 않은 공개 API에서도 복원본을 확인했습니다.

테이블 관련 보안·성능 지적 사항은 없습니다. Auth의 유출 비밀번호 차단은 현재 Free 플랜에서 지원하지 않아 비활성 경고가 있습니다. 해당 기능은 [Supabase Pro 이상](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)에서 제공됩니다.
