# Verification — 2026-11-28

## Passed

- `npm run build`: TypeScript check and production Vite build.
- `npm test`: 9 content-boundary tests covering defaults, empty lists, unsafe links, recruitment without a form, duplicate routes, malformed backups, schema versions and required content.
- `npm audit` after dependency updates: 0 known vulnerabilities at installation time.
- Installed Impeccable 4.11.1: context loader, polish/craft-floor workflow, explicit-file mechanical detector (`[]`), desktop/mobile screenshots.
- Visual inspection: homepage at 1440×1000 and 390×844; recruitment and team introduction at desktop/mobile sizes. Fixed artwork edge leakage observed in the first captures.
- Interactive browser verification: home, project list/detail, team page, members/profile, recruitment index, both application pages, support and missing-route view.
- Narrow browser viewport: no document overflow on tested public routes; fixed admin grid intrinsic-width overflow. Desktop public routes also stayed within the viewport.
- Editor: modify introduction → save → visit homepage → reload → verify persistence → restore original content.
- Editor: add a project → verify delete dialog → delete the new unsaved project → confirm original count restored.
- Unsaved changes: attempt route change → verify named confirmation dialog → continue editing preserves text; discard-and-leave returns home with saved content intact.
- Project filter: released category with zero entries shows the intended empty state.
- Mobile menu opens and permits navigation. Console error collection after route verification returned no errors.

## Not verified against a live service

- Supabase password authentication, actual admin role membership, SQL migration execution and RLS enforcement require a Supabase project. No credentials were provided. Implementation and setup instructions are included; no live service was changed.
- External application links are unset, so applications remain closed. No submissions were transmitted.
- Donation/payment facilities, domain purchase, GitHub publication and Vercel deployment were intentionally not performed.

Temporary screenshots are under `.qa/` (gitignored). The local demo is restricted to development mode and stores only this browser's public-content preview.

## Motion Ref update — 2026-11-28

- Installed `joepUI/motion-ref-skill` with the Codex skill installer and implemented its button, navigation, scroll, ambient and entry/exit guidance within the established Impeccable design.
- Production TypeScript/Vite build and the existing 9 tests passed after motion integration.
- Desktop and narrow mobile browser checks: no page overflow on home and recruitment; mobile menu expands, navigates, and closes with Escape while restoring button focus.
- FAQ: mouse, Enter and Space open/close it; collapsed answers have zero height and are excluded from accessibility/focus navigation.
- Pause control: both placements stay synchronized; CSS animation names become `none`, transitions and smooth scrolling stop; state survives reload; resuming restores motion.
- Scroll reveal inspection confirmed the three project-card delay values (0/60/120ms) and progressing transform/opacity values. Settled content is visible.
- Impeccable full-page screenshots inspected at 1440×1000 and 390×844 (`.qa/motion-home/`).
- Impeccable motion captures: FAQ entrance and exit, each normal and `prefers-reduced-motion`, at 1000×760. Four sets of 9 frames, matching viewport/scroll position, 0 detector findings. Normal duration 300ms; reduced duration 0ms with state change preserved. Filmstrips inspected.
- Independent Impeccable motion reviewer disposition: **ship**, scoped to FAQ opening/closing at 1000×760. No material fixes in that evidence scope.
- Scrolling to the footer sets the hero's ambient state to paused; computed CSS confirms `animation-play-state: paused`. Project filters can transition to the empty state and restore all three cards without overflow.
- Browser console error collection returned no errors during interactive checks.
- Source detector: no primary findings. Advisory findings concern the existing small-label type scale and rounded menu strokes, which are not fully enumerated in the design tokens.

Capture limitation: the motion-capture tool requires finite playback of at most 10 seconds, so it cannot measure the hero's 13-second infinite loop. Its running CSS state, manual pause, and rendered desktop/mobile layout were inspected in the browser. Captured frames do not establish device frame-rate performance. No real mobile hardware performance benchmark was performed.


## Profile photo update — 2026-11-28

- Member cards show **더보기** for every member; removed the example notices from the member list and profile detail.
- Added an admin photo picker, preview, replacement and removal. JPG/PNG/WebP only, up to 5 MiB; corrupt images are rejected before upload. A failed upload preserves the previous photo. Publication still requires **변경 사항 저장**.
- Created the live `profile-photos` Storage bucket with matching MIME/size restrictions. Registered admins alone can insert; public image delivery serves the profiles. Immutable object paths preserve current profiles and exported backups when drafts change.
- `npm run build` and all 17 unit tests passed. Existing large-bundle warning remains.
- `supabase/verify-profile-photos.sql` passed against the configured project: anonymous and non-admin inserts denied, admin insert allowed, all fixtures rolled back. Security advisor returned only the pre-existing Auth leaked-password protection warning.
- Browser: **더보기** opens the selected real member; removed detail notice is absent. Inspected desktop/mobile member-list captures. An isolated fixture using the real photo component confirmed the preview, pending/disabled state, unauthenticated-upload error without losing the current image, and removal back to the default image.
- Authenticated upload → save → refresh was not exercised because the test browser has no admin session. No production content was edited; frontend deployment was not performed.
# 자료실 검증 (2026-11-28)

- 사용자 흐름: 관리자 자료실 작성/미리보기 → 기존 콘텐츠 저장 → 자료실 분류·검색 → 게시물 읽기/그림 보기/음악 감상.
- `npm test`: 37 tests passed. 기존 콘텐츠·백업의 하위 호환, 네 가지 분류의 필수 콘텐츠, 중복 주소·잘못된 날짜·위험한 URL 차단, 검색·정렬, 파일 종류·용량·오류·고유 업로드 경로를 검사했습니다.
- 로컬 편집 체험의 실제 UI에서 네 분류 JSON 가져오기 → 저장 → 제목 수정 → 미리보기 → 저장 전 이동 차단 → 저장 → 자료실 반영 → 분류/검색/결과 없음/초기화 → 새로고침 유지 → 그림 상세를 확인했습니다. 콘솔 오류는 없었습니다. 실제 운영 콘텐츠를 검증용 게시물로 변경하지 않았습니다.
- 실제 Supabase `archive-media` 버킷과 관리자 전용 INSERT 정책을 생성했습니다. 익명/비관리자 거절, 등록된 관리자 허용을 트랜잭션 롤백으로 검증했습니다. 기존 공개 게시 데이터는 변경하지 않았습니다.
- 보안 advisor에서 추가 저장소 정책 문제는 없었습니다. 기존 Auth 유출 비밀번호 보호 경고는 동일하게 유지됩니다: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- 화면 캡처: `.qa/library`, `.qa/library-filled`, `.qa/library-article`, `.qa/library-editor`의 1440×1000 및 390×844. 채워진 목록·상세는 실제 App을 로컬 검증 데이터로 실행했으며 편집 캡처는 실제 ArchiveEditor 컴포넌트를 단독으로 렌더링했습니다. 첫 화면 검사도 1440×900 / 390×844에서 통과했습니다.
- 검증 한계: 실제 관리자 계정으로 브라우저에서 파일 업로드하는 흐름은 수행하지 않았습니다. 업로드 클라이언트는 단위 테스트, 실제 업로드 권한은 데이터베이스 정책 테스트로 확인했습니다. 운영 배포는 이번 작업에 포함하지 않았습니다.
- 추가 확인: 직접 개발일지 추가/작성/저장 및 삭제 확인창/삭제 저장을 실제 로컬 UI에서 검증했습니다. 실제 데이터베이스에서도 `archive` 배열을 기존 콘텐츠와 함께 저장/조회하는 과정을 롤백 트랜잭션으로 확인했습니다.
- 최종 `npm run build` 성공. 독립 화면 검토 결과는 **ship**이며 제공된 목록·그림 상세·편집 컴포넌트 캡처 범위에서 중대한 결함이 없었습니다. 기존 Vite 청크 크기 경고는 남아 있습니다.

## Public page cleanup — 2026-11-28

- Applied the requested copy, button and section removals across home, about, library, members, join and support. Removed the concept explanation from the project index, where that text was actually displayed.
- Renamed the members navigation, page title and profile breadcrumb to `팀원`. Library publishing remains available through the existing authenticated admin editor; its public management shortcut is removed.
- About now includes an email-only Contact link to `haewol.dev@gmail.com` and a history section. History is entered one item per line under admin → 홈 · 팀 소개 → 연혁; existing saved documents default to empty history without a migration. No historical events were invented.
- Removed the footer motion control and unused FAQ/share UI code. Operating-system reduced-motion preferences and existing saved pause preferences remain respected.
- Production build and 38 tests passed, including compatibility with content saved before the history field existed. Existing dependency annotation and bundle-size warnings remain.
- Browser checks covered all changed public pages at desktop and 390px mobile widths: removed text is absent, requested banners are absent, and no horizontal overflow was observed. Confirmed the application CTA, mobile team navigation, profile breadcrumb and mailto destination. No new browser console errors occurred after the final reload.
- The admin route still requires login. Live history publication was not exercised and no remote content was changed during verification.
- The Impeccable screenshot launcher could not start its Chromium process in this environment; screenshots and visual checks were completed through the connected browser instead.

## Home simplification and sticky header — 2026-11-28

- Removed the project subtitle, home team introduction, recruitment banner and support banner. The shared footer no longer contains the connections column.
- Made the shared header sticky at the top with responsive heights; adjusted anchor spacing and existing sticky panels to account for it. Mobile navigation stays below the header and scrolls within the viewport when needed.
- Production build passed. Desktop verification at scrollY 1116 confirmed header top 0 and height 92px. At 390px width and scrollY 1311, the header remained at top 0 with height 74px and the mobile menu opened directly below it.
- Confirmed requested home blocks and footer column are absent, mobile menu navigation works, no horizontal overflow is present, and the verification tab reported no console errors.

## Home section scrolling — 2026-11-28

- Production build and all 41 tests passed. Three new target-selection tests cover one-screen navigation, page boundaries/footer access, and reading oversized content in both directions.
- Desktop 1280×720: header 92px; each home panel 628px. A small wheel input moved from scrollY 0 to 628 with the projects panel aligned at y=92. Three rapid wheel inputs still stopped at 628. Up returned to 0; a later down reached the footer at maxScroll 978.
- ArrowDown from the first screen reached the projects screen. At 390×844, each panel was 770px, aligned below the 74px header. Keyboard focus on the second project moved the horizontal gallery to scrollLeft 340 with the card fully visible. No horizontal document overflow or console errors were observed.
- Navigating to /projects removed the document home-scroll class and restored scroll-snap-type none. Browser viewport override was reset after verification.
- Normal and reduced-motion frame capture both failed with “Page did not reach rest before the interaction.” No usable frames were produced. An independent motion source review found no confirmed implementation defect; its recapture verdict is an evidence limitation, not a visual approval. Frame-rate smoothness, physical touch gestures, and actual reduced-motion playback were not measured. The reduced-motion instant path was reviewed in source.

## About section scrolling — 2026-11-28

- Reused the home scroll behavior for About's overview, history and Contact. Renamed the shared hook, styles and target helper to section-scroll; other routes retain ordinary scrolling.
- Production build and all 41 tests passed. The existing bundle-size warning remains.
- Desktop 1280×720: each section is 628px below the 92px header. Small wheel inputs reached history at scrollY 628 and Contact at 1256; reverse input returned to history. Contact retains the requested mailto address.
- Mobile 390×844: history and Contact are 770px high. The longer overview remains readable using native scrolling (0 → 84 → 105), then small wheel inputs align history and Contact below the 74px header at scrollY 875 and 1645. No horizontal overflow was observed.
- Home still has two snap sections. Navigating to /projects clears the section-scroll class. No browser console errors were reported; the viewport override was reset. Motion timing and physical touch were not measured again.
# 홈 타이핑 / 레이어 해파리 — 2026-11-28

- 기존 테스트 5개 파일, 41개 테스트 통과. TypeScript 및 Vite 프로덕션 빌드 통과(기존 큰 번들·Zod 주석 경고는 유지).
- 실제 홈 화면의 데스크톱 1440×900, 모바일 390×844 캡처: `.qa/hero-after/`. IAB의 더 좁은 모바일 화면에서도 완료된 제목·소개 48개 문자가 모두 표시되고 가로 넘침이 없음을 확인.
- 실제 홈에서 PageDown → PageUp을 반복하고 타이핑 도중 다시 이탈하는 경로를 확인. 매 복귀 시 `data-typing=true`, 표시 문자 0개로 시작하고 48/48개까지 완료. 화면 밖에서는 공통 부유와 세 이미지 레이어 모두 `animation-play-state: paused`, 복귀하면 `running`.
- 생성한 네 WebP가 모두 로드되었고 브라우저 콘솔 오류 없음. 접근성 트리에는 타이핑 중에도 완전한 제목·소개가 한 번씩 존재.
- 모션 캡처: `.qa/hero-motion/normal/`, `.qa/hero-motion/reduced/`. 정규 도구는 무한 애니메이션을 지원하지 않아 동일 컴포넌트·스타일을 쓰는 `.qa/hero-motion/preview.html`에서 반복 횟수만 1회로 제한. 기존 작은 빛은 13초 대신 10초, 커서는 점멸 없이 캡처. 이 검증용 파일들은 배포에 포함되지 않음.
- 샘플 검토 결과: 레이어 연결부의 눈에 띄는 틈이나 튐 없음, 제목·소개 박스 위치 고정. 동작 줄이기 캡처는 애니메이션 0개이며 전체 문구와 정적인 해파리가 즉시 표시됨. 별도 motion reviewer의 해당 샘플 범위 판정은 `ship`.
- 캡처의 JS 타이머는 CSS 시간처럼 탐색되지 않으므로 영상 시간은 실제 타이핑 소요시간의 측정치가 아님. 실제 무한 루프 전체의 성능이나 모든 기기의 프레임률을 증명하는 결과는 아님.
