import { describe, expect, it } from 'vitest';
import { sectionScrollTarget } from './section-scroll';

describe('full-page section scrolling', () => {
  const panels = [{ top: 0, height: 700 }, { top: 700, height: 700 }, { top: 1400, height: 300 }];
  it('advances one screen and returns to the previous screen', () => {
    expect(sectionScrollTarget(panels, 0, 1, 700, 1000)).toBe(700);
    expect(sectionScrollTarget(panels, 700, -1, 700, 1000)).toBe(0);
    expect(sectionScrollTarget(panels, 250, 1, 700, 1000)).toBe(700);
    expect(sectionScrollTarget(panels, 250, -1, 700, 1000)).toBe(0);
  });
  it('keeps the short footer reachable without jumping past the page end', () => {
    expect(sectionScrollTarget(panels, 700, 1, 700, 1000)).toBe(1000);
    expect(sectionScrollTarget(panels, 1000, -1, 700, 1000)).toBe(700);
    expect(sectionScrollTarget(panels, 1000, 1, 700, 1000)).toBeNull();
    expect(sectionScrollTarget(panels, 0, -1, 700, 1000)).toBeNull();
  });
  it('allows reading oversized content in both directions before leaving its panel', () => {
    const tallPanels = [{ top: 0, height: 700 }, { top: 700, height: 1200 }, { top: 1900, height: 300 }];
    expect(sectionScrollTarget(tallPanels, 0, 1, 700, 1500)).toBe(700);
    expect(sectionScrollTarget(tallPanels, 700, 1, 700, 1500)).toBeNull();
    expect(sectionScrollTarget(tallPanels, 950, 1, 700, 1500)).toBeNull();
    expect(sectionScrollTarget(tallPanels, 950, -1, 700, 1500)).toBeNull();
    expect(sectionScrollTarget(tallPanels, 1200, 1, 700, 1500)).toBe(1500);
    expect(sectionScrollTarget(tallPanels, 700, -1, 700, 1500)).toBe(0);
  });
});
