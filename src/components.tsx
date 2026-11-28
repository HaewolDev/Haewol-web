import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Sparkles } from 'lucide-react';
import type { Project, Member } from './lib/content';

export function JellyfishMark({ className = '' }: { className?: string }) {
  const id = useId();
  return <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true"><defs><linearGradient id={id} x1="10" y1="10" x2="48" y2="60" gradientUnits="userSpaceOnUse"><stop stopColor="#d4c2ff"/><stop offset="1" stopColor="#95e3da"/></linearGradient></defs><g stroke={`url(#${id})`} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 29a20 20 0 0 1 40 0c-6 5-14 7-20 7s-14-2-20-7Z"/><path d="M21 35c-10 9 10 13 0 22M32 37c-9 8 8 10 0 17M43 35c-10 9 10 13 0 22"/><path d="M25 16c-4 2-6 5-7 9" opacity=".55"/></g></svg>;
}

export function Brand({ footer = false }: { footer?: boolean }) {
  return <Link to="/" className={`brand ${footer ? 'brand-footer' : ''}`} aria-label="해월 홈"><JellyfishMark/><span>해월<span className="brand-en">HAEWOL</span></span></Link>;
}

export function PageHeading({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <div className="page-heading" data-reveal><h1>{title}</h1><div className="heading-bottom"><p>{description}</p>{children}</div></div>;
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="empty-state" data-reveal="fade"><JellyfishMark/><h2>{title}</h2><p>{description}</p></div>;
}

export function AssetImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className={`image-fallback ${className}`} role="img" aria-label={`${alt} — 이미지를 불러오지 못했습니다`}><JellyfishMark/></span>;
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)}/>;
}

export function ProjectArtwork({ project, large = false }: { project: Project; large?: boolean }) {
  return <div className={`project-art art-${project.theme} ${large ? 'art-large' : ''}`}>
    {project.image ? <AssetImage key={project.image} src={project.image} alt={`${project.name} 프로젝트 이미지`}/> : <>
      <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-orb"/>
      {project.theme === 'tide' && <div className="tide-lines"><span/><span/><span/><span/></div>}
      {project.theme === 'garden' && <div className="garden-orbs"><i/><i/><i/></div>}
      <div className="art-wordmark"><span>{project.subtitle}</span><strong>{project.name}</strong><span>HAEWOL ORIGINAL CONCEPT</span></div>
      <Sparkles className="art-spark" size={20} strokeWidth={1}/>
    </>}
    {project.demo && <span className="art-example">콘셉트 예시</span>}
  </div>;
}

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  return <Link to={`/projects/${project.id}`} className="project-card" data-reveal data-reveal-delay={Math.min(index, 5) * 60}><ProjectArtwork project={project}/><div className="project-info"><span className="project-genre">{project.genre}</span><span className={`status status-${project.status === '개발 중' ? 'active' : 'quiet'}`}>{project.status}</span><h3>{project.name}</h3><p>{project.subtitle}</p></div></Link>;
}

export function MemberAvatar({ member, large = false }: { member: Member; large?: boolean }) {
  return <div className={`member-avatar avatar-${member.theme} ${large ? 'avatar-large' : ''}`}>{member.image ? <AssetImage key={member.image} src={member.image} alt={member.name}/> : <><div className="avatar-halo"/><JellyfishMark/><span className="avatar-star star-one"/><span className="avatar-star star-two"/></>}</div>;
}

export function JoinBanner() {
  return <section className="join-banner"><div><h2>다음 이야기는,<br/>당신과 함께.</h2><p>당신의 상상이 해월의 새로운 물결이 됩니다.</p></div><Link to="/join" className="button button-light">해월과 함께하기 <Sparkles size={17}/></Link><div className="banner-orbits" aria-hidden="true"/></section>;
}

export function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <div className={`faq-item ${open ? 'is-open' : ''}`}>
    <h3><button id={`${id}-trigger`} className="faq-trigger" aria-expanded={open} aria-controls={`${id}-answer`} onClick={() => setOpen(!open)}>{question}<Plus size={19} aria-hidden="true"/></button></h3>
    <div id={`${id}-answer`} className="faq-answer" role="region" aria-labelledby={`${id}-trigger`} aria-hidden={!open} inert={!open}><div><p>{answer}</p></div></div>
  </div>;
}

export function SupportHint() {
  return <Link className="support-hint" to="/support"><Heart size={17}/><span>작은 응원이, 다음 세계를 만듭니다.</span><span>해월 후원하기</span></Link>;
}
