'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
}

export default function CodeBlock({ code, language = 'java', filename }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  return (
    <div className="w-full rounded-xl overflow-hidden bg-black/40 border border-white/5 font-mono text-sm shadow-lg mb-6">
      {/* File Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-white/3 border-b border-white/5 text-xs text-gray-400">
        <span className="font-semibold">{filename || `${language.toUpperCase()} SNIPPET`}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer py-1 px-2 rounded hover:bg-white/5"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-primary" />
              <span className="text-primary font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      
      {/* Code Area */}
      <pre className="p-4 overflow-x-auto text-gray-300 select-all leading-relaxed whitespace-pre font-mono text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
