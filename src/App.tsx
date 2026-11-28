import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Heart, Waves } from 'lucide-react';
import { Brand } from './components';
import { Home, Projects, ProjectDetail, About, Members, MemberDetail, Join, JoinDetail, Support, NotFound } from './pages';
import { useContent } from './lib/store';
import { usePageMotion } from './motion';
import { Library, LibraryDetail } from './library';
const Admin = lazy(() => import('./admin'));

const links = [
  { to: '/projects', label: '프로젝트' }, { to: '/about', label: '해월 소개' },
  { to: '/library', label: '자료실' },
  { to: '/members', label: '팀원' }, { to: '/join', label: '모집 안내' },
];

function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape' && open) { setOpen(false); menuButton.current?.focus(); }
    }
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return <header className="site-header"><div className="header-inner"><Brand/><nav className="desktop-nav" aria-label="주 메뉴">{links.map(link => <NavLink key={link.to} to={link.to}>{link.label}</NavLink>)}</nav><Link className="header-support" to="/support"><Heart size={15}/>후원하기</Link><button ref={menuButton} className="icon-button menu-toggle" aria-label={open ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}><span className="menu-glyph" aria-hidden="true"><i/><i/><i/></span></button></div><div className={`mobile-nav-panel ${open ? 'is-open' : ''}`} aria-hidden={!open} inert={!open}><div className="mobile-nav-clip"><nav id="mobile-navigation" className="mobile-nav" aria-label="모바일 메뉴">{links.map(link => <NavLink key={link.to} to={link.to}>{link.label}</NavLink>)}<NavLink to="/support">후원하기</NavLink></nav></div></div></header>;
}

function Footer() {
  return <footer className="site-footer"><div className="footer-top"><div><Brand footer/><p>게임으로 이어지는 우리만의 세계.</p></div><div className="footer-navigation"><div><h2>해월 둘러보기</h2><Link to="/projects">프로젝트</Link><Link to="/library">자료실</Link><Link to="/about">팀 소개</Link><Link to="/members">팀원 프로필</Link></div><div><h2>함께하기</h2><Link to="/join/haewol">해월 지원하기</Link><Link to="/join/igt">해월 IGT 지원하기</Link><Link to="/support">후원하기</Link></div></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} HAEWOL. All rights reserved.</span><div className="footer-controls"><span>Made of little lights.<Waves size={16}/></span></div></div></footer>;
}

function RouteEffects() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!first.current) document.getElementById('main-content')?.focus({ preventScroll: true });
    first.current = false;
    const titles: Record<string, string> = { '/projects': '프로젝트', '/library': '자료실', '/about': '해월 소개', '/members': '팀원', '/join': '모집 안내', '/join/haewol': '해월 지원하기', '/join/igt': '해월 IGT 지원하기', '/support': '후원하기', '/admin': '관리자' };
    document.title = pathname === '/' ? '해월 HAEWOL' : `${titles[pathname] || '우리의 이야기'} | 해월 HAEWOL`;
  }, [pathname]);
  return null;
}

export default function App() {
  const { loading, loadError, reload } = useContent();
  const ready = !loading && !loadError;
  const main = useRef<HTMLElement>(null);
  usePageMotion(main, ready);
  return <><a className="skip-link" href="#main-content">본문 바로가기</a><RouteEffects/><Header/><main ref={main} id="main-content" tabIndex={-1} aria-busy={loading}>
    {loading ? <div className="loading-page" role="status">페이지를 불러오고 있어요…</div> : loadError ? <div className="loading-page" role="alert"><p>페이지를 불러오지 못했어요.</p><button className="button button-outline" onClick={() => void reload()}>다시 불러오기</button></div> : <Suspense fallback={<div className="loading-page" role="status">페이지를 불러오고 있어요…</div>}><Routes>
      <Route path="/" element={<Home/>}/><Route path="/projects" element={<Projects/>}/><Route path="/projects/:id" element={<ProjectDetail/>}/>
      <Route path="/about" element={<About/>}/><Route path="/members" element={<Members/>}/><Route path="/members/:id" element={<MemberDetail/>}/>
      <Route path="/library" element={<Library/>}/><Route path="/library/:id" element={<LibraryDetail/>}/>
      <Route path="/join" element={<Join/>}/><Route path="/join/:type" element={<JoinDetail/>}/><Route path="/support" element={<Support/>}/>
      <Route path="/admin" element={<Admin/>}/><Route path="*" element={<NotFound/>}/>
    </Routes></Suspense>}
  </main>{ready && <Footer/>}</>;
}
