import { supabase } from './supabase';

export type ArchiveMediaKind = 'image' | 'audio';
export const ARCHIVE_MEDIA_BUCKET = 'archive-media';
const imageTypes: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const audioTypes: Record<string, string> = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/wave': 'wav', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a' };
export const archiveMediaAccept = { image: Object.keys(imageTypes).join(','), audio: `${Object.keys(audioTypes).join(',')},.mp3,.wav,.ogg,.m4a` };

export function validateArchiveMedia(file: Pick<File, 'type' | 'size'>, kind: ArchiveMediaKind) {
  const extension = (kind === 'image' ? imageTypes : audioTypes)[file.type];
  if (!extension) throw new Error(kind === 'image' ? 'JPG, PNG, WebP 이미지 파일을 선택해 주세요.' : 'MP3, WAV, OGG, M4A 음악 파일을 선택해 주세요.');
  if (!file.size) throw new Error('빈 파일입니다. 다른 파일을 선택해 주세요.');
  const limit = kind === 'image' ? 5 : 20;
  if (file.size > limit * 1024 * 1024) throw new Error(`${kind === 'image' ? '이미지' : '음악'}는 ${limit}MB 이하로 선택해 주세요.`);
  return extension;
}

export async function uploadArchiveMedia(file: File, kind: ArchiveMediaKind): Promise<string> {
  const extension = validateArchiveMedia(file, kind);
  if (!supabase) throw new Error('파일 업로드는 관리자 로그인 후 사용할 수 있습니다.');
  if (kind === 'image') {
    try { const bitmap = await createImageBitmap(file); bitmap.close(); }
    catch { throw new Error('이미지를 읽을 수 없습니다. 다른 이미지 파일을 선택해 주세요.'); }
  }
  // Immutable paths keep existing publications and backups intact until saved.
  const bucket = supabase.storage.from(ARCHIVE_MEDIA_BUCKET);
  const path = `${kind}/${crypto.randomUUID()}.${extension}`;
  const { error } = await bucket.upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false });
  if (error) throw new Error('파일을 올리지 못했습니다. 연결과 관리자 로그인 상태를 확인한 뒤 다시 시도해 주세요.');
  return bucket.getPublicUrl(path).data.publicUrl;
}
