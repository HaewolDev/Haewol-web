import { useEffect, useRef, useState } from 'react';
import { Eye, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { archiveCategories, type ArchiveEntry } from './lib/content';
import { createArchiveEntry } from './lib/archive';
import { archiveMediaAccept, uploadArchiveMedia, type ArchiveMediaKind } from './lib/archive-media';
import { ArchiveArticle, ArchiveImage } from './library';
import { MarkdownEditor } from './markdown-editor';

function MediaField({ kind, value, local, onChange, onBusyChange }: {
  kind: ArchiveMediaKind; value: string; local: boolean; onChange: (value: string) => void; onBusyChange: (busy: boolean) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const mounted = useRef(true);
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const label = kind === 'image' ? '이미지' : '음악';
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  async function upload(file?: File) {
    if (!file || busyRef.current) return;
    busyRef.current = true; setBusy(true); onBusyChange(true); setError(''); setMessage('');
    try {
      const url = await uploadArchiveMedia(file, kind);
      if (mounted.current) { onChange(url); setMessage('파일을 올렸습니다. 변경 사항을 저장하면 게시물에 반영됩니다.'); }
    } catch (err) { if (mounted.current) setError(err instanceof Error ? err.message : '업로드하지 못했습니다. 다시 시도해 주세요.'); }
    finally { busyRef.current = false; onBusyChange(false); if (mounted.current) setBusy(false); }
  }
  return <div className="archive-media-field" aria-busy={busy}>
    <label className="field"><span>{label} URL <small>선택</small></span><input type="text" value={value} onChange={event => onChange(event.target.value)} placeholder="https://" maxLength={2000}/><small>{kind === 'image' ? 'JPG, PNG, WebP · 최대 5MB. 그림 또는 표지로 표시됩니다.' : 'MP3, WAV, OGG, M4A · 최대 20MB. 직접 재생 가능한 음악 파일 주소를 입력할 수도 있어요.'}</small></label>
    {kind === 'image' && value && <div className="archive-upload-preview"><ArchiveImage key={value} src={value} alt="업로드 이미지 미리보기"/></div>}
    <div className="archive-media-actions"><button type="button" className="button button-outline button-small" disabled={busy || local} onClick={() => fileInput.current?.click()}><Upload size={16}/>{busy ? '파일 업로드 중…' : `${label} ${value ? '변경' : '올리기'}`}</button>{value && <button type="button" className="button button-ghost button-small" disabled={busy} onClick={() => { onChange(''); setMessage('파일 연결을 해제했습니다. 저장하면 게시물에 반영됩니다.'); setError(''); }}><Trash2 size={15}/>파일 연결 해제</button>}</div>
    <input ref={fileInput} className="visually-hidden" tabIndex={-1} type="file" accept={archiveMediaAccept[kind]} aria-label={`${label} 파일 선택`} disabled={busy || local} onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; void upload(file); }}/>
    {local && <p className="editor-help">로컬 체험에서는 URL을 입력해 주세요. 파일 업로드는 관리자 로그인 후 사용할 수 있습니다.</p>}
    {busy && <p role="status">파일을 올리고 있어요. 업로드가 끝날 때까지 기다려 주세요.</p>}{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="archive-upload-message" role="status">{message}</p>}
  </div>;
}

export function ArchiveEditor({ entries, local, onChange, onDelete, onBusyChange }: {
  entries: ArchiveEntry[]; local: boolean; onChange: (entries: ArchiveEntry[]) => void; onDelete: (entry: ArchiveEntry) => void; onBusyChange: (busy: boolean) => void;
}) {
  const [selected, setSelected] = useState(entries[0]?.id ?? '');
  const [preview, setPreview] = useState(false);
  const entry = entries.find(item => item.id === selected) ?? entries[0];
  function update<K extends keyof ArchiveEntry>(key: K, value: ArchiveEntry[K]) {
    if (entry) onChange(entries.map(item => item.id === entry.id ? { ...item, [key]: value } : item));
  }
  function add() {
    const next = createArchiveEntry(); onChange([next, ...entries]); setSelected(next.id); setPreview(false);
  }
  return <div className="archive-editor"><p className="editor-help">소설, 그림, 음악과 개발일지를 관리합니다. <strong>변경 사항을 저장하면 자료실에 바로 공개됩니다.</strong> 올린 파일은 공개 URL로 접근할 수 있습니다.</p>
    <div className="archive-editor-top"><label className="field"><span>편집할 게시물</span><select value={entry?.id ?? ''} disabled={!entries.length} onChange={event => { setSelected(event.target.value); setPreview(false); }}>{!entries.length && <option value="">아직 게시물이 없습니다</option>}{entries.map(item => <option key={item.id} value={item.id}>[{item.category}] {item.title || '제목 없는 게시물'}</option>)}</select></label><button type="button" className="button button-outline" disabled={entries.length >= 100} onClick={add}><Plus size={17}/>게시물 추가</button></div>
    {!entry ? <p className="editor-empty">첫 게시물을 추가하고 해월의 작업을 소개해 주세요.</p> : <section className="editor-section" key={entry.id}><div className="entry-heading"><h3>{entry.title || '새 게시물'}</h3><div className="archive-editor-actions"><button type="button" className="button button-outline button-small" aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? <Pencil size={16}/> : <Eye size={16}/>} {preview ? '계속 작성' : '미리보기'}</button><button type="button" className="icon-button danger" aria-label={`${entry.title || '새 게시물'} 삭제`} onClick={() => onDelete(entry)}><Trash2 size={17}/></button></div></div>
      {preview ? <><p className="notice">미리보기입니다. 게시하려면 변경 사항을 저장해 주세요.</p><ArchiveArticle entry={entry} preview/></> : <>
        <div className="field-grid"><label className="field"><span>분류</span><select value={entry.category} onChange={event => update('category', event.target.value as ArchiveEntry['category'])}>{archiveCategories.map(category => <option key={category}>{category}</option>)}</select></label><label className="field"><span>게시 날짜</span><input type="date" value={entry.date} required onChange={event => update('date', event.target.value)}/><small>목록 정렬에 사용하는 날짜입니다. 예약 게시 기능은 아닙니다.</small></label></div>
        <label className="field"><span>제목</span><input value={entry.title} maxLength={180} required placeholder="작품이나 기록의 제목을 입력해 주세요" onChange={event => update('title', event.target.value)}/></label>
        <label className="field"><span>작성자</span><input value={entry.author} maxLength={80} required onChange={event => update('author', event.target.value)}/></label>
        <label className="field"><span>짧은 소개 <small>선택</small></span><textarea rows={2} value={entry.summary} maxLength={300} onChange={event => update('summary', event.target.value)}/><small>목록에서 보이는 소개입니다. 최대 300자.</small></label>
        {entry.category === '개발일지' ? <MarkdownEditor value={entry.body} local={local} onChange={value => update('body', value)} onBusyChange={onBusyChange}/> : <label className="field"><span>{entry.category === '소설' ? '소설 본문' : '작품 이야기'}{(entry.category === '그림' || entry.category === '음악') && <small>선택</small>}</span><textarea className="archive-body-input" value={entry.body} rows={14} maxLength={50000} required={entry.category === '소설'} onChange={event => update('body', event.target.value)} placeholder="이곳에 이야기를 적어 주세요. 빈 줄로 문단을 나눌 수 있어요."/><small>{entry.body.length.toLocaleString('ko')} / 50,000자 · 줄바꿈이 그대로 표시됩니다.</small></label>}
        {entry.category === '개발일지' && <p className="editor-help">아래 이미지는 목록과 글 상단에 표시되는 표지입니다. 본문 중간 이미지는 에디터의 ‘이미지 삽입’을 사용해 주세요.</p>}
        <MediaField kind="image" value={entry.image} local={local} onChange={value => update('image', value)} onBusyChange={onBusyChange}/>
        {entry.image && <label className="field"><span>이미지 설명</span><input value={entry.imageAlt} required maxLength={300} onChange={event => update('imageAlt', event.target.value)} placeholder="이미지에 담긴 장면을 짧게 설명해 주세요"/><small>스크린리더로 작품을 접하는 독자에게 전달됩니다.</small></label>}
        {(entry.category === '음악' || entry.audio) && <MediaField kind="audio" value={entry.audio} local={local} onChange={value => update('audio', value)} onBusyChange={onBusyChange}/>}
        <label className="field"><span>{entry.category === '음악' ? '외부 감상 링크' : '관련 링크'} <small>선택</small></span><input type="url" value={entry.link} maxLength={2000} onChange={event => update('link', event.target.value)} placeholder="https://"/><small>{entry.category === '음악' ? 'YouTube, SoundCloud 등. 음악 파일 대신 감상 링크만 게시할 수도 있습니다.' : '작품과 관련된 외부 페이지를 연결할 수 있습니다.'}</small></label>
      </>}
    </section>}
  </div>;
}
