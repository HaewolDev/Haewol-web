import { z } from 'zod';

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
  }),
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

export const defaultContent: SiteContent = {
  version: 1,
  archive: [],
  site: {
    heroTitle: '상상의 바다에,\n우리만의 빛을.',
    heroDescription: '작은 상상이 모여 하나의 세계가 되는 곳.\n우리는 게임을 만드는 팀, 해월입니다.',
    teamTitle: '각자의 빛으로,\n하나의 바다를 만듭니다.',
    teamIntro: '깊은 바다에서 스스로 빛을 내는 해파리처럼, 해월은 우리만의 색을 가진 게임을 꿈꿉니다. 서로 다른 취향과 가능성이 만나, 아직 세상에 없던 경험을 만들어 갑니다.',
    manifesto: '누군가의 마음에 오래 머무는 장면.\n다시 한번 돌아가고 싶은 세계.\n우리는 그런 게임을 만들고 싶습니다.',
    supportMessage: '좋아하는 것을 만드는 일이 계속될 수 있도록. 해월의 다음 이야기를 응원해 주세요. 후원 방법이 준비되면 이곳에서 가장 먼저 안내하겠습니다.',
    history: '',
    contactEmail: '', discordUrl: '', githubUrl: '',
  },
  projects: [
    { id: 'echoes-of-the-tide', name: '잔향의 바다', subtitle: 'ECHOES OF THE TIDE', genre: '탐험 · 어드벤처', status: '개발 중', description: '빛을 잃은 바다를 여행하며 잊힌 기억의 조각을 찾아가는 이야기. 작은 해파리의 시선으로, 고요한 심해가 품은 세계를 상상합니다.\n\n이 프로젝트는 웹사이트 구성을 보여 주기 위한 예시입니다. 실제 게임 소개와 이미지로 관리자 화면에서 교체해 주세요.', theme: 'tide', image: '', link: '', featured: true, demo: true },
    { id: 'moonlit-delivery', name: '달빛 우편소', subtitle: 'MOONLIT DELIVERY', genre: '스토리 · 퍼즐', status: '공개 예정', description: '밤하늘에 흩어진 마음을 이어 주는 작은 우편소. 별과 별 사이를 건너며 누구에게도 전하지 못한 이야기를 배달하는 게임 콘셉트입니다.\n\n실제 개발 프로젝트가 아닌 화면 구성용 예시입니다.', theme: 'orbit', image: '', link: '', featured: true, demo: true },
    { id: 'jelly-garden', name: '해파리 정원', subtitle: 'JELLY GARDEN', genre: '캐주얼 · 시뮬레이션', status: '공개 예정', description: '나만의 속도로 가꾸는 바닷속 작은 정원. 서로 다른 빛을 가진 해파리들이 머무는 공간을 상상합니다.\n\n실제 개발 프로젝트가 아닌 화면 구성용 예시입니다.', theme: 'garden', image: '', link: '', featured: true, demo: true },
  ],
  members: [
    { id: 'planning', name: '이야기를 그리는 사람', role: '기획 · 스토리', tagline: '작은 질문에서 새로운 세계를 발견합니다.', bio: '게임의 첫 아이디어부터 플레이어가 만날 마지막 장면까지, 경험의 흐름을 그립니다.\n\n팀원 프로필의 예시입니다. 실제 이름, 소개, 활동 분야로 교체해 주세요.', skills: '게임 기획, 세계관, 내러티브', theme: 'lilac', image: '', link: '', demo: true },
    { id: 'development', name: '상상을 움직이는 사람', role: '프로그래밍', tagline: '머릿속의 상상이 손끝에서 움직이도록.', bio: '작은 움직임 하나부터 게임을 이루는 시스템까지, 아이디어를 플레이 가능한 경험으로 만듭니다.\n\n팀원 프로필의 예시입니다. 실제 팀원 정보로 교체해 주세요.', skills: '클라이언트, 게임 시스템, 도구 개발', theme: 'mint', image: '', link: '', demo: true },
    { id: 'art', name: '세계에 색을 입히는 사람', role: '아트 · 디자인', tagline: '오래 기억될 한 장면을 그립니다.', bio: '색과 형태, 움직임으로 게임의 세계에 표정을 더합니다.\n\n팀원 프로필의 예시입니다. 실제 팀원 정보로 교체해 주세요.', skills: '콘셉트 아트, 캐릭터, UI 디자인', theme: 'rose', image: '', link: '', demo: true },
    { id: 'sound', name: '마음을 울리는 사람', role: '사운드 · 음악', tagline: '눈을 감아도 떠오르는 세계를 만듭니다.', bio: '세계의 공기와 감정을 소리로 채웁니다.\n\n팀원 프로필의 예시입니다. 실제 팀원 정보로 교체해 주세요.', skills: '작곡, 효과음, 사운드 디자인', theme: 'blue', image: '', link: '', demo: true },
  ],
  recruitment: {
    haewol: { title: '당신의 빛을 더해 주세요.', description: '게임을 좋아하는 마음에서, 함께 만드는 즐거움으로. 해월의 일원이 되어 우리만의 세계를 만들어 갈 동료를 기다립니다.', roles: '게임 기획 · 스토리\n클라이언트 · 게임 프로그래밍\n2D / 3D 아트 · UI 디자인\n사운드 · 음악', expectations: '만들고 싶은 게임에 대한 이야기를 들려주세요.\n함께 작업하며 소통하는 과정을 소중히 여겨요.\n작은 결과물이라도 당신의 시선이 담겨 있다면 좋아요.', formUrl: '', open: false },
    igt: { title: '해월 IGT의 팀원이 되어 주세요.', description: 'IGT는 인디게임팀을 뜻합니다. 해월 IGT에서 함께 게임을 만들어 갈 팀원을 모집합니다. 관심 있는 분야와 만들고 싶은 게임 이야기를 들려주세요.', roles: '개인 · 팀원 지원\n자기소개와 관심 있는 분야\n본인의 작업물 또는 포트폴리오\n함께 만들고 싶은 게임 이야기', expectations: '본인을 소개하고 참여하고 싶은 분야를 알려주세요.\n직접 만든 작업물이나 참여한 프로젝트가 있다면 소개해 주세요.\n세부 모집 분야와 활동 안내는 모집 공고에서 확인해 주세요.', formUrl: '', open: false },
  },
};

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
