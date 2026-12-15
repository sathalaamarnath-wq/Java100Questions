import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  label?: string;
}

const JAVA_KEYWORDS = new Set([
  'public',
  'private',
  'protected',
  'class',
  'interface',
  'record',
  'enum',
  'sealed',
  'permits',
  'extends',
  'implements',
  'static',
  'final',
  'volatile',
  'synchronized',
  'void',
  'return',
  'new',
  'if',
  'else',
  'for',
  'while',
  'try',
  'catch',
  'finally',
  'throw',
  'throws',
  'break',
  'continue',
  'int',
  'long',
  'double',
  'boolean',
  'char',
  'var',
  'null',
  'true',
  'false',
  'this',
  'super',
]);

function highlightLine(line: string): React.ReactNode[] {
  // Split comments first
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokens = codePart.split(/(".*?"|'.*?'|@\w+|\b[A-Za-z_]\w*\b|\b\d+\b)/g);
  const nodes: React.ReactNode[] = tokens.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith('"') || tok.startsWith("'")) {
      return (
        <span key={i} className="text-emerald-700 dark:text-emerald-400">
          {tok}
        </span>
      );
    }
    if (tok.startsWith('@')) {
      return (
        <span key={i} className="text-amber-700 dark:text-amber-400">
          {tok}
        </span>
      );
    }
    if (JAVA_KEYWORDS.has(tok)) {
      return (
        <span key={i} className="text-blue-700 dark:text-blue-400 font-medium">
          {tok}
        </span>
      );
    }
    if (/^\d+$/.test(tok)) {
      return (
        <span key={i} className="text-sky-700 dark:text-sky-300">
          {tok}
        </span>
      );
    }
    if (/^[A-Z][A-Za-z0-9_]*$/.test(tok)) {
      return (
        <span key={i} className="text-slate-900 dark:text-slate-100 font-medium">
          {tok}
        </span>
      );
    }
    return <span key={i}>{tok}</span>;
  });

  if (commentPart) {
    nodes.push(
      <span key="comment" className="text-slate-500 dark:text-slate-500 italic">
        {commentPart}
      </span>
    );
  }
  return nodes;
}

export function CodeBlock({ code, label = 'Java 21' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const lines = code.split('\n');

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70">
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400">{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="text-[13px] leading-6 font-mono text-slate-800 dark:text-slate-200">
          {lines.map((line, idx) => (
            <div key={idx} className="flex gap-4">
              <span className="select-none w-6 text-right text-slate-400 dark:text-slate-600 tabular-nums shrink-0">
                {idx + 1}
              </span>
              <code className="whitespace-pre">{highlightLine(line)}</code>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
