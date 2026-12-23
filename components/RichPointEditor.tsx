'use client';

import React, { useRef, useEffect } from 'react';
import { sanitizePointHtml } from '@/lib/pointFormatting';
import { Bold, Italic, Underline, Strikethrough, Highlighter, RemoveFormatting } from 'lucide-react';

interface RichPointEditorProps {
  value: string;
  placeholder?: string;
  onChange: (html: string) => void;
}

export const RichPointEditor: React.FC<RichPointEditorProps> = ({
  value,
  placeholder = 'Enter point...',
  onChange,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string>(value);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastEmittedRef.current) {
      const sanitized = sanitizePointHtml(value);
      if (el.innerHTML !== sanitized) {
        el.innerHTML = sanitized;
      }
      lastEmittedRef.current = value;
    }
  }, [value]);

  useEffect(() => {
    const el = editorRef.current;
    if (el && !el.innerHTML && value) {
      el.innerHTML = sanitizePointHtml(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncContent = () => {
    const el = editorRef.current;
    if (!el) return;
    const sanitized = sanitizePointHtml(el.innerHTML);
    lastEmittedRef.current = sanitized;
    onChange(sanitized);
  };

  const applyCommand = (command: string, arg?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, arg);
    syncContent();
  };

  const toggleHighlight = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const currentBg = document.queryCommandValue('hiliteColor') || document.queryCommandValue('backColor');
    const isHighlighted =
      typeof currentBg === 'string' &&
      currentBg !== '' &&
      currentBg !== 'transparent' &&
      currentBg !== 'rgba(0, 0, 0, 0)' &&
      currentBg !== 'rgb(255, 255, 255)';

    document.execCommand('hiliteColor', false, isHighlighted ? 'transparent' : '#fef08a');
    syncContent();
  };

  const clearFormatting = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand('removeFormat', false);
    document.execCommand('hiliteColor', false, 'transparent');
    syncContent();
  };

  return (
    <div
      style={{
        flex: 1,
        background: '#ffffff',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-xs)',
        overflow: 'hidden',
      }}
    >
      {/* Mini Formatting Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2px',
          padding: '4px 6px',
          background: '#f8fafc',
          borderBottom: '1px solid var(--border-hairline)',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            applyCommand('bold');
          }}
          title="Bold"
          style={toolbarBtnStyle}
        >
          <Bold size={13} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            applyCommand('italic');
          }}
          title="Italic"
          style={toolbarBtnStyle}
        >
          <Italic size={13} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            applyCommand('underline');
          }}
          title="Underline"
          style={toolbarBtnStyle}
        >
          <Underline size={13} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            applyCommand('strikeThrough');
          }}
          title="Strikethrough / Cancel"
          style={toolbarBtnStyle}
        >
          <Strikethrough size={13} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            toggleHighlight();
          }}
          title="Highlight"
          style={{ ...toolbarBtnStyle, background: '#fef9c3' }}
        >
          <Highlighter size={13} color="#a16207" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            clearFormatting();
          }}
          title="Clear Formatting"
          style={toolbarBtnStyle}
        >
          <RemoveFormatting size={13} />
        </button>
      </div>

      {/* Editable Content Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={syncContent}
        onBlur={syncContent}
        data-placeholder={placeholder}
        className="rich-point-input"
        style={{
          minHeight: '34px',
          padding: '7px 10px',
          fontSize: '13px',
          lineHeight: '1.45',
          color: 'var(--text-primary)',
          outline: 'none',
          whiteSpace: 'pre-wrap',
        }}
      />
    </div>
  );
};

const toolbarBtnStyle: React.CSSProperties = {
  width: '26px',
  height: '24px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '4px',
  border: '1px solid var(--border-hairline)',
  background: '#ffffff',
  color: '#0f172a',
  cursor: 'pointer',
};
