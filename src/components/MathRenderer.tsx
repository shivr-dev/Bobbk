import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathRendererProps {
  content: string;
  className?: string;
  displayMode?: boolean;
}

/**
 * Robust Math and Text Renderer with KaTeX support.
 * Automatically recognizes:
 * 1. Block math: $$ ... $$ or \\[ ... \\]
 * 2. Inline math: $ ... $ or \\( ... \\)
 * 3. LaTeX commands like \\frac, \\sqrt, \\cdot, \\pm, \\ge, \\le, \\pi, \\theta, x^2, etc.
 */
export const MathRenderer: React.FC<MathRendererProps> = ({
  content,
  className = '',
  displayMode = false,
}) => {
  if (!content) return null;

  // Function to safely render KaTeX string to HTML
  const renderKatexSafe = (mathStr: string, isBlock: boolean): string => {
    try {
      return katex.renderToString(mathStr.trim(), {
        displayMode: isBlock,
        throwOnError: false,
        output: 'htmlAndMathml',
      });
    } catch (err) {
      console.warn('[MathRenderer] KaTeX render fallback:', err);
      return `<span class="font-mono text-slate-800">${mathStr}</span>`;
    }
  };

  // If displayMode is explicitly true and content is a pure formula
  if (displayMode) {
    const cleanFormula = content.replace(/^\$\$|\$\$$|^\\\[|\\\]$/g, '').trim();
    return (
      <div
        className={`my-2 overflow-x-auto py-1 text-center ${className}`}
        dangerouslySetInnerHTML={{
          __html: renderKatexSafe(cleanFormula, true),
        }}
      />
    );
  }

  // Parse mixed text with inline $...$ or $$...$$ formulas
  const parseAndRender = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    
    // Regex matching $$...$$ (block), $...$ (inline), or \(...\) or \[...\]
    const regex = /(\$\$[\s\S]+?\$\$|\$[^\$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([^\n]+?\\\))/g;
    let lastIdx = 0;
    let match: RegExpExecArray | null;

    let segmentKey = 0;

    while ((match = regex.exec(text)) !== null) {
      const matchStart = match.index;
      const matchEnd = regex.lastIndex;

      // Text before math
      if (matchStart > lastIdx) {
        const plainText = text.substring(lastIdx, matchStart);
        parts.push(
          <span key={`txt-${segmentKey++}`}>
            {plainText}
          </span>
        );
      }

      const rawFormula = match[0];
      const isBlock = rawFormula.startsWith('$$') || rawFormula.startsWith('\\[');
      let formulaContent = rawFormula;

      if (rawFormula.startsWith('$$') && rawFormula.endsWith('$$')) {
        formulaContent = rawFormula.slice(2, -2);
      } else if (rawFormula.startsWith('$') && rawFormula.endsWith('$')) {
        formulaContent = rawFormula.slice(1, -1);
      } else if (rawFormula.startsWith('\\[') && rawFormula.endsWith('\\]')) {
        formulaContent = rawFormula.slice(2, -2);
      } else if (rawFormula.startsWith('\\(') && rawFormula.endsWith('\\)')) {
        formulaContent = rawFormula.slice(2, -2);
      }

      parts.push(
        <span
          key={`math-${segmentKey++}`}
          className={isBlock ? 'block my-1.5 overflow-x-auto text-center' : 'inline-block px-0.5'}
          dangerouslySetInnerHTML={{
            __html: renderKatexSafe(formulaContent, isBlock),
          }}
        />
      );

      lastIdx = matchEnd;
    }

    // Remaining text after last match
    if (lastIdx < text.length) {
      const remaining = text.substring(lastIdx);
      // Check if remaining text contains raw LaTeX keywords without dollar signs, e.g. \frac or \sqrt
      if (/\\(frac|sqrt|cdot|times|pm|le|ge|neq|approx|pi|theta|alpha|beta|infty|int|sum)\b/i.test(remaining)) {
        parts.push(
          <span
            key={`math-raw-${segmentKey++}`}
            className="inline-block px-0.5"
            dangerouslySetInnerHTML={{
              __html: renderKatexSafe(remaining, false),
            }}
          />
        );
      } else {
        parts.push(<span key={`txt-end-${segmentKey++}`}>{remaining}</span>);
      }
    }

    return parts.length > 0 ? parts : [<span key="empty">{text}</span>];
  };

  return <span className={className}>{parseAndRender(content)}</span>;
};
