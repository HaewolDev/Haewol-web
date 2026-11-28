import { describe, expect, it } from 'vitest';
import { archiveEntrySchema, defaultContent, validateContent, type ArchiveEntry } from './content';
import { archiveCategory, createArchiveEntry, findArchiveEntries } from './archive';

const novel: ArchiveEntry = { id: 'sea-story', category: '소설', title: '바다의 이야기', author: '해월', date: '2026-11-28', summary: '한밤의 기록', body: '첫 번째 문단.\n\n두 번째 문단.', image: '', imageAlt: '', audio: '', link: '' };

describe('archive compatibility and publication boundaries', () => {
  it('loads old server content and backups without an archive field', () => {
    const { archive: _archive, ...legacy } = defaultContent;
    const result = validateContent(legacy);
    expect(result.archive).toEqual([]);
    expect(result.site).toEqual(defaultContent.site);
    expect(result.members).toEqual(defaultContent.members);
  });
  it('round-trips all four publication types through JSON backups', () => {
    const archive: ArchiveEntry[] = [novel,
      { ...novel, id: 'art', category: '그림', body: '', image: '/images/haewol-jellyfish.jpg', imageAlt: '보랏빛 해파리' },
      { ...novel, id: 'music', category: '음악', body: '', audio: 'https://example.com/song.mp3' },
      { ...novel, id: 'devlog', category: '개발일지' },
    ];
    expect(validateContent(JSON.parse(JSON.stringify({ ...defaultContent, archive }))).archive).toEqual(archive);
  });
  it.each(['소설', '개발일지'] as const)('requires a readable body for %s', category => {
    expect(archiveEntrySchema.safeParse({ ...novel, category, body: '  ' }).success).toBe(false);
  });
  it('requires media for artwork and either audio or a listening link for music', () => {
    expect(archiveEntrySchema.safeParse({ ...novel, category: '그림' }).success).toBe(false);
    expect(archiveEntrySchema.safeParse({ ...novel, category: '음악' }).success).toBe(false);
    expect(archiveEntrySchema.safeParse({ ...novel, category: '음악', body: '', link: 'https://soundcloud.com/haewol' }).success).toBe(true);
    expect(archiveEntrySchema.safeParse({ ...novel, image: '/images/art.jpg', imageAlt: '' }).success).toBe(false);
  });
  it.each(['javascript:alert(1)', 'data:text/html,unsafe', 'http://example.com/track.mp3', '//example.com/audio'])('rejects unsafe media and related links: %s', value => {
    for (const key of ['image', 'audio', 'link']) expect(archiveEntrySchema.safeParse({ ...novel, [key]: value }).success).toBe(false);
  });
  it('rejects duplicate routes, invalid dates and oversized stories', () => {
    expect(() => validateContent({ ...defaultContent, archive: [novel, novel] })).toThrow('중복');
    expect(archiveEntrySchema.safeParse({ ...novel, date: '2026-02-30' }).success).toBe(false);
    expect(archiveEntrySchema.safeParse({ ...novel, body: '가'.repeat(50001) }).success).toBe(false);
  });
  it('creates distinct draft addresses with a usable Korean calendar date', () => {
    const first = createArchiveEntry();
    expect(first.id).not.toBe(createArchiveEntry().id);
    expect(first.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('archive discovery', () => {
  const entries = [novel, { ...novel, id: 'older', title: '개발 노트', author: '빛', date: '2026-10-01', category: '개발일지' as const, body: 'Audio 시스템 작업' }];
  it('combines category with title, author, body and whitespace-normalized search', () => {
    expect(findArchiveEntries(entries, '전체', ' audio   빛 ').map(entry => entry.id)).toEqual(['older']);
    expect(findArchiveEntries(entries, '소설', 'audio')).toEqual([]);
    expect(findArchiveEntries(entries, '전체', '이야기')).toEqual([novel]);
    expect(archiveCategory('unknown')).toBe('전체');
  });
  it('sorts without mutating the saved content and supports empty results', () => {
    expect(findArchiveEntries(entries, '전체', '', 'oldest')[0].id).toBe('older');
    expect(findArchiveEntries(entries, '전체', '', 'newest')[0].id).toBe('sea-story');
    expect(findArchiveEntries(entries, '전체', '', 'title')[0].id).toBe('older');
    expect(entries[0].id).toBe('sea-story');
    expect(findArchiveEntries(entries, '음악', '')).toEqual([]);
  });
});
