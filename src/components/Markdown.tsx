import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

function ExternalLink({ node: _node, ...props }: { node?: unknown } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} target="_blank" rel="noreferrer noopener" />;
}

export function Markdown({ children, className = '' }: { children: string; className?: string }) {
  return (
    <div className={`markdown ${className}`.trim()}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{ a: ExternalLink }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

/**
 * Renders a single inline paragraph of Markdown (emphasis, inline code, math,
 * links) inside headings, labels, list items, and buttons without adding block
 * margins or a wrapping <p>.
 */
export function InlineMarkdown({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span className={`inline-markdown ${className}`.trim()}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          a: ExternalLink,
          p: ({ children: content }) => <span>{content}</span>,
        }}
      >
        {children}
      </ReactMarkdown>
    </span>
  );
}
