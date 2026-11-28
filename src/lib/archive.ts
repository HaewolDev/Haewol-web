import { archiveCategories, type ArchiveEntry } from './content';

export function archiveCategory(value: string | null) {
  return archiveCategories.find(category => category === value) ?? '전체';
}

export function findArchiveEntries(entries: ArchiveEntry[], category: string, query: string, order = 'newest') {
  const words = query.normalize('NFC').trim().toLocaleLowerCase('ko').split(/\s+/).filter(Boolean);
  return entries.filter(entry => {
    if (category !== '전체' && entry.category !== category) return false;
    const haystack = `${entry.title} ${entry.author} ${entry.summary} ${entry.body}`.normalize('NFC').toLocaleLowerCase('ko');
    return words.every(word => haystack.includes(word));
  }).sort((a, b) => {
    if (order === 'title') return a.title.localeCompare(b.title, 'ko');
    return order === 'oldest' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
  });
}

export function createArchiveEntry(): ArchiveEntry {
  const date = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value;
  return { id: `post-${crypto.randomUUID()}`, category: '소설', title: '', author: '해월', date: `${part('year')}-${part('month')}-${part('day')}`, summary: '', body: '', image: '', imageAlt: '', audio: '', link: '' };
}
