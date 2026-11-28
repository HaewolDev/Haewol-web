import { describe, expect, it } from 'vitest';
import { defaultContent, validateContent } from './content';

describe('public content boundaries', () => {
  it('accepts the initial content and an empty roster/project list', () => {
    expect(validateContent(defaultContent).version).toBe(1);
    expect(validateContent({ ...defaultContent, projects: [], members: [] }).projects).toEqual([]);
  });
  it('loads existing saved content without history and preserves it when added', () => {
    const { history: _history, ...legacySite } = defaultContent.site;
    const legacy = { ...defaultContent, site: legacySite };
    expect(validateContent(legacy).site.history).toBe('');
    const history = '2025.03 팀 결성\n2026.06 첫 프로젝트 공개';
    expect(validateContent({ ...legacy, site: { ...legacySite, history } }).site.history).toBe(history);
  });
  it.each(['javascript:alert(1)', 'data:text/html,unsafe', 'http://example.com', '//example.com'])('rejects unsafe public links: %s', link => {
    const data = structuredClone(defaultContent);
    data.site.githubUrl = link;
    expect(() => validateContent(data)).toThrow();
  });
  it('does not let an admin open recruitment without a working form address', () => {
    const data = structuredClone(defaultContent);
    data.recruitment.igt.open = true;
    expect(() => validateContent(data)).toThrow('지원서 URL');
    data.recruitment.igt.formUrl = 'https://forms.example.com/haewol-igt';
    expect(validateContent(data).recruitment.igt.open).toBe(true);
  });
  it('rejects duplicate project routes and invalid member slugs', () => {
    const data = structuredClone(defaultContent);
    data.projects[1].id = data.projects[0].id;
    expect(() => validateContent(data)).toThrow('중복');
    data.projects = [];
    data.members[0].id = '../admin';
    expect(() => validateContent(data)).toThrow();
  });
  it('rejects malformed imports and unknown schema versions', () => {
    expect(() => validateContent({ version: 1, site: {} })).toThrow();
    expect(() => validateContent({ ...defaultContent, version: 2 })).toThrow();
  });
  it('requires nonblank editorial content and supports local image paths', () => {
    const data = structuredClone(defaultContent);
    data.projects[0].image = '/images/haewol-jellyfish.jpg';
    expect(validateContent(data).projects[0].image).toBe('/images/haewol-jellyfish.jpg');
    data.site.heroTitle = '   ';
    expect(() => validateContent(data)).toThrow();
  });
});
