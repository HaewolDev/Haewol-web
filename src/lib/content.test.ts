import { describe, expect, it } from 'vitest';
import { defaultContent, validateContent } from './content';

describe('public content boundaries', () => {
  it('accepts the initial content and an empty roster/project list', () => {
    expect(validateContent(defaultContent).version).toBe(1);
    expect(validateContent({ ...defaultContent, projects: [], members: [] }).projects).toEqual([]);
  });
  it('keeps local introduction copy when loading server content or importing a backup', () => {
    const incoming = structuredClone(defaultContent);
    const fields = ['heroTitle', 'heroDescription', 'teamTitle', 'teamIntro', 'manifesto'] as const;
    for (const field of fields) incoming.site[field] = '이전 소개 문구';
    incoming.site.history = '2026.11 새로운 연혁';
    incoming.site.supportMessage = '새 후원 안내';
    incoming.projects[0].name = '새 프로젝트 이름';
    incoming.members[0].bio = '새 팀원 소개';

    const loaded = validateContent(incoming);
    for (const field of fields) expect(loaded.site[field]).toBe(defaultContent.site[field]);
    expect(loaded.site.history).toBe(incoming.site.history);
    expect(loaded.site.supportMessage).toBe(incoming.site.supportMessage);
    expect(loaded.projects[0].name).toBe(incoming.projects[0].name);
    expect(loaded.members[0].bio).toBe(incoming.members[0].bio);
    expect(incoming.site.heroTitle).toBe('이전 소개 문구');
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
