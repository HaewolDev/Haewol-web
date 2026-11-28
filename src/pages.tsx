import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, ExternalLink, Heart, Users, Plus, Mail, Download } from 'lucide-react';
import { EmptyState, JellyfishMark, MemberAvatar, PageHeading, ProjectArtwork, ProjectCard } from './components';
import { useContent } from './lib/store';
import { useSectionScroll } from './motion';
import { HeroArtwork, HeroCopy } from './hero';
import './section-scroll.css';

export function Home() {
  useSectionScroll();
  const { content } = useContent();
  const featured = content.projects.filter(p => p.featured).slice(0, 3);
  return <>
    <section className="hero home-panel" data-scroll-panel><HeroArtwork/><HeroCopy title={content.site.heroTitle} description={content.site.heroDescription}/></section>
    <section id="our-projects" className="section projects-home home-panel" data-scroll-panel><div className="section-heading" data-reveal="fade"><h2>프로젝트</h2><Link className="text-link" to="/projects">모든 프로젝트 보기 <Plus size={16}/></Link></div>{featured.length ? <div className="project-grid home-project-grid" role="group" aria-label="주요 프로젝트">{featured.map((project, index) => <ProjectCard key={project.id} project={project} index={index}/>)}</div> : <EmptyState title="새로운 세계를 준비하고 있어요." description="해월의 첫 번째 프로젝트를 이곳에서 만나보세요."/>}</section>
  </>;
}

export function Projects() {
  const { content } = useContent();
  const [filter, setFilter] = useState('전체');
  const projects = content.projects.filter(project => filter === '전체' || project.status === filter);
  return <div className="page-container"><PageHeading title="프로젝트" /><div className="filter-row" aria-label="프로젝트 상태 필터">{['전체', '개발 중', '기획 중', '출시'].map(item => <button key={item} aria-pressed={filter === item} className={`filter-button ${filter === item ? 'selected' : ''}`} onClick={() => setFilter(item)}>{item}<span>{item === '전체' ? content.projects.length : content.projects.filter(p => p.status === item).length}</span></button>)}</div><div aria-live="polite">{projects.length ? <div className="project-grid">{projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index}/>)}</div> : <EmptyState title="아직 이 단계의 프로젝트는 없어요." description="다른 필터에서 해월이 준비하는 세계를 살펴보세요."/>}</div></div>;
}

export function ProjectDetail() {
  const { id } = useParams();
  const { content } = useContent();
  const project = content.projects.find(item => item.id === id);
  if (!project) return <NotFound/>;
  return <div className="page-container detail-page"><Link to="/projects" className="breadcrumb">프로젝트 / {project.name}</Link><div className="detail-title" data-reveal><h1>{project.name}</h1><span className="status status-active">{project.status}</span></div><p className="detail-subtitle">{project.subtitle}</p><ProjectArtwork project={project} large/><div className="detail-body"><div><h2>이 세계에 대하여</h2><p className="preserve-lines">{project.description}</p>{project.demo && <div className="notice">화면 구성을 위한 예시 프로젝트입니다. 실제 게임 정보는 준비 후 공개됩니다.</div>}</div><aside><div className="fact"><span>장르</span><strong>{project.genre}</strong></div><div className="fact"><span>개발</span><strong>해월 HAEWOL</strong></div><div className="fact"><span>진행 상태</span><strong>{project.status}</strong></div>{project.link ? <a className="button button-primary" href={project.link} target="_blank" rel="noreferrer">프로젝트 방문하기 <ExternalLink size={16}/></a> : <span className="unavailable-note">플레이 링크를 준비하고 있어요.</span>}</aside></div><Link to="/projects" className="button button-outline">전체 프로젝트로 돌아가기</Link></div>;
}

export function About() {
  useSectionScroll();
  const { content } = useContent();
  const history = content.site.history.split('\n').map(entry => entry.trim()).filter(Boolean);
  return <div className="about-page">
    <section className="about-panel about-overview" data-scroll-panel>
      <PageHeading title="Team 해월을 소개합니다"/>
      <div className="about-intro">
        <div className="about-image"><img src="/images/haewol-jellyfish.jpg" alt="보랏빛 바다에서 민트색과 라일락빛으로 빛나는 해파리"/><span>HAEWOL · A SEA OF POSSIBILITIES</span></div>
        <div><h2>{content.site.teamTitle}</h2><p>{content.site.teamIntro}</p><p className="manifesto">{content.site.manifesto}</p></div>
      </div>
    </section>
      <section className="about-panel about-section" data-scroll-panel aria-labelledby="about-history-title">
        <h2 id="about-history-title">연혁</h2>
        {history.length ? <ul className="about-history">{history.map((entry, index) => <li key={index}>{entry}</li>)}</ul> : <p className="about-empty">연혁을 준비하고 있습니다.</p>}
      </section>
      <section className="about-panel about-section" data-scroll-panel aria-labelledby="about-contact-title">
        <h2 id="about-contact-title">Contact</h2>
        <a className="text-link about-email" href="mailto:haewol.dev@gmail.com"><Mail size={18} aria-hidden="true"/><span>haewol.dev@gmail.com</span></a>
      </section>
  </div>;
}

export function Members() {
  const { content } = useContent();
  return <div className="page-container"><PageHeading title="팀원"/>{content.members.length ? <div className="member-grid">{content.members.map((member, index) => <Link to={`/members/${member.id}`} key={member.id} className="member-card" data-reveal data-reveal-delay={Math.min(index, 5) * 60}><div className="member-card-art"><MemberAvatar member={member}/><span className="member-card-plus" aria-hidden="true"><Plus size={16}/></span></div><div className="member-card-copy"><span className="member-role">{member.role}</span><h2>{member.name}</h2><p>{member.tagline}</p></div></Link>)}</div> : <EmptyState title="우리의 동료들을 곧 소개할게요." />}</div>;
}

export function MemberDetail() {
  const { id } = useParams();
  const { content } = useContent();
  const memberIndex = content.members.findIndex(item => item.id === id);
  const member = content.members[memberIndex];
  if (!member) return <NotFound/>;
  const hasNavigation = content.members.length > 1;
  const previousMember = content.members[(memberIndex - 1 + content.members.length) % content.members.length];
  const nextMember = content.members[(memberIndex + 1) % content.members.length];
  return <div className="page-container profile-page">
    <Link to="/members" className="breadcrumb">팀원 / 프로필</Link>
    <div className={`profile-browser${hasNavigation ? ' has-navigation' : ''}`}>
      {hasNavigation && <Link to={`/members/${previousMember.id}`} className="icon-button profile-arrow profile-arrow-previous" aria-label={`이전 멤버: ${previousMember.name}`} title={`이전 멤버: ${previousMember.name}`}><ChevronLeft size={24} aria-hidden="true"/></Link>}
      <div className="profile-layout" key={member.id} data-reveal>
        <MemberAvatar member={member} large/>
        <div className="profile-copy">
          <h1>{member.name}</h1>
          <p className="profile-role">{member.role}</p>
          <blockquote>{member.tagline}</blockquote>
          <p className="preserve-lines">{member.bio}</p>
          <div className="skill-tags">{member.skills.split(',').map(skill => skill.trim()).filter(Boolean).map(skill => <span key={skill}>{skill}</span>)}</div>
          {member.link && <a className="button button-outline" href={member.link} target="_blank" rel="noreferrer">포트폴리오 보기 <ExternalLink size={16}/></a>}
        </div>
      </div>
      {hasNavigation && <Link to={`/members/${nextMember.id}`} className="icon-button profile-arrow profile-arrow-next" aria-label={`다음 멤버: ${nextMember.name}`} title={`다음 멤버: ${nextMember.name}`}><ChevronRight size={24} aria-hidden="true"/></Link>}
    </div>
    <Link className="text-link" to="/members">모든 팀원 보기 <Plus size={16}/></Link>
  </div>;
}

export function Join() {
  const { content } = useContent();
  return <div className="page-container"><PageHeading title={'지원하기'}/><div className="join-options"><Link to="/join/haewol" className="join-option" data-reveal><div className="join-option-icon"><JellyfishMark/></div><h2>해월 지원하기</h2><p>나의 상상을 함께 만들 동료를 찾고 있다면.<br/>해월의 팀원으로 함께해요.</p><div className="join-option-footer"><span>개인 · 팀원 지원</span><span className="outline-chip">{content.recruitment.haewol.open ? '지원 안내 보기' : '접수 준비 중'}</span></div></Link><Link to="/join/igt" className="join-option option-igt" data-reveal data-reveal-delay="60"><div className="join-option-icon"><Users size={45} strokeWidth={1}/></div><h2>해월 IGT 지원하기</h2><p>함께 인디게임을 만들어 가고 싶다면.<br/>해월 IGT의 팀원으로 함께해요.</p><div className="join-option-footer"><span>개인 · 팀원 지원</span><span className="outline-chip">{content.recruitment.igt.open ? '지원 안내 보기' : '접수 준비 중'}</span></div></Link></div></div>;
}

export function JoinDetail() {
  const { type } = useParams();
  const { content } = useContent();
  if (type !== 'haewol' && type !== 'igt') return <NotFound/>;
  const recruitment = content.recruitment[type];
  const active = recruitment.open && Boolean(recruitment.formUrl);
  return <div className="page-container"><Link to="/join" className="breadcrumb">모집 안내 / {type === 'haewol' ? '해월 지원하기' : '해월 IGT 지원하기'}</Link><PageHeading title={recruitment.title} description={recruitment.description}/><div className="recruit-layout"><div><section className="recruit-section"><h2>{type === 'haewol' ? '함께할 분야' : 'IGT 지원 안내'}</h2><ul className="check-list">{recruitment.roles.split('\n').filter(Boolean).map(role => <li key={role}><Check size={18}/>{role}</li>)}</ul></section><section className="recruit-section"><h2>{type === 'haewol' ? '이런 이야기를 기다려요' : '당신의 이야기를 들려주세요'}</h2><p className="preserve-lines">{recruitment.expectations}</p></section><section className="recruit-section"><h2>함께하기까지</h2><ol className="recruit-steps"><li><span>지원서 작성</span><p>나의 관심 분야와 경험을 들려주세요.</p></li><li><span>이야기 나누기</span><p>서로의 생각과 방향을 알아가요.</p></li><li><span>새로운 시작</span><p>함께할 방식과 일정을 정해요.</p></li></ol><p className="example-note">세부 절차와 일정은 모집 안내에서 확정됩니다.</p></section></div><aside className="application-panel"><JellyfishMark/><h2>{type === 'haewol' ? '해월 지원하기' : '해월 IGT 지원하기'}</h2><p>개인 · 팀원 지원</p><span className={`status ${active ? 'status-active' : 'status-quiet'}`}>{active ? '지원 접수 중' : '접수 준비 중'}</span>{active ? <a className="button button-primary" href={recruitment.formUrl} target="_blank" rel="noreferrer">공식 지원서 작성 <ExternalLink size={16}/></a> : <><button className="button button-primary" disabled>지원서 오픈 준비 중</button><p className="application-help">지금은 지원서를 받지 않습니다.<br/>접수가 시작되면 이곳에서 안내할게요.</p></>}<Link to={type === 'haewol' ? '/join/igt' : '/join/haewol'} className="text-link">{type === 'haewol' ? '해월 IGT 팀원 지원 안내' : '해월 팀원 지원 안내'}</Link></aside></div></div>;
}

export function Support() {
  const { content } = useContent();
  return <div className="page-container support-page"><div className="support-title" data-reveal><div className="heart-orbit"><Heart size={36} strokeWidth={1.3}/></div><h1>작은 응원이,<br/>다음 세계를 만듭니다.</h1><p>{content.site.supportMessage}</p></div><section className="donation-panel"><div><span className="outline-chip">후원 안내 준비 중</span><h2>조금만 기다려 주세요.</h2><p>아직 후원 계좌와 결제 수단이 마련되지 않았습니다.<br/>지금은 금전 후원을 받지 않아요.</p></div><div className="donation-placeholder"><Heart size={22}/><span>해월의 다음 항해를 위한 응원</span><button className="button button-primary" disabled>후원 준비 중</button><span className="muted">계좌 · 결제 정보 준비 후 공개</span></div></section></div>;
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
