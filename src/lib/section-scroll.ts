export type ScrollPanel = { top: number; height: number };

/** A tall panel keeps native scrolling until its last screen has been read. */
export function sectionScrollTarget(panels: ScrollPanel[], position: number, direction: 1 | -1, viewportHeight: number, maxScroll: number): number | null {
  const tolerance = 2;
  for (const panel of panels) {
    const lastScreen = panel.top + Math.max(0, panel.height - viewportHeight);
    if (lastScreen <= panel.top + tolerance) continue;
    if (direction > 0 && position >= panel.top - tolerance && position < lastScreen - tolerance) return null;
    if (direction < 0 && position > panel.top + tolerance && position <= lastScreen + tolerance) return null;
  }
  const stops = [...new Set([0, ...panels.map(panel => Math.max(0, Math.min(panel.top, maxScroll))), maxScroll])].sort((a, b) => a - b);
  return direction > 0
    ? stops.find(stop => stop > position + tolerance) ?? null
    : stops.reverse().find(stop => stop < position - tolerance) ?? null;
}
