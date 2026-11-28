# 자료실

Mode: Read (public index and detail), Operate (administrator editor).
Local extension of the existing Haewol visual system; code-led implementation.

## Direction contract

THESIS: Let visitors browse the team's fiction, artwork, music and development notes in one searchable library. Content leads; avoid fabricated sample publications.

OWN-WORLD: Inherit the dark sea background, lilac controls, mint accents, Manrope/Noto Sans KR, existing spacing and focus treatment. Readers may browse or listen for a long time in the site's established dark setting.

STORY: Open 자료실 from navigation, choose a category or search, then read a complete piece, inspect the original artwork or play audio. Registered administrators add, edit and remove publications through the existing editor and save flow.

FIRST VIEWPORT: A compact 자료실 heading with one sentence of context and a 게시물 관리 link, five category filters, search and ordering controls, then real results or an honest empty state. Mobile stacks controls without horizontal overflow.

INTERACTION: Category selection and search update the result count and URL so returning from a piece restores the browsing context. Playback uses native controls without autoplay. Writing and preview share the same article renderer.

CONSTRAINTS: Preserve existing content, auth, revisions, backup and unsaved-change protection. File uploads are public and administrator-only. Saving publishes immediately; there are no private drafts in the public content document. No new visual assets or runtime dependencies.

FORM: Local feature extension with a searchable index, reading detail, and existing administrator form conventions; seed: none (pinned). Scope: “자료실 만들고 소설 그림 음악 개발일지 게시할 수 있는 공간”. The incumbent site establishes the visual language.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Finish evidence

Finish reviewer disposition: **ship**, scoped to the supplied desktop/mobile library index, artwork detail and editor-component captures. No material findings in that scope. Actual authenticated browser uploads, audio playback and whole admin-shell screenshots were not included in the review. Existing color, typography, radius, field, button and focus conventions were compared against `src/styles.css`; this ordinary extension preserves `DESIGN.md` and its sidecar. No shipping raster was created or changed. Test fixtures and captures remain under ignored `.qa/`.
