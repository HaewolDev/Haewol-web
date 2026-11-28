import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const supabase = url && key ? createClient(url, key) : null;
export const localEditorEnabled = !supabase && import.meta.env.DEV && (
  ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  || import.meta.env.VITE_ENABLE_LOCAL_EDITOR === 'true'
);
