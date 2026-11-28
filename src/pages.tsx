import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ExternalLink, Heart, Sparkles, Users, Waves, Gamepad2, Sprout, Plus, Mail, Download } from 'lucide-react';
import { FaqItem, EmptyState, JellyfishMark, JoinBanner, MemberAvatar, PageHeading, ProjectArtwork, ProjectCard, SupportHint } from './components';
import { useContent } from './lib/store';
import { HeroArtwork, MotionToggle } from './motion';

export function Home() {
  const { content } = useContent();
  const featured = content.projects.filter(p => p.featured).slice(0, 3);
  return <>
    <section className="hero"><HeroArtwork/><div className="hero-content"><h1 data-reveal>{content.site.heroTitle}</h1><p data-reveal data-reveal-delay="60">{content.site.heroDescription}</p><div className="hero-actions" data-reveal data-reveal-delay="120"><Link to="/projects" className="button button-primary">우리의 프로젝트 <Gamepad2 size={18}/></Link><Link to="/join" className="button button-ghost">함께 만들어요 <Plus size={17}/></Link></div></div><div className="hero-bottom"><div className="hero-signature"><span className="tiny-jelly"><JellyfishMark/></span><span>작은 빛들이 모여 만드는,<br/><strong>끝없는 가능성의 바다</strong></span></div><div className="hero-tools"><MotionToggle/><a href="#our-projects" className="scroll-cue"><span>아래로 탐험하기</span><span className="scroll-line"/></a></div></div></section>
    <section id="our-projects" className="section projects-home"><div className="section-heading" data-reveal="fade"><div><h2>우리가 만드는 세계</h2><p>서로 다른 상상, 같은 설렘으로.</p></div><Link className="text-link" to="/projects">모든 프로젝트 보기 <Plus size={16}/></Link></div>{featured.length ? <div className="project-grid">{featured.map((project, index) => <ProjectCard key={project.id} project={project} index={index}/>)}</div> : <EmptyState title="새로운 세계를 준비하고 있어요." description="해월의 첫 번째 프로젝트를 이곳에서 만나보세요."/>}{featured.some(p => p.demo) && <p className="example-note">현재 프로젝트는 화면 구성을 위한 예시입니다.</p>}</section>
    <section className="about-home section"><div className="about-emblem" data-reveal="fade" aria-hidden="true"><span className="emblem-ring ring-a"/><span className="emblem-ring ring-b"/><JellyfishMark/><span className="emblem-caption">A SEA OF POSSIBILITIES</span></div><div className="about-home-copy"><h2>{content.site.teamTitle}</h2><p>{content.site.teamIntro}</p><Link className="text-link" to="/about">해월의 이야기 <Plus size={16}/></Link></div></section>
    <div className="section section-bottom"><JoinBanner/><SupportHint/></div>
  </>;
}

export function Projects() {
  const { content } = useContent();
  const [filter, setFilter] = useState('전체');
  const projects = content.projects.filter(project => filter === '전체' || project.status === filter);
  return <div className="page-container"><PageHeading title="우리가 만드는 세계" description="상상을 플레이할 수 있는 순간으로. 해월의 프로젝트를 만나보세요."/><div className="filter-row" aria-label="프로젝트 상태 필터">{['전체', '개발 중', '공개 예정', '출시'].map(item => <button key={item} aria-pressed={filter === item} className={`filter-button ${filter === item ? 'selected' : ''}`} onClick={() => setFilter(item)}>{item}<span>{item === '전체' ? content.projects.length : content.projects.filter(p => p.status === item).length}</span></button>)}</div><div aria-live="polite">{projects.length ? <div className="project-grid">{projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index}/>)}</div> : <EmptyState title="아직 이 단계의 프로젝트는 없어요." description="다른 필터에서 해월이 준비하는 세계를 살펴보세요."/>}</div>{content.projects.some(p => p.demo) && <p className="example-note">‘콘셉트 예시’ 표시는 실제 개발작이 아닌 화면 구성용 콘텐츠입니다.</p>}<JoinBanner/></div>;
}

export function ProjectDetail() {
  const { id } = useParams();
  const { content } = useContent();
  const project = content.projects.find(item => item.id === id);
  if (!project) return <NotFound/>;
  return <div className="page-container detail-page"><Link to="/projects" className="breadcrumb">프로젝트 / {project.name}</Link><div className="detail-title" data-reveal><h1>{project.name}</h1><span className="status status-active">{project.status}</span></div><p className="detail-subtitle">{project.subtitle}</p><ProjectArtwork project={project} large/><div className="detail-body"><div><h2>이 세계에 대하여</h2><p className="preserve-lines">{project.description}</p>{project.demo && <div className="notice">화면 구성을 위한 예시 프로젝트입니다. 실제 게임 정보는 준비 후 공개됩니다.</div>}</div><aside><div className="fact"><span>장르</span><strong>{project.genre}</strong></div><div className="fact"><span>개발</span><strong>해월 HAEWOL</strong></div><div className="fact"><span>진행 상태</span><strong>{project.status}</strong></div>{project.link ? <a className="button button-primary" href={project.link} target="_blank" rel="noreferrer">프로젝트 방문하기 <ExternalLink size={16}/></a> : <span className="unavailable-note">플레이 링크를 준비하고 있어요.</span>}</aside></div><Link to="/projects" className="button button-outline">전체 프로젝트로 돌아가기</Link></div>;
}

export function About() {
  const { content } = useContent();
  return <div className="page-container"><PageHeading title="우리는 해월입니다." description="서로 다른 빛이 만나, 하나의 세계가 되는 곳."/><section className="about-intro"><div className="about-image"><img src="/images/haewol-jellyfish.jpg" alt="보랏빛 바다에서 민트색과 라일락빛으로 빛나는 해파리"/><span>HAEWOL · A SEA OF POSSIBILITIES</span></div><div><h2>{content.site.teamTitle}</h2><p>{content.site.teamIntro}</p><p className="manifesto">{content.site.manifesto}</p></div></section><section className="values-section"><h2>우리가 소중히 여기는 것</h2><div className="value-row"><Sparkles/><h3>우리만의 색</h3><p>익숙한 정답보다 마음이 움직이는 아이디어를. 각자의 시선에서 출발하는 게임을 꿈꿉니다.</p></div><div className="value-row"><Users/><h3>함께 만드는 즐거움</h3><p>서로의 생각을 듣고, 작은 발견을 나누며. 혼자서는 만들 수 없던 세계를 함께 완성합니다.</p></div><div className="value-row"><Waves/><h3>계속되는 탐험</h3><p>작은 시도도 다음 항해를 위한 한 걸음. 만드는 과정에서 배우고, 그 배움을 다음 게임에 담습니다.</p></div></section><div className="team-link-band"><div><h2>이 바다를 밝히는 사람들</h2><p>기획, 코드, 그림, 소리. 서로 다른 언어로 하나의 게임을 만듭니다.</p></div><Link className="button button-outline" to="/members">팀원 만나보기</Link></div><JoinBanner/></div>;
}

export function Members() {
  const { content } = useContent();
  return <div className="page-container"><PageHeading title="함께하는 사람들" description="각자의 취향과 재능으로, 해월의 세계를 넓혀 갑니다."/>{content.members.length ? <div className="member-grid">{content.members.map((member, index) => <Link to={`/members/${member.id}`} key={member.id} className="member-card" data-reveal data-reveal-delay={Math.min(index, 5) * 60}><MemberAvatar member={member}/><div className="member-card-copy"><span className="member-role">{member.role}</span><h2>{member.name}</h2><p>{member.tagline}</p>{member.demo && <span className="small-tag">프로필 예시</span>}</div></Link>)}</div> : <EmptyState title="우리의 동료들을 곧 소개할게요." description="서로 다른 빛으로 해월을 채워 가는 사람들입니다."/>}{content.members.some(m => m.demo) && <p className="example-note">현재 프로필은 역할별 예시이며, 실제 팀원 명단이 아닙니다.</p>}<JoinBanner/></div>;
}

export function MemberDetail() {
  const { id } = useParams();
  const { content } = useContent();
  const member = content.members.find(item => item.id === id);
  if (!member) return <NotFound/>;
  return <div className="page-container profile-page"><Link to="/members" className="breadcrumb">함께하는 사람들 / 프로필</Link><div className="profile-layout" data-reveal><MemberAvatar member={member} large/><div className="profile-copy"><h1>{member.name}</h1><p className="profile-role">{member.role}</p><blockquote>{member.tagline}</blockquote><p className="preserve-lines">{member.bio}</p><h2>함께 만드는 분야</h2><div className="skill-tags">{member.skills.split(',').map(skill => <span key={skill}>{skill.trim()}</span>)}</div>{member.link && <a className="button button-outline" href={member.link} target="_blank" rel="noreferrer">포트폴리오 보기 <ExternalLink size={16}/></a>}{member.demo && <p className="example-note">실제 팀원이 아닌 프로필 구성 예시입니다.</p>}</div></div><Link className="text-link" to="/members">모든 팀원 보기 <Plus size={16}/></Link></div>;
}

const faqs = [
  ['해월 지원과 해월 IGT 지원은 어떻게 다른가요?', '해월 지원은 팀원으로 함께하고 싶은 개인을 위한 창구입니다. 해월 IGT 지원은 인디게임팀 단위로 지원하는 별도의 창구입니다.'],
  ['IGT는 무슨 뜻인가요?', 'IGT는 인디게임팀을 뜻합니다. 팀의 소개와 프로젝트를 바탕으로 함께할 가능성을 이야기하는 지원 경로입니다.'],
  ['지금 바로 지원할 수 있나요?', '각 지원 페이지에서 접수 상태를 확인해 주세요. 접수 준비 중에는 지원서를 받지 않으며, 공식 지원서가 연결되면 지원 버튼이 활성화됩니다.'],
  ['어떤 자료를 준비하면 좋을까요?', '개인 지원은 자기소개와 참여하고 싶은 분야, 본인의 작업물을 준비해 주세요. IGT 지원은 팀 소개, 구성원, 프로젝트 현황과 협업 제안을 준비하면 좋습니다. 세부 기준은 모집 공고를 확인해 주세요.'],
];

export function Join() {
  const { content } = useContent();
  return <div className="page-container"><PageHeading title={'우리의 다음 장면에,\n당신을 초대합니다.'} description="하나의 재능도, 하나의 팀도. 해월과 함께할 방법을 찾아보세요."/><div className="join-options"><Link to="/join/haewol" className="join-option" data-reveal><div className="join-option-icon"><JellyfishMark/></div><h2>해월 지원하기</h2><p>나의 상상을 함께 만들 동료를 찾고 있다면.<br/>해월의 팀원으로 함께해요.</p><div className="join-option-footer"><span>개인 · 팀원 지원</span><span className="outline-chip">{content.recruitment.haewol.open ? '지원 안내 보기' : '접수 준비 중'}</span></div></Link><Link to="/join/igt" className="join-option option-igt" data-reveal data-reveal-delay="60"><div className="join-option-icon"><Users size={45} strokeWidth={1}/></div><h2>해월 IGT 지원하기</h2><p>우리 팀의 세계를 더 넓게 펼치고 싶다면.<br/>인디게임팀으로 함께해요.</p><div className="join-option-footer"><span>인디게임팀 단위 지원</span><span className="outline-chip">{content.recruitment.igt.open ? '지원 안내 보기' : '접수 준비 중'}</span></div></Link></div><section className="faq-section"><h2>궁금한 이야기</h2><div>{faqs.map(([question, answer]) => <FaqItem key={question} question={question} answer={answer}/>)}</div></section></div>;
}

export function JoinDetail() {
  const { type } = useParams();
  const { content } = useContent();
  if (type !== 'haewol' && type !== 'igt') return <NotFound/>;
  const recruitment = content.recruitment[type];
  const active = recruitment.open && Boolean(recruitment.formUrl);
  return <div className="page-container"><Link to="/join" className="breadcrumb">모집 안내 / {type === 'haewol' ? '해월 지원하기' : '해월 IGT 지원하기'}</Link><PageHeading title={recruitment.title} description={recruitment.description}/><div className="recruit-layout"><div><section className="recruit-section"><h2>{type === 'haewol' ? '함께할 분야' : 'IGT 지원 안내'}</h2><ul className="check-list">{recruitment.roles.split('\n').filter(Boolean).map(role => <li key={role}><Check size={18}/>{role}</li>)}</ul></section><section className="recruit-section"><h2>{type === 'haewol' ? '이런 이야기를 기다려요' : '팀의 이야기를 들려주세요'}</h2><p className="preserve-lines">{recruitment.expectations}</p></section><section className="recruit-section"><h2>함께하기까지</h2><ol className="recruit-steps"><li><span>지원서 작성</span><p>나와 우리 팀의 이야기를 전달해요.</p></li><li><span>이야기 나누기</span><p>서로의 생각과 방향을 알아가요.</p></li><li><span>새로운 시작</span><p>함께할 방식과 일정을 정해요.</p></li></ol><p className="example-note">세부 절차와 일정은 모집 안내에서 확정됩니다.</p></section></div><aside className="application-panel"><JellyfishMark/><h2>{type === 'haewol' ? '해월 지원하기' : '해월 IGT 지원하기'}</h2><p>{type === 'haewol' ? '개인 · 팀원 지원' : 'IGT = 인디게임팀 · 팀 단위 지원'}</p><span className={`status ${active ? 'status-active' : 'status-quiet'}`}>{active ? '지원 접수 중' : '접수 준비 중'}</span>{active ? <a className="button button-primary" href={recruitment.formUrl} target="_blank" rel="noreferrer">공식 지원서 작성 <ExternalLink size={16}/></a> : <><button className="button button-primary" disabled>지원서 오픈 준비 중</button><p className="application-help">지금은 지원서를 받지 않습니다.<br/>접수가 시작되면 이곳에서 안내할게요.</p></>}<Link to={type === 'haewol' ? '/join/igt' : '/join/haewol'} className="text-link">{type === 'haewol' ? '인디게임팀으로 지원하고 싶다면' : '개인으로 지원하고 싶다면'}</Link></aside></div></div>;
}

export function Support() {
  const { content } = useContent();
  const [shared, setShared] = useState(false);
  const [shareError, setShareError] = useState(false);
  async function share() {
    setShareError(false);
    try {
      const url = new URL('/', window.location.origin).href;
      if (navigator.share) await navigator.share({ title: '해월 HAEWOL', text: '상상의 바다에, 우리만의 빛을.', url });
      else await navigator.clipboard.writeText(url);
      setShared(true);
    } catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) setShareError(true); }
  }
  return <div className="page-container support-page"><div className="support-title" data-reveal><div className="heart-orbit"><Heart size={36} strokeWidth={1.3}/></div><h1>작은 응원이,<br/>다음 세계를 만듭니다.</h1><p>{content.site.supportMessage}</p></div><section className="donation-panel"><div><span className="outline-chip">후원 안내 준비 중</span><h2>조금만 기다려 주세요.</h2><p>아직 후원 계좌와 결제 수단이 마련되지 않았습니다.<br/>지금은 금전 후원을 받지 않아요.</p></div><div className="donation-placeholder"><Heart size={22}/><span>해월의 다음 항해를 위한 응원</span><button className="button button-primary" disabled>후원 준비 중</button><span className="muted">계좌 · 결제 정보 준비 후 공개</span></div></section><section className="support-other"><h2>지금도 함께할 수 있어요.</h2><div className="support-action"><Gamepad2/><div><h3>우리의 세계 만나기</h3><p>어떤 게임을 만들어 갈지, 해월의 이야기를 살펴봐 주세요.</p></div><Link to="/projects" className="button button-outline">프로젝트 보기</Link></div><div className="support-action"><Sprout/><div><h3>해월을 알려 주세요</h3><p>게임을 좋아하는 친구에게 우리의 바다를 소개해 주세요.</p></div><button className="button button-outline" onClick={() => void share()}>{shared ? <><Check size={16}/>공유 완료</> : '사이트 공유하기'}</button></div><p role="status" className="share-feedback">{shared ? '해월을 함께 나눠 주셔서 고마워요.' : shareError ? `공유하지 못했어요. 주소창의 사이트 주소를 복사해 주세요.` : ''}</p>{content.site.contactEmail && <a className="text-link" href={`mailto:${content.site.contactEmail}`}><Mail size={16}/>후원 관련 문의</a>}</section></div>;
}

export function NotFound() {
  return <div className="not-found"><JellyfishMark/><h1>조금 낯선 바다에 도착했네요.</h1><p>찾으시는 페이지가 없거나 주소가 변경되었어요.</p><Link className="button button-primary" to="/">해월 홈으로 돌아가기</Link></div>;
}

export function downloadBackup(content: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url; link.download = `haewol-content-${new Date().toISOString().slice(0, 10)}.json`;
  link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function BackupButton({ content }: { content: unknown }) {
  return <button className="button button-outline button-small" onClick={() => downloadBackup(content)}><Download size={15}/>JSON 백업</button>;
}
