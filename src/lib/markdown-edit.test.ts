import { describe, expect, it } from 'vitest';
import { formatMarkdown, markdownImage, MARKDOWN_LIMIT, replaceMarkdown } from './markdown-edit';

describe('Markdown editing', () => {
  it('formats the selected Korean text without changing surrounding text', () => {
    expect(formatMarkdown('오늘 전투 구현', { start: 3, end: 5 }, 'bold')).toEqual({ value: '오늘 **전투** 구현', start: 5, end: 7 });
  });
  it('adds list markers to whole selected lines, excluding an unselected next line', () => {
    const result = formatMarkdown('첫 작업\n다음 작업\n마무리', { start: 2, end: 11 }, 'list');
    expect(result.value).toBe('- 첫 작업\n- 다음 작업\n마무리');
  });
  it('can format the very beginning of an empty first line', () => {
    expect(formatMarkdown('\n기록', { start: 0, end: 0 }, 'heading').value).toBe('## 소제목\n기록');
  });
  it('uses a safe fence when selected code already contains a code fence', () => {
    expect(formatMarkdown('```js\ncode\n```', { start: 0, end: 14 }, 'code').value).toBe('````\n```js\ncode\n```\n````');
  });
  it('inserts images between paragraphs and leaves a caret after the image', () => {
    const source = '시작\n\n다음';
    const image = markdownImage('전투 화면', 'https://example.com/shot(1).png');
    const result = replaceMarkdown(source, { start: 4, end: 4 }, image, true);
    expect(result.value).toBe(`시작\n\n${image}\n\n다음`);
    expect(result.start).toBe(4 + image.length);
  });
  it('escapes image descriptions and angle-bracket destinations', () => {
    expect(markdownImage('화면 [개선] *버전*', 'https://example.com/a b.png')).toBe('![화면 \\[개선\\] \\*버전\\*](<https://example.com/a%20b.png>)');
  });
  it('rejects insertion exceeding the storage limit without truncation', () => {
    expect(() => replaceMarkdown('가'.repeat(MARKDOWN_LIMIT), { start: 3, end: 3 }, '추가')).toThrow('50,000자');
    expect(replaceMarkdown('가'.repeat(MARKDOWN_LIMIT), { start: 0, end: 2 }, '수정').value.length).toBe(MARKDOWN_LIMIT);
  });
});
