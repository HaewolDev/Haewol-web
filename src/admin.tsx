import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Link, useBlocker, useSearchParams } from 'react-router-dom';
import { BookOpen, Check, Eye, FileUp, Folder, Heart, History, LockKeyhole, LogOut, Plus, Save, Settings, Trash2, Users, Waves, X } from 'lucide-react';
import { JellyfishMark } from './components';
import { BackupButton } from './pages';
import { ProfilePhotoField } from './profile-photo-field';
import { MemberEditorCard } from './member-editor-card';
import { useMemberDrag } from './lib/use-member-drag';
import { ArchiveEditor } from './archive-editor';
import { validateContent, type SiteContent } from './lib/content';
import { localEditorEnabled, supabase } from './lib/supabase';
import { useContent } from './lib/store';

type Tab = 'projects' | 'members' | 'archive' | 'history' | 'recruitment' | 'support';
const tabs: { id: Tab; label: string; icon: typeof Settings }[] = [
  { id: 'projects', label: '프로젝트', icon: Folder },
  { id: 'archive', label: '자료실', icon: BookOpen },
  { id: 'members', label: '팀원 프로필', icon: Users },
  { id: 'history', label: '연혁', icon: History },
  { id: 'recruitment', label: '모집 안내', icon: Waves },
  { id: 'support', label: '후원 · 공식 채널', icon: Heart },
];

function Field({ label, value, onChange, multiline = false, help, type = 'text', required = true }: {
  label: string; value: string; onChange: (value: string) => void; multiline?: boolean; help?: string; type?: string; required?: boolean;
}) {
  return <label className="field"><span>{label}{!required && <small>선택</small>}</span>{multiline ? <textarea value={value} rows={4} onChange={event => onChange(event.target.value)} required={required} maxLength={12000}/> : <input value={value} type={type} onChange={event => onChange(event.target.value)} required={required} maxLength={1000}/>} {help && <small>{help}</small>}</label>;
}
function Toggle({ children, checked, onChange }: { children: ReactNode; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="checkbox-field"><input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)}/><span>{children}</span></label>;
}

function Login({ onPreview, initialError }: { onPreview: () => void; initialError: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function login(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError('');
    try {
      const result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error) setError('로그인하지 못했습니다. 이메일과 비밀번호를 확인한 뒤 다시 시도해 주세요.');
    } catch { setError('서버에 연결하지 못했습니다. 네트워크를 확인해 주세요.'); }
    finally { setBusy(false); }
  }
  return <div className="login-page"><section className="login-panel"><JellyfishMark/><h1>해월의 이야기를 관리해요.</h1><p>등록된 관리자 계정으로 로그인해 주세요.</p><form onSubmit={event => void login(event)}><label className="field"><span>이메일</span><input type="email" value={email} autoComplete="username" required placeholder="관리자 이메일" onChange={event => setEmail(event.target.value)} disabled={!supabase}/></label><label className="field"><span>비밀번호</span><input type="password" value={password} autoComplete="current-password" required placeholder="비밀번호 입력" onChange={event => setPassword(event.target.value)} disabled={!supabase}/></label>{(error || initialError) && <p className="form-error" role="alert">{error || initialError}</p>}<button type="submit" className="button button-primary" disabled={busy || !supabase}><LockKeyhole size={16}/>{busy ? '로그인 중…' : '관리자 로그인'}</button></form>{!supabase && <div className="login-setup"><h2>로그인 연결 준비 중</h2><p>실제 관리자 로그인은 Supabase를 연결한 후 사용할 수 있습니다.</p>{localEditorEnabled && <><button className="button button-outline" onClick={onPreview}>로컬 편집 체험하기</button><small>변경 사항은 이 브라우저에만 저장됩니다.<br/>실제 관리자 인증이나 사이트 공개가 아닙니다.</small></>}</div>}<Link className="text-link" to="/">해월 홈으로 돌아가기</Link></section></div>;
}

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(Boolean(supabase));
  const [allowed, setAllowed] = useState(false);
  const [preview, setPreview] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) { setAuthError('로그인 상태를 확인하지 못했습니다. 다시 로그인해 주세요.'); setChecking(false); }
      setSession(data.session);
      if (!data.session) setChecking(false);
    }).catch(() => { if (alive) { setChecking(false); setAuthError('로그인 서버에 연결하지 못했습니다.'); } });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) { setAllowed(false); setChecking(false); }
    });
    return () => { alive = false; data.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!session || !supabase) return;
    let alive = true;
    setChecking(true); setAllowed(false);
    supabase.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle().then(({ data, error }) => {
      if (!alive) return;
      if (error || !data) { setAuthError('이 계정에는 관리자 권한이 없습니다. Supabase의 관리자 등록을 확인해 주세요.'); setAllowed(false); }
      else { setAllowed(true); setAuthError(''); }
      setChecking(false);
    });
    return () => { alive = false; };
  }, [session]);

  if (checking) return <div className="loading-page" role="status">관리자 권한을 확인하고 있어요…</div>;
  if (allowed || (preview && localEditorEnabled)) return <Editor local={preview && localEditorEnabled} onLogout={async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error('로그아웃하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.');
    }
    setPreview(false); setAllowed(false); setSession(null);
  }}/>;
  return <Login initialError={authError} onPreview={() => setPreview(true)}/>;
}

function Editor({ local, onLogout }: { local: boolean; onLogout: () => Promise<void> }) {
  const { content, save, loading, loadError, reload } = useContent();
  const [draft, setDraft] = useState<SiteContent>(() => structuredClone(content));
  // Editor identities stay stable when a member moves or their editable slug changes.
  const [memberKeys, setMemberKeys] = useState<string[]>(() => content.members.map(() => crypto.randomUUID()));
  const [collapsedMembers, setCollapsedMembers] = useState<Set<string>>(() => new Set());
  const [orderMessage, setOrderMessage] = useState('');
  const [baseline, setBaseline] = useState(() => JSON.stringify(content));
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => tabs.find(item => item.id === params.get('tab'))?.id ?? 'projects');
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const memberDrag = useMemberDrag(photoBusy || saving || tab !== 'members', (key, target) => {
    const from = memberKeys.indexOf(key);
    const index = memberKeys.indexOf(target.key);
    if (index < 0) return;
    const insertion = index + (target.position === 'after' ? 1 : 0);
    moveMember(from, insertion - (from < insertion ? 1 : 0));
  });
  const { draggedMember, memberDrop } = memberDrag;
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'projects' | 'members' | 'archive'; id: string; name: string } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const leaveDialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(draft) !== baseline;
  const blocker = useBlocker(dirty || photoBusy);
  useEffect(() => {
    if (blocker.state === 'blocked') leaveDialogRef.current?.showModal();
    else leaveDialogRef.current?.close();
  }, [blocker]);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  useEffect(() => {
    if (!dirtyRef.current) {
      setMemberKeys(keys => content.members.map(member => keys[draft.members.findIndex(entry => entry.id === member.id)] ?? crypto.randomUUID()));
      setDraft(structuredClone(content)); setBaseline(JSON.stringify(content));
    }
  }, [content]);
  useEffect(() => {
    const beforeLeave = (event: BeforeUnloadEvent) => { if (dirty || photoBusy) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', beforeLeave);
    return () => window.removeEventListener('beforeunload', beforeLeave);
  }, [dirty, photoBusy]);
  useEffect(() => {
    if (deleteTarget) dialogRef.current?.showModal(); else dialogRef.current?.close();
  }, [deleteTarget]);

  function changeSite(key: 'history' | 'supportMessage' | 'contactEmail' | 'discordUrl' | 'githubUrl', value: string) {
    setDraft(previous => ({ ...previous, site: { ...previous.site, [key]: value } })); setMessage('');
  }
  function updateEntry(kind: 'projects' | 'members', index: number, key: string, value: string | boolean) {
    setDraft(previous => ({ ...previous, [kind]: previous[kind].map((item, i) => i === index ? { ...item, [key]: value } : item) })); setMessage('');
  }
  function expandMember(key: string, expanded: boolean) {
    setCollapsedMembers(previous => {
      const next = new Set(previous);
      if (expanded) next.delete(key); else next.add(key);
      return next;
    });
  }
  function moveMember(from: number, to: number) {
    if (photoBusy || saving || from === to || from < 0 || to < 0 || from >= draft.members.length || to >= draft.members.length) return;
    const move = <T,>(items: T[]) => {
      const next = [...items];
      next.splice(to, 0, next.splice(from, 1)[0]);
      return next;
    };
    setDraft(previous => ({ ...previous, members: move(previous.members) }));
    setMemberKeys(move);
    setMessage('');
    setOrderMessage(`${draft.members[from].name || '새 팀원'} 프로필을 ${to + 1}번째로 이동했습니다. 변경 사항을 저장해 주세요.`);
  }
  async function persist(event: FormEvent) {
    event.preventDefault();
    if (photoBusy || saving) return;
    setSaving(true); setMessage(''); setError('');
    try {
      const valid = validateContent(draft);
      await save(valid); setDraft(valid); setBaseline(JSON.stringify(valid));
      setOrderMessage('');
      setMessage(local ? '이 브라우저에 저장했습니다. 사이트 보기에서 확인해 보세요.' : '사이트에 변경 사항을 저장했습니다.');
    } catch (err) { setError(err instanceof Error ? err.message : '저장하지 못했습니다. 다시 시도해 주세요.'); }
    finally { setSaving(false); }
  }
  async function importFile(file?: File) {
    if (!file) return;
    setError(''); setMessage('');
    try {
      if (file.size > 20_000_000) throw new Error('20MB 이하의 콘텐츠 JSON 파일만 가져올 수 있습니다.');
      const incoming = validateContent(JSON.parse(await file.text()));
      if (dirty && !window.confirm('현재 저장하지 않은 변경 사항을 가져온 콘텐츠로 교체할까요?')) return;
      setDraft(incoming); setMemberKeys(incoming.members.map(() => crypto.randomUUID())); setCollapsedMembers(new Set()); memberDrag.cancel(); setOrderMessage('');
      setMessage('백업을 불러왔습니다. 내용을 확인한 후 저장해 주세요.');
    } catch (err) { setError(err instanceof Error ? err.message : '유효한 해월 콘텐츠 백업 파일이 아닙니다.'); }
    finally { if (fileRef.current) fileRef.current.value = ''; }
  }
  async function logout() {
    if (dirty && !window.confirm('저장하지 않은 변경 사항이 있습니다. 편집을 종료할까요?')) return;
    try { await onLogout(); } catch (err) { setError(err instanceof Error ? err.message : '로그아웃하지 못했습니다.'); }
  }

  return <div className="admin-page"><div className="admin-heading"><div><h1>해월 스튜디오</h1><p>우리의 이야기가 세상과 만나는 곳.</p></div><div className="admin-top-actions"><a href="/" target="_blank" rel="noreferrer" className="button button-outline button-small"><Eye size={16}/>사이트 보기</a><button onClick={() => void logout()} disabled={photoBusy || saving} className="icon-button" aria-label={local ? '편집 체험 종료' : '로그아웃'}><LogOut size={19}/></button></div></div>{local && <div className="notice admin-preview-notice"><LockKeyhole size={17}/><span><strong>로컬 편집 체험</strong> · 이 브라우저에만 저장되며, 다른 사용자에게 공개되지 않습니다. 실제 로그인은 Supabase 연결이 필요합니다.</span></div>}
    <div className="admin-layout"><aside className="admin-sidebar"><nav aria-label="관리자 편집 메뉴">{tabs.map(item => <button key={item.id} disabled={photoBusy || saving} className={tab === item.id ? 'active' : ''} onClick={() => { setTab(item.id); setError(''); }} aria-current={tab === item.id ? 'page' : undefined}><item.icon size={18}/>{item.label}{item.id === 'projects' && <span>{draft.projects.length}</span>}{item.id === 'members' && <span>{draft.members.length}</span>}</button>)}</nav><div className="admin-backup"><p>콘텐츠를 안전하게 보관하세요.</p><BackupButton content={draft}/><button className="button button-outline button-small" disabled={photoBusy || saving} onClick={() => fileRef.current?.click()}><FileUp size={15}/>백업 가져오기</button><input ref={fileRef} type="file" accept=".json,application/json" className="visually-hidden" tabIndex={-1} aria-label="콘텐츠 백업 파일" onChange={event => void importFile(event.target.files?.[0])}/></div></aside>
    <div className="editor-main"><form onSubmit={event => void persist(event)}><fieldset className="editor-fields" disabled={photoBusy || saving}><div className="editor-toolbar"><div><h2>{tabs.find(item => item.id === tab)?.label}</h2><span>{dirty ? '저장하지 않은 변경 사항이 있어요.' : '모든 변경 사항이 저장되어 있어요.'}</span></div><button type="submit" className="button button-primary button-small" disabled={photoBusy || saving || loading || Boolean(loadError) || !dirty}>{saving ? <Waves size={16}/> : dirty ? <Save size={16}/> : <Check size={16}/>} {saving ? '저장 중…' : '변경 사항 저장'}</button></div>
    {loadError && <div className="form-error" role="alert">{loadError}<button type="button" onClick={() => void reload()}>다시 불러오기</button></div>}{error && <div className="form-error" role="alert">{error}</div>}{message && <div className="success-message" role="status"><Check size={17}/>{message}</div>}
    {tab === 'archive' && <ArchiveEditor entries={draft.archive} local={local} onChange={archive => { setDraft(previous => ({ ...previous, archive })); setMessage(''); }} onDelete={entry => setDeleteTarget({ kind: 'archive', id: entry.id, name: entry.title || '제목 없는 게시물' })} onBusyChange={setPhotoBusy}/>}
    {tab === 'history' && <section className="editor-section"><h3>연혁</h3><Field label="연혁" value={draft.site.history} onChange={v => changeSite('history', v)} multiline required={false} help="날짜와 내용을 한 줄에 하나씩 입력해 주세요. 입력한 순서대로 해월 소개에 표시됩니다."/></section>}
    {tab === 'projects' && <><p className="editor-help">프로젝트 이름, 이미지, 상세 소개를 관리합니다. 실제 정보로 바꾼 뒤 ‘예시 표시’를 해제해 주세요.</p>{draft.projects.map((project, index) => <section className="editor-section entry-editor" key={index}><div className="entry-heading"><h3>{project.name || '새 프로젝트'}</h3><button type="button" className="icon-button danger" aria-label={`${project.name} 삭제`} onClick={() => setDeleteTarget({ kind: 'projects', id: project.id, name: project.name })}><Trash2 size={17}/></button></div><div className="field-grid"><Field label="프로젝트 이름" value={project.name} onChange={v => updateEntry('projects', index, 'name', v)}/><Field label="주소 슬러그" value={project.id} onChange={v => updateEntry('projects', index, 'id', v)} help="예: echoes-of-the-tide"/><Field label="영문 제목" value={project.subtitle} onChange={v => updateEntry('projects', index, 'subtitle', v)}/><Field label="장르" value={project.genre} onChange={v => updateEntry('projects', index, 'genre', v)}/><label className="field"><span>진행 상태</span><select value={project.status} onChange={e => updateEntry('projects', index, 'status', e.target.value)}>{['개발 중', '공개 예정', '출시'].map(s => <option key={s}>{s}</option>)}</select></label><label className="field"><span>기본 표지 테마</span><select value={project.theme} onChange={e => updateEntry('projects', index, 'theme', e.target.value)}><option value="tide">잔향의 바다 · 보라</option><option value="orbit">달의 궤도 · 남색</option><option value="garden">빛의 정원 · 민트</option></select></label></div><Field label="프로젝트 소개" value={project.description} onChange={v => updateEntry('projects', index, 'description', v)} multiline/><Field label="표지 이미지 URL" value={project.image} onChange={v => updateEntry('projects', index, 'image', v)} required={false} help="https:// 이미지 주소 또는 /images/파일명. 비워 두면 기본 표지를 사용합니다."/><Field label="플레이 · 프로젝트 URL" value={project.link} onChange={v => updateEntry('projects', index, 'link', v)} required={false} type="url"/><div className="toggle-row"><Toggle checked={project.featured} onChange={v => updateEntry('projects', index, 'featured', v)}>홈에 표시 (최대 3개)</Toggle><Toggle checked={project.demo} onChange={v => updateEntry('projects', index, 'demo', v)}>콘셉트 예시 표시</Toggle></div></section>)}{!draft.projects.length && <p className="editor-empty">등록된 프로젝트가 없습니다. 첫 프로젝트를 추가해 주세요.</p>}<button type="button" className="button button-outline" onClick={() => setDraft(prev => ({ ...prev, projects: [...prev.projects, { id: `project-${crypto.randomUUID().slice(0, 8)}`, name: '새 프로젝트', subtitle: '', genre: '', status: '공개 예정', description: '', theme: 'tide', image: '', link: '', featured: false, demo: false }] }))}><Plus size={17}/>프로젝트 추가</button></>}
    {tab === 'members' && <>
      <div className="member-list-toolbar">
        <p className="editor-help" id="member-order-help">왼쪽 손잡이를 드래그하거나 위·아래 버튼으로 순서를 바꿀 수 있어요. 손잡이에서는 방향키도 사용할 수 있습니다. 수정한 뒤 변경 사항을 저장해 주세요.</p>
        {draft.members.length > 0 && <div className="member-list-actions">
          <button type="button" className="button button-outline button-small" onClick={() => setCollapsedMembers(new Set(memberKeys))}>모두 접기</button>
          <button type="button" className="button button-outline button-small" onClick={() => setCollapsedMembers(new Set())}>모두 펼치기</button>
        </div>}
      </div>
      <p className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">{orderMessage}</p>
      {draft.members.map((member, index) => {
        const key = memberKeys[index];
        return <MemberEditorCard key={key} member={member} index={index} count={draft.members.length}
          expanded={!collapsedMembers.has(key)} onExpandedChange={expanded => expandMember(key, expanded)}
          disabled={photoBusy || saving} dragging={draggedMember === key}
          dropPosition={draggedMember && draggedMember !== key && memberDrop?.key === key ? memberDrop.position : null}
          editorKey={key} onPointerDown={event => memberDrag.start(key, event)}
          onPointerMove={memberDrag.move} onPointerUp={memberDrag.finish} onDragCancel={memberDrag.cancel}
          onMove={to => moveMember(index, to)}
          onDelete={() => setDeleteTarget({ kind: 'members', id: member.id, name: member.name })}>
          <div className="field-grid"><Field label="이름 · 닉네임" value={member.name} onChange={v => updateEntry('members', index, 'name', v)}/><Field label="주소 슬러그" value={member.id} onChange={v => updateEntry('members', index, 'id', v)}/><Field label="역할" value={member.role} onChange={v => updateEntry('members', index, 'role', v)}/><label className="field"><span>프로필 색상</span><select value={member.theme} onChange={e => updateEntry('members', index, 'theme', e.target.value)}><option value="lilac">라일락</option><option value="mint">민트</option><option value="rose">로즈</option><option value="blue">블루</option></select></label></div><Field label="한 줄 소개" value={member.tagline} onChange={v => updateEntry('members', index, 'tagline', v)}/><Field label="자기소개" value={member.bio} onChange={v => updateEntry('members', index, 'bio', v)} multiline/><Field label="활동 분야" value={member.skills} onChange={v => updateEntry('members', index, 'skills', v)} help="쉼표로 구분해 주세요. 예: 기획, 스토리, 레벨 디자인"/><ProfilePhotoField member={member} local={local} onChange={v => updateEntry('members', index, 'image', v)} onBusyChange={setPhotoBusy}/><Field label="프로필 이미지 URL" value={member.image} onChange={v => updateEntry('members', index, 'image', v)} required={false} help="사진을 올리면 주소가 자동으로 입력됩니다. 공개 HTTPS 이미지 주소를 직접 입력해도 됩니다."/><Field label="포트폴리오 URL" value={member.link} onChange={v => updateEntry('members', index, 'link', v)} required={false} type="url"/>
        </MemberEditorCard>;
      })}
      {!draft.members.length && <p className="editor-empty">등록된 팀원이 없습니다. 첫 프로필을 추가해 주세요.</p>}
      <button className="button button-outline" type="button" onClick={() => {
        setMemberKeys(previous => [...previous, crypto.randomUUID()]);
        setDraft(prev => ({ ...prev, members: [...prev.members, { id: `member-${crypto.randomUUID().slice(0, 8)}`, name: '새 팀원', role: '', tagline: '', bio: '', skills: '', theme: 'lilac', image: '', link: '', demo: false }] }));
        setMessage('');
      }}><Plus size={17}/>팀원 추가</button>
    </>}
    {tab === 'recruitment' && <>{(['haewol', 'igt'] as const).map(kind => {
      const item = draft.recruitment[kind];
      const update = (key: string, value: string | boolean) => setDraft(prev => ({ ...prev, recruitment: { ...prev.recruitment, [kind]: { ...prev.recruitment[kind], [key]: value } } }));
      return <section key={kind} className="editor-section"><h3>{kind === 'haewol' ? '해월 지원 · 개인' : '해월 IGT 지원 · 팀원'}</h3><Field label="모집 제목" value={item.title} onChange={v => update('title', v)}/><Field label="모집 소개" value={item.description} onChange={v => update('description', v)} multiline/><Field label={kind === 'haewol' ? '모집 분야' : '지원 안내'} value={item.roles} onChange={v => update('roles', v)} multiline help="한 줄에 한 항목씩 입력해 주세요."/><Field label="지원자에게 전할 안내" value={item.expectations} onChange={v => update('expectations', v)} multiline/><Field label="공식 지원서 URL" value={item.formUrl} onChange={v => update('formUrl', v)} type="url" required={false} help="Google Forms 등 실제 접수 폼의 https:// 주소를 입력해 주세요."/><Toggle checked={item.open} onChange={v => update('open', v)}>지원 접수 시작</Toggle><p className="editor-help">접수 시작을 켜고 지원서 URL을 입력해야 방문자에게 지원 버튼이 표시됩니다.</p></section>;
    })}</>}
    {tab === 'support' && <><section className="editor-section"><h3>후원 안내</h3><Field label="후원 페이지 소개" value={draft.site.supportMessage} onChange={v => changeSite('supportMessage', v)} multiline/><div className="notice">현재는 후원 준비 중 화면입니다. 계좌와 결제 기능은 포함하지 않습니다.</div></section><section className="editor-section"><h3>공식 채널</h3><p className="editor-help">등록한 주소만 하단에 표시됩니다. 아직 없는 채널은 비워 두세요.</p><Field label="문의 이메일" value={draft.site.contactEmail} onChange={v => changeSite('contactEmail', v)} type="email" required={false}/><Field label="Discord 초대 URL" value={draft.site.discordUrl} onChange={v => changeSite('discordUrl', v)} type="url" required={false}/><Field label="GitHub URL" value={draft.site.githubUrl} onChange={v => changeSite('githubUrl', v)} type="url" required={false}/></section></>}
    </fieldset></form></div></div>
    <dialog ref={dialogRef} className="confirm-dialog" aria-labelledby="delete-title" onCancel={() => setDeleteTarget(null)}><button className="icon-button dialog-close" aria-label="닫기" onClick={() => setDeleteTarget(null)}><X size={19}/></button><h2 id="delete-title">이 항목을 삭제할까요?</h2><p>‘{deleteTarget?.name}’을 편집 목록에서 제거합니다. 사이트에는 변경 사항을 저장한 뒤 반영됩니다.</p><div className="dialog-actions"><button className="button button-outline" onClick={() => setDeleteTarget(null)}>취소</button><button className="button button-danger" onClick={() => { if (deleteTarget) { if (deleteTarget.kind === 'members') setMemberKeys(keys => keys.filter((_key, index) => draft.members[index].id !== deleteTarget.id)); setDraft(prev => ({ ...prev, [deleteTarget.kind]: prev[deleteTarget.kind].filter(item => item.id !== deleteTarget.id) })); setMessage(''); } setDeleteTarget(null); }}>삭제하기</button></div></dialog>
    <dialog ref={leaveDialogRef} className="confirm-dialog" aria-labelledby="leave-title" onCancel={() => { if (blocker.state === 'blocked') blocker.reset(); }}><h2 id="leave-title">변경 사항을 남겨 두고 떠날까요?</h2><p>아직 저장하지 않은 내용이 있습니다. 편집을 계속하거나, 변경 사항을 버리고 페이지를 이동할 수 있어요.</p><div className="dialog-actions"><button className="button button-outline" onClick={() => { if (blocker.state === 'blocked') blocker.reset(); }}>계속 편집하기</button><button className="button button-danger" onClick={() => { if (blocker.state === 'blocked') blocker.proceed(); }}>저장하지 않고 이동</button></div></dialog>
  </div>;
}
