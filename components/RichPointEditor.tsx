'use client';

import React, { useRef, useEffect, useState } from 'react';
import { sanitizePointHtml } from '@/lib/pointFormatting';
import { Bold, Italic, Underline, Strikethrough, Highlighter, RemoveFormatting } from 'lucide-react';

interface RichPointEditorProps {
  value: string;
  placeholder?: string;
  onChange: (html: string) => void;
}

type FormatTag = 'b' | 'i' | 'u' | 's' | 'mark';

export const RichPointEditor: React.FC<RichPointEditorProps> = ({
  value,
  placeholder = 'Enter point...',
  onChange,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastEmittedRef = useRef<string>(value);
  const [hasSelection, setHasSelection] = useState(false);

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

  const saveSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (el.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
      setHasSelection(!range.collapsed);
    }
  };

  useEffect(() => {
    const handleSelectionChange = () => {
      saveSelection();
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, []);

  const syncContent = () => {
    const el = editorRef.current;
    if (!el) return;
    const sanitized = sanitizePointHtml(el.innerHTML);
    lastEmittedRef.current = sanitized;
    onChange(sanitized);
  };

  const restoreSelection = (): Range | null => {
    const el = editorRef.current;
    if (!el) return null;
    const sel = window.getSelection();
    if (!sel) return null;

    if (savedRangeRef.current && el.contains(savedRangeRef.current.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
      return savedRangeRef.current;
    }

    if (sel.rangeCount > 0) {
      const r = sel.getRangeAt(0);
      if (el.contains(r.commonAncestorContainer)) {
        return r;
      }
    }
    return null;
  };

  const findAncestorTag = (node: Node | null, tagName: string): HTMLElement | null => {
    const el = editorRef.current;
    let cur: Node | null = node;
    while (cur && cur !== el) {
      if (cur.nodeType === Node.ELEMENT_NODE && (cur as HTMLElement).tagName.toLowerCase() === tagName) {
        return cur as HTMLElement;
      }
      cur = cur.parentNode;
    }
    return null;
  };

  const unwrapElement = (target: HTMLElement) => {
    const parent = target.parentNode;
    if (!parent) return;
    while (target.firstChild) {
      parent.insertBefore(target.firstChild, target);
    }
    parent.removeChild(target);
  };

  const toggleInlineTag = (tag: FormatTag) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();

    const range = restoreSelection();
    if (!range) return;

    // If no text is selected, fall back to execCommand for typing ahead
    if (range.collapsed) {
      const cmdMap: Record<FormatTag, [string, string?]> = {
        b: ['bold'],
        i: ['italic'],
        u: ['underline'],
        s: ['strikeThrough'],
        mark: ['hiliteColor', '#fef08a'],
      };
      const [cmd, arg] = cmdMap[tag];
      document.execCommand(cmd, false, arg);
      saveSelection();
      syncContent();
      return;
    }

    // Check if the selection is already inside this tag -> unwrap ONLY if the ancestor is within the editor
    const startAncestor = findAncestorTag(range.startContainer, tag);
    const endAncestor = findAncestorTag(range.endContainer, tag);
    if (startAncestor && startAncestor === endAncestor) {
      // If user selected the whole tag's text, unwrap it; otherwise split by extracting & re-wrapping
      const fullText = startAncestor.textContent || '';
      const selectedText = range.toString();
      if (selectedText.length >= fullText.length) {
        unwrapElement(startAncestor);
        syncContent();
        return;
      }
    }

    // Wrap ONLY the selected range in <tag>...</tag>
    const wrapper = document.createElement(tag);
    const fragment = range.extractContents();
    wrapper.appendChild(fragment);
    Array.from(wrapper.querySelectorAll(tag)).forEach((child) => {
      unwrapElement(child as HTMLElement);
    });
    range.insertNode(wrapper);

    // Reselect the newly formatted text so the user can apply another style (e.g. Bold + Highlight)
    const sel = window.getSelection();
    if (sel) {
      const newRange = document.createRange();
      newRange.selectNodeContents(wrapper);
      sel.removeAllRanges();
      sel.addRange(newRange);
      savedRangeRef.current = newRange.cloneRange();
      setHasSelection(true);
    }

    syncContent();
  };

  const clearFormattingOnSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const range = restoreSelection();
    if (!range) return;

    if (range.collapsed) {
      document.execCommand('removeFormat', false);
      document.execCommand('hiliteColor', false, 'transparent');
      syncContent();
      return;
    }

    // Replace selected range with plain text node
    const plainText = range.toString();
    range.deleteContents();
    const textNode = document.createTextNode(plainText);
    range.insertNode(textNode);

    const sel = window.getSelection();
    if (sel) {
      const newRange = document.createRange();
      newRange.selectNodeContents(textNode);
      sel.removeAllRanges();
      sel.addRange(newRange);
      savedRangeRef.current = newRange.cloneRange();
      setHasSelection(true);
    }
    syncContent();
  };

  const handleToolbarAction = (e: React.MouseEvent | React.TouchEvent, action: () => void) => {
    e.preventDefault();
    e.stopPropagation();
    action();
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
          justifyContent: 'space-between',
          gap: '4px',
          padding: '4px 6px',
          background: '#f8fafc',
          borderBottom: '1px solid var(--border-hairline)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
          <button
            type="button"
            onMouseDown={(e) => handleToolbarAction(e, () => toggleInlineTag('b'))}
            onTouchStart={(e) => handleToolbarAction(e, () => toggleInlineTag('b'))}
            title="Bold selected text"
            style={toolbarBtnStyle}
          >
            <Bold size={13} />
          </button>

          <button
            type="button"
            onMouseDown={(e) => handleToolbarAction(e, () => toggleInlineTag('i'))}
            onTouchStart={(e) => handleToolbarAction(e, () => toggleInlineTag('i'))}
            title="Italic selected text"
            style={toolbarBtnStyle}
          >
            <Italic size={13} />
          </button>

          <button
            type="button"
            onMouseDown={(e) => handleToolbarAction(e, () => toggleInlineTag('u'))}
            onTouchStart={(e) => handleToolbarAction(e, () => toggleInlineTag('u'))}
            title="Underline selected text"
            style={toolbarBtnStyle}
          >
            <Underline size={13} />
          </button>

          <button
            type="button"
            onMouseDown={(e) => handleToolbarAction(e, () => toggleInlineTag('s'))}
            onTouchStart={(e) => handleToolbarAction(e, () => toggleInlineTag('s'))}
            title="Strikethrough / Cancel selected text"
            style={toolbarBtnStyle}
          >
            <Strikethrough size={13} />
          </button>

          <button
            type="button"
            onMouseDown={(e) => handleToolbarAction(e, () => toggleInlineTag('mark'))}
            onTouchStart={(e) => handleToolbarAction(e, () => toggleInlineTag('mark'))}
            title="Highlight selected text"
            style={{ ...toolbarBtnStyle, background: '#fef9c3' }}
          >
            <Highlighter size={13} color="#a16207" />
          </button>

          <button
            type="button"
            onMouseDown={(e) => handleToolbarAction(e, clearFormattingOnSelection)}
            onTouchStart={(e) => handleToolbarAction(e, clearFormattingOnSelection)}
            title="Clear formatting on selected text"
            style={toolbarBtnStyle}
          >
            <RemoveFormatting size={13} />
          </button>
        </div>

        <span style={{ fontSize: '10px', color: hasSelection ? '#2563eb' : 'var(--text-muted)', fontWeight: 600 }}>
          {hasSelection ? 'Selection active' : 'Select text to style'}
        </span>
      </div>

      {/* Editable Content Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={() => {
          saveSelection();
          syncContent();
        }}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        onTouchEnd={saveSelection}
        onBlur={syncContent}
        data-placeholder={placeholder}
        className="rich-point-input"
        style={{
          minHeight: '36px',
          padding: '7px 10px',
          fontSize: '13px',
          lineHeight: '1.45',
          color: 'var(--text-primary)',
          outline: 'none',
          whiteSpace: 'pre-wrap',
          userSelect: 'text',
          WebkitUserSelect: 'text',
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
