'use client';

import { useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  readonly?: boolean;
}

export default function MarkdownEditor({
  value,
  onChange,
  placeholder = '开始写作...',
  minHeight = '200px',
  readonly = false,
}: MarkdownEditorProps) {
  const [isPreview, setIsPreview] = useState(false);

  if (readonly) {
    return (
      <div className="prose prose-sm max-w-none bg-gray-50 rounded-lg p-4">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
      </div>
    );
  }

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <div className="flex border-b border-gray-300 bg-gray-50">
        <button
          onClick={() => setIsPreview(false)}
          className={`px-4 py-2 text-sm font-medium ${
            !isPreview
              ? 'bg-white text-primary-600 border-b-2 border-primary-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          编辑
        </button>
        <button
          onClick={() => setIsPreview(true)}
          className={`px-4 py-2 text-sm font-medium ${
            isPreview
              ? 'bg-white text-primary-600 border-b-2 border-primary-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          预览
        </button>
      </div>

      {isPreview ? (
        <div className="prose prose-sm max-w-none p-4 bg-white">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
        </div>
      ) : (
        <TextareaAutosize
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          minRows={8}
          className="w-full px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      )}
    </div>
  );
}
