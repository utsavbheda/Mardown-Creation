import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, Download, Check, FileCode, GripVertical } from 'lucide-react';
import { ConversionStats } from './ConversionStats';

interface MarkdownPreviewProps {
  filename: string;
  markdown: string;
  stats: {
    originalSize: number;
    convertedSize: number;
    conversionTime: number;
  };
}

export const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({ filename, markdown, stats }) => {
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<'preview' | 'raw'>('preview');

  const copyToClipboard = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename.replace(/\.[^/.]+$/, "")}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-4 bg-gray-50/50 dark:bg-gray-800/50">
        <div className="flex items-center gap-3 overflow-hidden">
          <GripVertical className="text-gray-400 shrink-0 cursor-grab" size={18} />
          <FileCode className="text-primary-500 shrink-0" size={18} />
          <span className="font-medium truncate">{filename}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1 mr-2">
            <button
              onClick={(e) => { e.stopPropagation(); setView('preview'); }}
              className={`px-3 py-1 text-xs rounded-md transition-all ${view === 'preview' ? 'bg-white dark:bg-gray-600 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
            >
              Preview
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setView('raw'); }}
              className={`px-3 py-1 text-xs rounded-md transition-all ${view === 'raw' ? 'bg-white dark:bg-gray-600 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
            >
              Raw
            </button>
          </div>

          <button
            onClick={copyToClipboard}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400"
            title="Copy to clipboard"
          >
            {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
          </button>
          <button
            onClick={downloadFile}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400"
            title="Download .md"
          >
            <Download size={18} />
          </button>
        </div>
      </div>

      <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
        <ConversionStats {...stats} />
      </div>

      <div className="h-[400px] overflow-auto">
        {view === 'raw' ? (
          <div className="bg-gray-50 dark:bg-gray-950 p-4 font-mono text-sm min-h-full" onClick={(e) => e.stopPropagation()}>
            <pre className="whitespace-pre-wrap">{markdown}</pre>
          </div>
        ) : (
          <div className="p-6 prose prose-sm dark:prose-invert max-w-none min-h-full" onClick={(e) => e.stopPropagation()}>
             <ReactMarkdown>{markdown}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};
