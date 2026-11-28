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
