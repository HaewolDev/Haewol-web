import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { uploadArchiveMedia, validateArchiveMedia } from './archive-media';

const storage = vi.hoisted(() => ({ upload: vi.fn(), getPublicUrl: vi.fn() }));
vi.mock('./supabase', () => ({ supabase: { storage: { from: () => storage } } }));

describe('archive media upload boundaries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ close: vi.fn() }));
    storage.upload.mockResolvedValue({ error: null });
    storage.getPublicUrl.mockImplementation((path: string) => ({ data: { publicUrl: `https://example.supabase.co/storage/v1/object/public/archive-media/${path}` } }));
  });
  afterEach(() => vi.unstubAllGlobals());
  it.each(['text/html', 'image/svg+xml', 'application/javascript', ''])('rejects unsupported content: %s', type => {
    expect(() => validateArchiveMedia({ type, size: 10 }, 'image')).toThrow();
    expect(() => validateArchiveMedia({ type, size: 10 }, 'audio')).toThrow();
  });
  it('enforces independent image/audio limits and rejects empty files', () => {
    expect(() => validateArchiveMedia({ type: 'image/png', size: 5 * 1024 * 1024 + 1 }, 'image')).toThrow('5MB');
    expect(() => validateArchiveMedia({ type: 'audio/mpeg', size: 20 * 1024 * 1024 + 1 }, 'audio')).toThrow('20MB');
    expect(() => validateArchiveMedia({ type: 'audio/wav', size: 0 }, 'audio')).toThrow('빈 파일');
    expect(validateArchiveMedia({ type: 'audio/mp4', size: 100 }, 'audio')).toBe('m4a');
    expect(storage.upload).not.toHaveBeenCalled();
  });
  it('rejects corrupt images and storage failures without producing URLs', async () => {
    vi.mocked(createImageBitmap).mockRejectedValue(new Error('decode failed'));
    await expect(uploadArchiveMedia(new File(['bad'], 'art.png', { type: 'image/png' }), 'image')).rejects.toThrow('이미지를 읽을 수 없습니다');
    expect(storage.upload).not.toHaveBeenCalled();
    storage.upload.mockResolvedValue({ error: { message: 'denied' } });
    await expect(uploadArchiveMedia(new File(['sound'], 'song.mp3', { type: 'audio/mpeg' }), 'audio')).rejects.toThrow('파일을 올리지 못했습니다');
    expect(storage.getPublicUrl).not.toHaveBeenCalled();
  });
  it('uploads audio and images to unique paths without replacing published files', async () => {
    const image = await uploadArchiveMedia(new File(['image'], '../name.png', { type: 'image/png' }), 'image');
    const audio = await uploadArchiveMedia(new File(['sound'], 'private-name.mp3', { type: 'audio/mpeg' }), 'audio');
    expect(image).toMatch(/archive-media\/image\/[a-f0-9-]+\.png$/);
    expect(audio).toMatch(/archive-media\/audio\/[a-f0-9-]+\.mp3$/);
    expect(storage.upload).toHaveBeenLastCalledWith(expect.any(String), expect.any(File), expect.objectContaining({ upsert: false, contentType: 'audio/mpeg' }));
  });
});
