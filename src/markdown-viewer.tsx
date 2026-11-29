import { useState } from 'react';
import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import './markdown.css';

function MarkdownImage({ src, alt = '', title }: { src?: string; alt?: string; title?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span className="markdown-image-error">이미지를 불러오지 못했어요.{alt && ` (${alt})`}</span>;
  return <img src={src} alt={alt} title={title} loading="lazy" decoding="async" onError={() => setFailed(true)}/>;
}

const components: Components = {
  // The article title owns h1; body headings begin at h2.
  h1: ({ children }) => <h2>{children}</h2>,
  a: ({ href, children, ...props }) => href ? <a href={href} title={props.title} target={/^https?:\/\//i.test(href) ? '_blank' : undefined} rel="noreferrer noopener">{children}</a> : <span>{children}</span>,
  img: ({ src, alt, title }) => <MarkdownImage key={src} src={src} alt={alt} title={title}/>,
  table: ({ children }) => <div className="markdown-table" role="region" aria-label="본문 표" tabIndex={0}><table>{children}</table></div>,
};

export function MarkdownViewer({ value }: { value: string }) {
  return <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} skipHtml components={components} urlTransform={(url, key) => {
    const safe = defaultUrlTransform(url);
    // Images must be network resources or files in this site's image directory.
    if (key === 'src' && !/^https?:\/\//i.test(safe) && !/^\/images\//.test(safe)) return '';
    return safe;
  }}>{value}</ReactMarkdown></div>;
}
