import React from 'react';

interface SafeMarkdownProps {
  text: string;
  variant?: 'matrix' | 'whatsapp';
  className?: string;
}

type Block =
  | { type: 'code'; language: string; content: string }
  | { type: 'hr' }
  | { type: 'text'; lines: string[] };

/**
 * Safely renders lightweight Markdown (bold, italic, inline code, fenced code blocks,
 * and horizontal rules `---`) using pure React elements without dangerouslySetInnerHTML.
 */
export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({
  text,
  variant = 'whatsapp',
  className = '',
}) => {
  const normalized = (text || '').replace(/\r\n/g, '\n');
  const blocks = parseBlocks(normalized);

  const isMatrix = variant === 'matrix';

  return (
    <div
      className={`min-w-0 max-w-full space-y-2 leading-relaxed ${className}`}
      style={{ overflowWrap: 'break-word', wordBreak: 'normal' }}
    >
      {blocks.map((block, idx) => {
        if (block.type === 'code') {
          return (
            <div
              key={idx}
              className={`my-2 rounded-lg overflow-hidden border max-w-full min-w-0 ${
                isMatrix
                  ? 'border-[#00ff66]/35 bg-[#020a05]'
                  : 'border-[#374248] bg-[#0b141a]'
              }`}
            >
              <div
                className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider border-b ${
                  isMatrix
                    ? 'bg-[#03160a] border-[#00ff66]/20 text-[#6ee7b7]'
                    : 'bg-[#111b21] border-[#222e35] text-[#00a884]'
                }`}
              >
                {block.language || 'code'}
              </div>
              <pre
                className={`p-2.5 text-xs font-mono overflow-x-auto max-w-full whitespace-pre ${
                  isMatrix ? 'text-[#34d399]' : 'text-[#aebac1]'
                }`}
              >
                <code>{block.content}</code>
              </pre>
            </div>
          );
        }

        if (block.type === 'hr') {
          return (
            <hr
              key={idx}
              className={`my-2.5 border-0 border-t ${
                isMatrix ? 'border-[#00ff66]/30' : 'border-[#374248]'
              }`}
            />
          );
        }

        return (
          <div key={idx} className="whitespace-pre-wrap min-w-0 max-w-full">
            {block.lines.map((line, lineIdx) => (
              <React.Fragment key={lineIdx}>
                {renderInline(line, isMatrix)}
                {lineIdx < block.lines.length - 1 ? '\n' : null}
              </React.Fragment>
            ))}
          </div>
        );
      })}
    </div>
  );
};

function parseBlocks(input: string): Block[] {
  const lines = input.split('\n');
  const blocks: Block[] = [];
  let currentTextLines: string[] = [];
  let inCodeFence = false;
  let codeLang = '';
  let codeLines: string[] = [];

  const flushText = () => {
    if (currentTextLines.length > 0) {
      blocks.push({ type: 'text', lines: currentTextLines });
      currentTextLines = [];
    }
  };

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*```([a-zA-Z0-9_-]*)\s*$/);
    if (fenceMatch) {
      if (!inCodeFence) {
        flushText();
        inCodeFence = true;
        codeLang = fenceMatch[1] || '';
        codeLines = [];
      } else {
        blocks.push({
          type: 'code',
          language: codeLang,
          content: codeLines.join('\n'),
        });
        inCodeFence = false;
        codeLang = '';
        codeLines = [];
      }
      continue;
    }

    if (inCodeFence) {
      codeLines.push(line);
      continue;
    }

    if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
      flushText();
      blocks.push({ type: 'hr' });
      continue;
    }

    currentTextLines.push(line);
  }

  if (inCodeFence) {
    blocks.push({
      type: 'code',
      language: codeLang,
      content: codeLines.join('\n'),
    });
  }

  flushText();
  return blocks;
}

function renderInline(text: string, isMatrix: boolean): React.ReactNode[] {
  // Split first by inline code `...` so markdown inside code spans stays literal
  const codeSegments = text.split(/(`[^`\n]+`)/g);
  const nodes: React.ReactNode[] = [];

  codeSegments.forEach((segment, segIdx) => {
    if (!segment) return;

    if (segment.startsWith('`') && segment.endsWith('`') && segment.length >= 2) {
      nodes.push(
        <code
          key={`c-${segIdx}`}
          className={`px-1.5 py-0.5 rounded font-mono text-[0.9em] ${
            isMatrix
              ? 'bg-[#021307] text-[#39ff14] border border-[#00ff66]/30'
              : 'bg-[#0b141a]/80 text-[#53bdeb] border border-[#374248]'
          }`}
          style={{ overflowWrap: 'break-word', wordBreak: 'normal' }}
        >
          {segment.slice(1, -1)}
        </code>
      );
      return;
    }

    // Parse bold (**...**) and italic (*...*) in non-code text
    const tokenRegex = /(\*\*[^*\n]+?\*\*|\*(?!\s)[^*\n]+?(?<!\s)\*)/g;
    const parts = segment.split(tokenRegex);

    parts.forEach((part, partIdx) => {
      if (!part) return;
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        nodes.push(
          <strong key={`b-${segIdx}-${partIdx}`} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      } else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        nodes.push(
          <em key={`i-${segIdx}-${partIdx}`} className="italic">
            {part.slice(1, -1)}
          </em>
        );
      } else {
        nodes.push(<React.Fragment key={`t-${segIdx}-${partIdx}`}>{part}</React.Fragment>);
      }
    });
  });

  return nodes;
}
