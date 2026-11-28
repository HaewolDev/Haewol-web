import { z } from 'zod';
import contentSnapshot from '../data/content-snapshot.json';

// Home and team introduction copy is maintained in the local snapshot.
// Server responses and imported backups cannot replace these fields.
const localIntroduction = {
  heroTitle: contentSnapshot.site.heroTitle,
  heroDescription: contentSnapshot.site.heroDescription,
  teamTitle: contentSnapshot.site.teamTitle,
  teamIntro: contentSnapshot.site.teamIntro,
  manifesto: contentSnapshot.site.manifesto,
};

const text = z.string().trim().min(1, '내용을 입력해 주세요.').max(12000, '내용이 너무 깁니다.');
const short = text.max(180, '180자 이내로 입력해 주세요.');
export const externalUrl = z.union([z.literal(''), z.string().url('올바른 URL을 입력해 주세요.').refine(value => /^https:\/\//i.test(value), 'https://로 시작하는 주소를 입력해 주세요.')]);
const imageUrl = z.union([z.literal(''), z.string().regex(/^\/images\/[a-zA-Z0-9_./-]+$/, '이미지 경로를 확인해 주세요.'), externalUrl]);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, '영문 소문자, 숫자, 하이픈만 사용할 수 있습니다.').max(80);

export const archiveCategories = ['소설', '그림', '음악', '개발일지'] as const;
export const archiveEntrySchema = z.object({
  id: slug,
  category: z.enum(archiveCategories),
  title: short,
  author: short.max(80, '작성자는 80자 이내로 입력해 주세요.'),
  date: z.iso.date('올바른 게시 날짜를 입력해 주세요.'),
  summary: z.string().trim().max(300, '소개는 300자 이내로 입력해 주세요.'),
  body: z.string().trim().max(50000, '본문은 50,000자 이내로 입력해 주세요.'),
  image: imageUrl,
  imageAlt: z.string().trim().max(300),
  audio: externalUrl,
  link: externalUrl,
}).superRefine((entry, context) => {
  const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message });
  if ((entry.category === '소설' || entry.category === '개발일지') && !entry.body) issue('body', '소설과 개발일지는 본문을 입력해 주세요.');
  if (entry.category === '그림' && !entry.image) issue('image', '게시할 그림을 올리거나 이미지 주소를 입력해 주세요.');
  if (entry.image && !entry.imageAlt) issue('imageAlt', '그림을 보지 못하는 독자를 위해 이미지 설명을 입력해 주세요.');
  if (entry.category === '음악' && !entry.audio && !entry.link) issue('audio', '음악 파일을 올리거나 감상 링크를 입력해 주세요.');
});
export type ArchiveEntry = z.infer<typeof archiveEntrySchema>;

export const projectSchema = z.object({
  id: slug, name: short, subtitle: short, genre: short,
  status: z.enum(['개발 중', '공개 예정', '출시']),
  description: text, theme: z.enum(['tide', 'orbit', 'garden']),
  image: imageUrl, link: externalUrl, featured: z.boolean(), demo: z.boolean(),
});
export const memberSchema = z.object({
  id: slug, name: short, role: short, tagline: short, bio: text,
  skills: short, theme: z.enum(['lilac', 'mint', 'rose', 'blue']),
  image: imageUrl, link: externalUrl, demo: z.boolean(),
});
const recruitmentSchema = z.object({
  title: short, description: text, roles: text, expectations: text,
  formUrl: externalUrl, open: z.boolean(),
});
export const contentSchema = z.object({
  version: z.literal(1),
  site: z.object({
    heroTitle: short, heroDescription: text, teamTitle: short, teamIntro: text,
    manifesto: text, supportMessage: text,
    history: z.string().trim().max(12000, '연혁은 12,000자 이내로 입력해 주세요.').default(''),
    contactEmail: z.union([z.literal(''), z.string().email('이메일 주소를 확인해 주세요.')]),
    discordUrl: externalUrl, githubUrl: externalUrl,
  }).transform(site => ({ ...site, ...localIntroduction })),
  projects: z.array(projectSchema).max(100),
  members: z.array(memberSchema).max(100),
  // Older saved documents and backups predate the library.
  archive: z.array(archiveEntrySchema).max(100, '자료실은 최대 100개까지 게시할 수 있습니다.').default([]),
  recruitment: z.object({ haewol: recruitmentSchema, igt: recruitmentSchema }),
}).superRefine((data, context) => {
  for (const key of ['projects', 'members', 'archive'] as const) {
    const ids = new Set<string>();
    data[key].forEach((entry, index) => {
      if (ids.has(entry.id)) context.addIssue({ code: z.ZodIssueCode.custom, path: [key, index, 'id'], message: '주소가 중복됩니다. 다른 슬러그를 입력해 주세요.' });
      ids.add(entry.id);
    });
  }
  for (const key of ['haewol', 'igt'] as const) {
    if (data.recruitment[key].open && !data.recruitment[key].formUrl) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['recruitment', key, 'formUrl'], message: '접수를 시작하려면 지원서 URL을 입력해 주세요.' });
    }
  }
});

export type SiteContent = z.infer<typeof contentSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Member = z.infer<typeof memberSchema>;

// Public content captured from site_content revision 25 on 2026-11-29.
// Use as the local baseline; App waits for the server load before mounting pages.
export const defaultContent: SiteContent = contentSchema.parse(contentSnapshot);

export function validateContent(input: unknown): SiteContent {
  const result = contentSchema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new Error(`${issue.path.join(' › ')}: ${issue.message}`);
  }
  return result.data;
}

export function isSafeLink(value: string) {
  return Boolean(value) && externalUrl.safeParse(value).success;
}
