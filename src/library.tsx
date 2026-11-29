import { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, Code2, ExternalLink, ImageIcon, Music2, Search } from 'lucide-react';
import { archiveCategories, isSafeLink, type ArchiveEntry } from './lib/content';
import { archiveCategory, findArchiveEntries } from './lib/archive';
import { useContent } from './lib/store';
import { EmptyState } from './components';
import { NotFound } from './pages';
import { MarkdownViewer } from './markdown-viewer';
import './library.css';

const categoryIcons = { '소설': BookOpen, '그림': ImageIcon, '음악': Music2, '개발일지': Code2 };

export function ArchiveImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const safe = isSafeLink(src) || /^\/images\/[a-zA-Z0-9_./-]+$/.test(src);
  if (!safe || failed) return <div className="archive-image-error"><ImageIcon size={28}/><span>이미지를 불러오지 못했어요.</span></div>;
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)}/>;
}

function AudioPlayer({ src, title }: { src: string; title: string }) {
  const [failed, setFailed] = useState(false);
  return <div className="archive-player"><Music2 size={22} aria-hidden="true"/><div><p>{title}</p><audio controls preload="none" src={src} aria-label={`${title} 재생`} onError={() => setFailed(true)}/>{failed && <p className="archive-media-error" role="alert">재생하지 못했습니다. 파일을 직접 열거나 잠시 후 다시 시도해 주세요.</p>}<a href={src} target="_blank" rel="noreferrer" className="text-link">음악 파일 열기 <ExternalLink size={14}/></a></div></div>;
}

export function ArchiveArticle({ entry, preview = false }: { entry: ArchiveEntry; preview?: boolean }) {
  const Heading = preview ? 'h3' : 'h1';
  return <article className={`archive-article${preview ? ' archive-preview' : ''}`}>
    <header className="archive-article-heading"><Heading>{entry.title || '제목을 입력해 주세요'}</Heading><div className="archive-meta"><span className="archive-category">{entry.category}</span><span>{entry.author}</span><time dateTime={entry.date}>{entry.date.replaceAll('-', '. ')}</time></div>{entry.summary && <p className="archive-intro">{entry.summary}</p>}</header>
    {entry.image && <figure className="archive-figure"><ArchiveImage key={entry.image} src={entry.image} alt={entry.imageAlt}/>{!preview && <figcaption><a href={entry.image} target="_blank" rel="noreferrer" className="text-link">이미지 원본 보기 <ExternalLink size={14}/></a></figcaption>}</figure>}
    {isSafeLink(entry.audio) && <AudioPlayer key={entry.audio} src={entry.audio} title={entry.title || '음악 미리보기'}/>}
    {entry.body && (entry.category === '개발일지' ? <MarkdownViewer value={entry.body}/> : <div className="archive-prose">{entry.body.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>)}
    {isSafeLink(entry.link) && <a className="button button-outline archive-external" href={entry.link} target="_blank" rel="noreferrer">{entry.category === '음악' ? '외부에서 음악 감상하기' : '관련 링크 열기'} <ExternalLink size={16}/></a>}
  </article>;
}

export function Library() {
  const { content, loading, loadError, reload } = useContent();
  const [params, setParams] = useSearchParams();
  const category = archiveCategory(params.get('category'));
  const query = params.get('q') ?? '';
  const order = ['newest', 'oldest', 'title'].includes(params.get('sort') ?? '') ? params.get('sort')! : 'newest';
  const entries = findArchiveEntries(content.archive, category, query, order);
  const search = params.toString() ? `?${params.toString()}` : '';
  function update(key: string, value: string) {
    setParams(previous => { const next = new URLSearchParams(previous); if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  }
  return <div className="page-container library-page">
    <div className="library-heading"><h1>자료실</h1></div>
    <div className="filter-row library-filters" role="group" aria-label="자료실 분류">{['전체', ...archiveCategories].map(item => <button key={item} className={`filter-button ${item === category ? 'selected' : ''}`} aria-pressed={item === category} onClick={() => update('category', item === '전체' ? '' : item)}>{item}<span>{item === '전체' ? content.archive.length : content.archive.filter(entry => entry.category === item).length}</span></button>)}</div>
    <div className="library-tools"><label className="library-search"><Search size={19} aria-hidden="true"/><span className="visually-hidden">자료실 검색</span><input type="search" value={query} onChange={event => update('q', event.target.value)} placeholder="제목, 작성자, 내용 검색" maxLength={200}/></label><label className="field library-sort"><span className="visually-hidden">게시물 정렬</span><select value={order} onChange={event => update('sort', event.target.value)}><option value="newest">최신순</option><option value="oldest">오래된순</option><option value="title">제목순</option></select></label></div>
    {loading ? <p className="library-status" role="status">자료실을 불러오고 있어요…</p> : loadError ? <div className="empty-state"><h2>자료실에 연결하지 못했어요.</h2><p>잠시 후 다시 불러와 주세요.</p><button className="button button-outline" onClick={() => void reload()}>다시 불러오기</button></div> : <>
      <p className="library-status" role="status">{query ? `검색 결과 ${entries.length}개` : `${category} ${entries.length}개`}<span> {order === 'newest' ? '최근 게시한 순서로 만나보세요.' : order === 'oldest' ? '처음부터 차례로 살펴보세요.' : '제목 가나다순으로 살펴보세요.'}</span></p>
      {entries.length ? <div className="archive-list">{entries.map(entry => {
        const Icon = categoryIcons[entry.category];
        return <Link key={entry.id} to={`/library/${entry.id}${search}`} className="archive-card"><div className={`archive-thumbnail ${entry.image ? 'has-image' : ''}`}>{entry.image ? <ArchiveImage key={entry.image} src={entry.image} alt={entry.imageAlt}/> : <Icon size={32} strokeWidth={1.4} aria-hidden="true"/>}</div><div className="archive-card-copy"><h2>{entry.title}</h2><div className="archive-meta"><span className="archive-category">{entry.category}</span><span>{entry.author}</span><time dateTime={entry.date}>{entry.date.replaceAll('-', '. ')}</time></div><p>{entry.summary || entry.body.slice(0, 180) || (entry.category === '음악' ? '해월의 음악을 감상해 보세요.' : '작품을 자세히 만나보세요.')}</p></div></Link>;
      })}</div> : <div className="library-empty"><EmptyState title={content.archive.length ? '조건에 맞는 게시물이 없어요.' : '첫 번째 이야기를 기다리고 있어요.'} description={content.archive.length ? '다른 분류를 선택하거나 검색어를 바꿔 보세요.' : '소설, 그림, 음악, 개발일지가 이곳에 차곡차곡 쌓일 예정입니다.'}/>{content.archive.length > 0 && <button className="button button-outline" onClick={() => setParams({})}>전체 자료 보기</button>}</div>}
    </>}
  </div>;
}

export function LibraryDetail() {
  const { id } = useParams();
  const { search } = useLocation();
  const { content, loading, loadError, reload } = useContent();
  const entry = content.archive.find(item => item.id === id);
  useEffect(() => { if (entry) document.title = `${entry.title} | 해월 자료실`; }, [entry]);
  if (loading) return <div className="loading-page" role="status">게시물을 불러오고 있어요…</div>;
  if (loadError) return <div className="page-container"><EmptyState title="게시물을 불러오지 못했어요." description="연결을 확인한 뒤 다시 시도해 주세요."/><button className="button button-outline" onClick={() => void reload()}>다시 불러오기</button></div>;
  if (!entry) return <NotFound/>;
  return <div className="page-container library-detail"><Link to={`/library${search}`} className="breadcrumb">자료실 목록</Link><ArchiveArticle entry={entry}/><div className="archive-detail-footer"><Link to={`/library${search}`} className="button button-outline">자료실 목록으로</Link></div></div>;
}
