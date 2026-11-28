import { useEffect, useId, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { MemberAvatar } from './components';
import type { Member } from './lib/content';
import { PROFILE_PHOTO_ACCEPT, uploadProfilePhoto } from './lib/profile-photo';

export function ProfilePhotoField({ member, local, onChange, onBusyChange }: {
  member: Member; local: boolean; onChange: (url: string) => void; onBusyChange: (busy: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mounted = useRef(true);
  const busyRef = useRef(false);
  const helpId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function selectPhoto(file?: File) {
    if (!file || busyRef.current) return;
    busyRef.current = true;
    setBusy(true); onBusyChange(true); setError(''); setMessage('');
    try {
      const url = await uploadProfilePhoto(file);
      if (!mounted.current) return;
      onChange(url);
      setMessage('사진을 올렸습니다. 변경 사항을 저장하면 프로필에 반영됩니다.');
    } catch (err) {
      if (mounted.current) setError(err instanceof Error ? err.message : '사진 업로드에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      busyRef.current = false;
      onBusyChange(false);
      if (mounted.current) setBusy(false);
    }
  }

  return <div className="profile-photo-field" aria-busy={busy}>
    <div className="profile-photo-preview"><MemberAvatar member={member}/></div>
    <div className="profile-photo-controls">
      <h4>프로필 사진</h4>
      <p id={helpId}>{local ? '사진 업로드는 관리자 로그인 후 사용할 수 있습니다. 아래에서 이미지 주소를 입력할 수 있어요.' : 'JPG, PNG, WebP · 최대 5MB. 사진은 프로필에 맞춰 가운데로 표시됩니다.'}</p>
      <div className="profile-photo-actions">
        <button type="button" className="button button-outline button-small" disabled={local || busy} aria-describedby={helpId} onClick={() => inputRef.current?.click()}><ImagePlus size={17}/>{busy ? '사진 업로드 중…' : member.image ? '사진 변경' : '사진 올리기'}</button>
        {member.image && <button type="button" className="button button-outline button-small" disabled={busy} onClick={() => { onChange(''); setError(''); setMessage('사진을 제거했습니다. 변경 사항을 저장하면 기본 이미지로 표시됩니다.'); }}><Trash2 size={16}/>사진 삭제</button>}
      </div>
      <input ref={inputRef} type="file" accept={PROFILE_PHOTO_ACCEPT} className="visually-hidden" tabIndex={-1} aria-label={`${member.name} 프로필 사진 선택`} disabled={local || busy} onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; void selectPhoto(file); }}/>
      {busy && <p role="status">사진을 업로드하고 있어요…</p>}
      {error && <div className="form-error" role="alert">{error}</div>}
      {message && <p className="profile-photo-message" role="status">{message}</p>}
    </div>
  </div>;
}
