import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { defaultContent, validateContent, type SiteContent } from './content';
import { localEditorEnabled, supabase } from './supabase';

export const STORAGE_KEY = 'haewol-content-v1';
type ContentContext = {
  content: SiteContent; loading: boolean; loadError: string;
  save: (content: SiteContent) => Promise<void>; reload: () => Promise<void>;
};
const Context = createContext<ContentContext | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const revision = useRef<number | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      if (supabase) {
        const { data, error } = await supabase.from('site_content').select('content, revision').eq('id', 'main').maybeSingle();
        if (error) throw new Error('콘텐츠를 불러오지 못했습니다. 연결 설정을 확인한 뒤 다시 시도해 주세요.');
        setContent(data ? validateContent(data.content) : defaultContent);
        revision.current = data?.revision ?? null;
      } else if (localEditorEnabled) {
        const raw = localStorage.getItem(STORAGE_KEY);
        setContent(raw ? validateContent(JSON.parse(raw)) : defaultContent);
      }
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : '콘텐츠를 불러오지 못했습니다.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    void reload();
    const sync = (event: StorageEvent) => { if (event.key === STORAGE_KEY && localEditorEnabled) void reload(); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [reload]);

  async function save(input: SiteContent) {
    if (loading || loadError) throw new Error('저장 전에 콘텐츠를 다시 불러와 주세요. 기존 내용을 보호하기 위해 저장을 중단했습니다.');
    const next = validateContent(input);
    if (supabase) {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error('로그인이 만료되었습니다. 다시 로그인해 주세요.');
      const query = revision.current === null
        ? supabase.from('site_content').insert({ id: 'main', content: next, revision: 1 })
        : supabase.from('site_content').update({ content: next, revision: revision.current + 1 }).eq('id', 'main').eq('revision', revision.current);
      const { data, error } = await query.select('revision').maybeSingle();
      if (error || !data) throw new Error('저장하지 못했습니다. 관리자 권한과 연결을 확인해 주세요. 다른 관리자가 수정했다면 백업을 내보낸 후 새로고침해 주세요.');
      revision.current = data.revision;
    } else if (localEditorEnabled) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
      catch { throw new Error('브라우저 저장 공간이 부족하거나 차단되어 있습니다. JSON 백업으로 내용을 보관해 주세요.'); }
    } else { throw new Error('콘텐츠 저장을 위해 Supabase 연결이 필요합니다.'); }
    setContent(next);
  }

  return <Context.Provider value={{ content, loading, loadError, save, reload }}>{children}</Context.Provider>;
}

export function useContent() {
  const context = useContext(Context);
  if (!context) throw new Error('ContentProvider is missing');
  return context;
}
