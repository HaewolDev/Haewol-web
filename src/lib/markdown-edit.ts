export const MARKDOWN_LIMIT = 50000;

export type TextSelection = { start: number; end: number };
export type MarkdownEdit = TextSelection & { value: string };
export type MarkdownAction = 'heading' | 'bold' | 'italic' | 'quote' | 'list' | 'task' | 'code' | 'link';

export function replaceMarkdown(value: string, selection: TextSelection, text: string, block = false): MarkdownEdit {
  const before = value.slice(0, selection.start);
  const after = value.slice(selection.end);
  const leading = block && before ? (before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n') : '';
  const trailing = block && after ? (after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n') : '';
  const next = `${before}${leading}${text}${trailing}${after}`;
  if (next.length > MARKDOWN_LIMIT) throw new Error('본문은 50,000자까지 작성할 수 있어요. 내용을 줄인 뒤 다시 삽입해 주세요.');
  const caret = before.length + leading.length + text.length;
  return { value: next, start: caret, end: caret };
}

export function formatMarkdown(value: string, selection: TextSelection, action: MarkdownAction): MarkdownEdit {
  const selected = value.slice(selection.start, selection.end);
  const wrappers = { bold: ['**', '**', '굵은 글씨'], italic: ['*', '*', '기울임 글씨'], link: ['[', '](https://)', '링크 제목'] };
  if (action === 'bold' || action === 'italic' || action === 'link') {
    const [before, after, fallback] = wrappers[action];
    const text = selected || fallback;
    const result = replaceMarkdown(value, selection, `${before}${text}${after}`);
    const start = selection.start + before.length;
    return { ...result, start, end: start + text.length };
  }
  if (action === 'code') {
    // A longer fence also accepts selected code that contains backticks.
    const fence = '`'.repeat(Math.max(3, ...Array.from(selected.matchAll(/`+/g), match => match[0].length + 1)));
    return replaceMarkdown(value, selection, `${fence}\n${selected || '// 코드를 입력해 주세요'}\n${fence}`, true);
  }
  const start = selection.start === 0 ? 0 : value.lastIndexOf('\n', selection.start - 1) + 1;
  const lastSelected = selection.end > selection.start && value[selection.end - 1] === '\n' ? selection.end - 1 : selection.end;
  const nextBreak = value.indexOf('\n', lastSelected);
  const end = nextBreak === -1 ? value.length : nextBreak;
  const prefix = { heading: '## ', quote: '> ', list: '- ', task: '- [ ] ' }[action];
  const lines = value.slice(start, end) || (action === 'heading' ? '소제목' : '내용');
  const result = replaceMarkdown(value, { start, end }, lines.split('\n').map(line => `${prefix}${line}`).join('\n'));
  return { ...result, start, end: result.end };
}

export function markdownImage(alt: string, url: string) {
  const description = alt.trim().replace(/[\r\n]+/g, ' ').replace(/[\\`*_[\]<>]/g, '\\$&');
  const destination = url.trim().replace(/[\s<>\\]/g, character => encodeURIComponent(character));
  return `![${description}](<${destination}>)`;
}
