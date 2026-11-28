# Jellyfish layers

Generated with the built-in `image_gen` tool on 2026-11-28, using the user-supplied `public/images/haewol-jellyfish.jpg` as the edit target. The original remains unchanged. Each layer was generated in a separate call, then encoded as WebP with FFmpeg (quality 88), preserving alpha. These are layered animation assets, not a Cubism model.

## Saved assets and prompts

### public/images/jellyfish/background.webp

Transparent background: false.

Use case: precise-object-edit. Input image: the original HAEWOL jellyfish illustration, an edit target and strict style/color reference. Create one production raster layer for a Live2D-like website illustration. Preserve the luminous hand-painted lavender, violet, mint, icy cyan and pink coloring, soft pearlescent highlights, fine starry speckles, and flowing translucent material of the reference. Portrait canvas, same 500:707 aspect and identical framing as the reference. No labels, no UI, no new text. Output ONLY the clean background plate: remove the entire large central jellyfish, including its bell and ALL flowing tentacles, ribbons and thin filament lines, and seamlessly fill those regions with the original dark indigo/plum underwater-space background. Keep the small ringed planet at upper left, its moon, and the few small pastel stars. Keep the background dark and quiet, matching original shading. No jellyfish, no bright ribbons, no big new nebula.

### public/images/jellyfish/bell.webp

Transparent background: true.

Use case: precise-object-edit. Input image: the original HAEWOL jellyfish illustration, an edit target and strict style/color reference. Create one production raster layer for a Live2D-like website illustration. Preserve the luminous hand-painted lavender, violet, mint, icy cyan and pink coloring, soft pearlescent highlights, fine starry speckles, and flowing translucent material of the reference. Portrait canvas, same 500:707 aspect and identical framing as the reference. No labels, no UI, no new text. Output ONLY the isolated jellyfish BELL/CAP and the luminous narrow underside at the top of the jellyfish, on genuine transparent alpha. The dome must occupy exactly the same position and size as the original: roughly x=40%-94%, y=6%-38% of the full portrait canvas. Keep original curved outline, purple translucent dome, cyan underside and pink highlights. Remove background, planet, stars, ALL long hanging arms, thin tentacles and lower ribbons. The narrow underside can extend to y=39% to cover the attachment of separate arms. All other canvas pixels transparent. Do not recenter, zoom, enlarge, add outline or add cast shadow.

### public/images/jellyfish/arms.webp

Transparent background: true.

Use case: precise-object-edit. Input image: the original HAEWOL jellyfish illustration, an edit target and strict style/color reference. Create one production raster layer for a Live2D-like website illustration. Preserve the luminous hand-painted lavender, violet, mint, icy cyan and pink coloring, soft pearlescent highlights, fine starry speckles, and flowing translucent material of the reference. Portrait canvas, same 500:707 aspect and identical framing as the reference. No labels, no UI, no new text. Output ONLY the main central flowing oral arms of the jellyfish as one isolated transparent layer. They attach beneath the bell around x=62%, y=27%, cascading down through the center and sweeping toward the right/lower edge to y=96%, matching the original position and scale. Preserve the beautifully ruffled, luminous broad icy cyan and lavender translucent ribbons and their violet shading/sparkles. Remove the dome/cap itself, the background, planets, stars, and thin hairlike tentacles. Omit the enormous foreground ribbons that cross from the left bottom edge. Reconstruct the small obscured root naturally so this layer can go BEHIND the separately composited bell. Genuine transparent alpha throughout the rest. Do not recenter, zoom or add an outline.

### public/images/jellyfish/foreground.webp

Transparent background: true.

Use case: precise-object-edit. Input image: the original HAEWOL jellyfish illustration, an edit target and strict style/color reference. Create one production raster layer for a Live2D-like website illustration. Preserve the luminous hand-painted lavender, violet, mint, icy cyan and pink coloring, soft pearlescent highlights, fine starry speckles, and flowing translucent material of the reference. Portrait canvas, same 500:707 aspect and identical framing as the reference. No labels, no UI, no new text. Output ONLY the foreground flowing ribbons and fine filament tentacles on genuine transparent alpha. Preserve the original broad translucent lavender/mint ribbon entering from x=0,y=49%, curving across the lower middle around y=70%, and the violet/cyan foreground flowing ribbons along y=83%-100%. Include several fine long dark-violet threadlike filaments curling from approximately x=55%,y=26% down across the lower area, with natural slender tapered ends. Keep their original composition, scale, painted texture, sparkles and gentle shading. Remove ALL background, planets, stars, bell/cap and central thick vertical oral arms. This will overlay separate central arms and sit behind a separate bell. Do not recenter, zoom or add text. Clear empty space in the upper half except for the thin filaments.
