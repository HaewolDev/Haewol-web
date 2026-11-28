import { supabase } from './supabase';

export const PROFILE_PHOTO_BUCKET = 'profile-photos';
export const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;
export const PROFILE_PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp';
const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export async function uploadProfilePhoto(file: File): Promise<string> {
  const extension = extensions[file.type];
  if (!extension) throw new Error('JPG, PNG 또는 WebP 사진을 선택해 주세요.');
  if (!file.size) throw new Error('빈 파일입니다. 다른 사진을 선택해 주세요.');
  if (file.size > MAX_PROFILE_PHOTO_BYTES) throw new Error('사진은 5MB 이하로 선택해 주세요.');
  if (!supabase) throw new Error('사진 업로드는 관리자 로그인 후 사용할 수 있습니다.');

  try {
    const image = await createImageBitmap(file);
    image.close();
  } catch {
    throw new Error('사진을 읽을 수 없습니다. 다른 JPG, PNG 또는 WebP 파일을 선택해 주세요.');
  }

  // New paths preserve the published photo until the editor saves the replacement.
  const path = `${crypto.randomUUID()}.${extension}`;
  const bucket = supabase.storage.from(PROFILE_PHOTO_BUCKET);
  const { error } = await bucket.upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false });
  if (error) throw new Error('사진을 업로드하지 못했습니다. 연결과 관리자 로그인 상태를 확인한 뒤 다시 시도해 주세요.');
  return bucket.getPublicUrl(path).data.publicUrl;
}
