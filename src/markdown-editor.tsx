import { useEffect, useId, useRef, useState } from 'react';
import { Bold, Code2, Eye, Heading2, ImagePlus, Italic, Link, List, ListChecks, Pencil, Quote, Upload, X } from 'lucide-react';
import { isSafeLink } from './lib/content';
import { archiveMediaAccept, uploadArchiveMedia } from './lib/archive-media';
import { formatMarkdown, markdownImage, MARKDOWN_LIMIT, replaceMarkdown, type MarkdownAction, type MarkdownEdit } from './lib/markdown-edit';
import { MarkdownViewer } from './markdown-viewer';

const actions: { action: MarkdownAction; label: string; icon: typeof Bold }[] = [
  { action: 'heading', label: '소제목', icon: Heading2 },
  { action: 'bold', label: '굵게', icon: Bold },
  { action: 'italic', label: '기울임', icon: Italic },
  { action: 'quote', label: '인용', icon: Quote },
  { action: 'list', label: '목록', icon: List },
  { action: 'task', label: '체크리스트', icon: ListChecks },
  { action: 'code', label: '코드 블록', icon: Code2 },
  { action: 'link', label: '링크', icon: Link },
];

export function MarkdownEditor({ value, local, onChange, onBusyChange }: {
  value: string; local: boolean; onChange: (value: string) => void; onBusyChange: (busy: boolean) => void;
}) {
  const id = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const selection = useRef({ start: 0, end: 0 });
  const pendingSelection = useRef<MarkdownEdit | null>(null);
  const mounted = useRef(true);
  const uploading = useRef(false);
  const [preview, setPreview] = useState(false);
  const [imagePanel, setImagePanel] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    if (preview || !pendingSelection.current || !input.current) return;
    const { start, end } = pendingSelection.current;
    input.current.focus(); input.current.setSelectionRange(start, end);
    selection.current = { start, end }; pendingSelection.current = null;
  }, [value, preview]);

  function apply(edit: MarkdownEdit) {
    pendingSelection.current = edit; setPreview(false); onChange(edit.value); setError('');
  }
  function format(action: MarkdownAction) {
    try { apply(formatMarkdown(value, selection.current, action)); }
    catch (err) { setError((err as Error).message); }
  }
  function insertImage(url: string) {
    if (!imageAlt.trim()) { setError('이미지에 담긴 장면을 짧게 설명해 주세요.'); return false; }
    if (!isSafeLink(url.trim())) { setError('https://로 시작하는 올바른 이미지 주소를 입력해 주세요.'); return false; }
    try {
      apply(replaceMarkdown(value, selection.current, markdownImage(imageAlt, url), true));
      setImagePanel(false); setImageUrl(''); setImageAlt('');
      setMessage('본문에 이미지를 삽입했습니다. 미리보기에서 확인해 보세요.');
      return true;
    } catch (err) { setError((err as Error).message); return false; }
  }
  async function upload(file?: File) {
    if (!file || uploading.current || local) return;
    uploading.current = true; setBusy(true); onBusyChange(true); setError(''); setMessage('');
    try {
      const url = await uploadArchiveMedia(file, 'image');
      if (mounted.current) {
        setImageUrl(url);
        // Keep the uploaded URL available if insertion hits the body limit.
        insertImage(url);
      }
    } catch (err) { if (mounted.current) setError(err instanceof Error ? err.message : '이미지를 올리지 못했습니다. 다시 시도해 주세요.'); }
    finally { uploading.current = false; onBusyChange(false); if (mounted.current) setBusy(false); }
  }

  return <div className="markdown-field" aria-busy={busy}>
    <div className="markdown-label"><label htmlFor={`${id}-source`}>개발일지 본문</label><span>Markdown</span></div>
    <div className="markdown-editor">
      <div className="markdown-editor-header"><div className="markdown-modes" role="group" aria-label="본문 편집 모드">
        <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)}><Pencil size={16}/>작성</button>
        <button type="button" aria-pressed={preview} onClick={() => { setPreview(true); setImagePanel(false); }}><Eye size={16}/>미리보기</button>
      </div><span className="markdown-mode-hint">{preview ? '게시될 본문 모습' : '마크다운으로 기록하세요'}</span></div>
      {!preview && <div className="markdown-tools" role="group" aria-label="마크다운 서식">
        {actions.map(({ action, label, icon: Icon }) => <button key={action} type="button" title={label} aria-label={label} onClick={() => format(action)}><Icon size={19}/></button>)}
        <button type="button" className="markdown-image-button" aria-expanded={imagePanel} aria-controls={`${id}-image`} onClick={() => { setImagePanel(!imagePanel); setError(''); setMessage(''); }}><ImagePlus size={18}/>이미지 삽입</button>
      </div>}
      {imagePanel && <div className="markdown-image-panel" id={`${id}-image`}>
        <div className="markdown-panel-heading"><strong>본문에 이미지 삽입</strong><button type="button" className="icon-button" aria-label="이미지 삽입 닫기" onClick={() => setImagePanel(false)}><X size={18}/></button></div>
        <p>본문에서 마지막으로 선택한 위치에 들어갑니다.</p>
        <label className="field"><span>이미지 설명</span><input value={imageAlt} maxLength={300} placeholder="예: 새로 만든 전투 화면" onChange={event => setImageAlt(event.target.value)}/></label>
        <label className="field"><span>이미지 주소</span><input type="text" inputMode="url" value={imageUrl} maxLength={2000} placeholder="https://" onChange={event => setImageUrl(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); insertImage(imageUrl); } }}/></label>
        <div className="archive-media-actions"><button type="button" className="button button-primary button-small" onClick={() => insertImage(imageUrl)}>주소로 삽입</button><button type="button" className="button button-outline button-small" disabled={local || busy} onClick={() => { if (!imageAlt.trim()) setError('이미지에 담긴 장면을 짧게 설명해 주세요.'); else fileInput.current?.click(); }}><Upload size={16}/>{busy ? '이미지 업로드 중…' : '파일 올려서 삽입'}</button></div>
        <input ref={fileInput} type="file" className="visually-hidden" tabIndex={-1} aria-label="본문 이미지 파일 선택" accept={archiveMediaAccept.image} disabled={local || busy} onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; void upload(file); }}/>
        <p>{local ? '로컬 체험에서는 이미지 주소로 삽입할 수 있어요. 파일 업로드는 관리자 로그인 후 사용할 수 있습니다.' : 'JPG, PNG, WebP · 최대 5MB. 업로드한 이미지는 공개 URL로 접근할 수 있습니다.'}</p>
      </div>}
      {preview ? <div className="markdown-editor-preview" aria-label="개발일지 본문 미리보기">{value.trim() ? <MarkdownViewer value={value}/> : <p className="markdown-placeholder">본문을 작성하면 이곳에 미리보기가 표시됩니다.</p>}</div> : <textarea ref={input} id={`${id}-source`} className="markdown-source" value={value} rows={16} maxLength={MARKDOWN_LIMIT} required spellCheck={false} aria-describedby={`${id}-help`} placeholder={'## 오늘의 개발 기록\n\n진행한 작업과 배운 점을 적어 보세요.\n\n- 완료한 작업\n- 다음에 할 일\n\n도구 모음에서 문단 사이에 이미지를 삽입할 수 있어요.'} onChange={event => { selection.current = { start: event.target.selectionStart, end: event.target.selectionEnd }; onChange(event.target.value); }} onSelect={event => { selection.current = { start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd }; }} onKeyDown={event => {
        if (event.nativeEvent.isComposing || !(event.ctrlKey || event.metaKey) || event.altKey) return;
        const action = ({ b: 'bold', i: 'italic', k: 'link' } as const)[event.key.toLowerCase() as 'b' | 'i' | 'k'];
        if (action) { event.preventDefault(); format(action); }
      }}/>}
      <div className="markdown-editor-footer" id={`${id}-help`}><span>제목 · 목록 · 코드 · 표 · 이미지 지원</span><span>{value.length.toLocaleString('ko')} / 50,000자</span></div>
    </div>
    {busy && <p role="status" className="editor-help">이미지를 올리고 있어요. 업로드가 끝나면 본문에 삽입됩니다.</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {message && <p className="archive-upload-message" role="status">{message}</p>}
  </div>;
}
