import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarkdownViewer } from './markdown-viewer';
import { markdownImage } from './lib/markdown-edit';
import { archiveEntrySchema } from './lib/content';

const render = (value: string) => renderToStaticMarkup(<MarkdownViewer value={value}/>);

describe('development-note Markdown viewer', () => {
  it('renders headings, tasks, tables, code and original line breaks', () => {
    const html = render('# 개발 기록\n\n첫 줄\n둘째 줄\n\n- [x] 구현 완료\n\n| 작업 | 상태 |\n| --- | --- |\n| 전투 | 완료 |\n\n```ts\nconst done = true;\n```');
    expect(html).toContain('<h2>개발 기록</h2>');
    expect(html).toContain('첫 줄<br/>\n둘째 줄');
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('checked=""');
    expect(html).toContain('<table>');
    expect(html).toContain('<code class="language-ts">const done = true;');
  });
  it('round-trips Markdown through the existing saved entry and renders images in order', () => {
    const image = markdownImage('화면 [개선]', 'https://example.com/shot(1).png');
    const body = `시작 문단\n\n${image}\n\n중간 문단\n\n![다음 화면](/images/haewol-jellyfish.jpg)\n\n마지막 문단`;
    const entry = archiveEntrySchema.parse(JSON.parse(JSON.stringify({ id: 'test-note', category: '개발일지', title: '기록', author: '해월', date: '2026-11-29', summary: '', body, image: '', imageAlt: '', audio: '', link: '' })));
    const html = render(entry.body);
    expect(entry.body).toBe(body);
    expect(html).toContain('alt="화면 [개선]"');
    expect(html).toContain('src="https://example.com/shot(1).png"');
    expect(html.indexOf('시작 문단')).toBeLessThan(html.indexOf('<img'));
    expect(html.indexOf('<img')).toBeLessThan(html.indexOf('중간 문단'));
    expect(html.lastIndexOf('<img')).toBeLessThan(html.indexOf('마지막 문단'));
  });
  it('blocks raw HTML and unsafe image and link URLs', () => {
    const html = render('<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">\n\n[클릭](javascript:alert%281%29)\n\n![위험](data:image/svg+xml;base64,PHN2Zz4=)');
    expect(html).not.toMatch(/<script|<img|onerror|javascript:|data:image/);
    expect(html).toContain('이미지를 불러오지 못했어요.');
  });
  it('keeps external links separate and renders ordinary text normally', () => {
    const html = render('일반 개발 기록\n\n[참고](https://example.com)');
    expect(html).toContain('<p>일반 개발 기록</p>');
    expect(html).toContain('target="_blank" rel="noreferrer noopener"');
  });
});
