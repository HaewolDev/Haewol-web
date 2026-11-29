# Asset provenance

| Asset | Source | Use |
| --- | --- | --- |
| `public/images/haewol-jellyfish.jpg` | User-supplied `C:/Users/user/Downloads/97af86cafc168ede502d698b7d6994c5.jpg`, copied unchanged | Homepage art and team introduction. Original image contains a creator signature; no authorship or license is claimed. Confirm publication permission before launch. |
| `public/favicon.svg` and `JellyfishMark` | Original geometric SVG authored for this project | Team identity placeholder |
| Project cover compositions | CSS typography and geometric orbits, authored for this project | Explicitly labeled fictional concept examples |
| Member avatars | Original geometric jellyfish mark on colored fields | Explicitly labeled role examples |
| `public/fonts/뚝딱감자체.ttf` (Tuktakpotato) | User-supplied TTF, preserved unchanged | Site-wide primary font, including editor and Markdown code; single weight (500 in font metadata), preloaded with `font-display: swap` |
| Noto Sans KR Variable | Fontsource npm package, OFL-1.1 | Self-hosted fallback for glyphs missing from the supplied font; license file in the installed package |
| UI icons | lucide-react, ISC | Navigation, controls, status indicators |

The original image is preserved. The homepage now uses four separately generated layers in `public/images/jellyfish/`: `background.webp`, `bell.webp`, `arms.webp`, and `foreground.webp`. They were made with the built-in image generation tool using the original as the edit target, then encoded as WebP with alpha preserved (348,298 bytes total). The original image remains the loading/error fallback and the team introduction image. Full generation prompts are recorded in [jellyfish-generation.md](jellyfish-generation.md).
