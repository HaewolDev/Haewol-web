import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_PROFILE_PHOTO_BYTES, uploadProfilePhoto } from './profile-photo';

const storage = vi.hoisted(() => ({ upload: vi.fn(), getPublicUrl: vi.fn() }));
vi.mock('./supabase', () => ({ supabase: { storage: { from: () => storage } } }));

describe('profile photo upload boundaries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ close: vi.fn() }));
    storage.upload.mockResolvedValue({ error: null });
    storage.getPublicUrl.mockImplementation((path: string) => ({ data: { publicUrl: `https://example.supabase.co/storage/v1/object/public/profile-photos/${path}` } }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each(['image/svg+xml', 'text/html', 'application/pdf', ''])('rejects unsupported content before uploading: %s', type => {
    return expect(uploadProfilePhoto(new File(['content'], 'photo.png', { type }))).rejects.toThrow('JPG, PNG');
  });
  it('rejects empty and oversized files before decoding or uploading', async () => {
    await expect(uploadProfilePhoto(new File([], 'empty.png', { type: 'image/png' }))).rejects.toThrow('빈 파일');
    await expect(uploadProfilePhoto(new File([new Uint8Array(MAX_PROFILE_PHOTO_BYTES + 1)], 'large.png', { type: 'image/png' }))).rejects.toThrow('5MB');
    expect(createImageBitmap).not.toHaveBeenCalled();
    expect(storage.upload).not.toHaveBeenCalled();
  });
  it('rejects a corrupt image without sending it to storage', async () => {
    vi.mocked(createImageBitmap).mockRejectedValue(new Error('Decode failed'));
    await expect(uploadProfilePhoto(new File(['not an image'], 'photo.png', { type: 'image/png' }))).rejects.toThrow('사진을 읽을 수 없습니다');
    expect(storage.upload).not.toHaveBeenCalled();
  });
  it('uses unique paths for replacements and returns persistable public URLs', async () => {
    const file = new File(['image'], '../private-name.png', { type: 'image/png' });
    const first = await uploadProfilePhoto(file);
    const second = await uploadProfilePhoto(file);
    expect(first).toMatch(/^https:\/\/example\.supabase\.co\/storage\/v1\/object\/public\/profile-photos\/[a-f0-9-]+\.png$/);
    expect(second).not.toBe(first);
    expect(storage.upload).toHaveBeenCalledWith(expect.any(String), file, expect.objectContaining({ upsert: false, contentType: 'image/png' }));
  });
  it('does not report a public URL when storage rejects the upload', async () => {
    storage.upload.mockResolvedValue({ error: { message: 'Unauthorized' } });
    await expect(uploadProfilePhoto(new File(['image'], 'photo.webp', { type: 'image/webp' }))).rejects.toThrow('사진을 업로드하지 못했습니다');
    expect(storage.getPublicUrl).not.toHaveBeenCalled();
  });
});
