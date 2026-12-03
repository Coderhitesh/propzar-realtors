'use client';

import { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import {
  Bold, Italic, Underline as UIcon, Strikethrough, Heading2, Heading3, List, ListOrdered, Quote, Link2, Unlink, ImagePlus, Undo2, Redo2,
  AlignLeft, AlignCenter, Minus, Code2,
} from 'lucide-react';
import { MediaLibrary } from './MediaPicker';
import { mediaUrl, cx } from '@/lib/format';

export default function RichTextEditor({ value = '', onChange, placeholder = 'Start writing…', minHeight = 260 }) {
  const [mediaOpen, setMediaOpen] = useState(false);
  const [source, setSource] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: false }),
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
      Placeholder.configure({ placeholder }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content: value,
    editorProps: { attributes: { class: 'prose-propzar !prose-base focus:outline-none px-4 py-4', style: `min-height:${minHeight}px` } },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
  });

  // Sync when the value is loaded asynchronously
  useEffect(() => {
    if (editor && value !== editor.getHTML() && !editor.isFocused) editor.commands.setContent(value || '', { emitUpdate: false });
  }, [value, editor]);

  if (!editor) return <div className="rounded-sm border border-line bg-white" style={{ minHeight: minHeight + 44 }} />;

  const setLink = () => {
    const prev = editor.getAttributes('link').href;
    // eslint-disable-next-line no-alert
    const url = window.prompt('Link URL (https://… or /page)', prev || 'https://');
    if (url === null) return;
    if (url === '') return editor.chain().focus().unsetLink().run();
    return editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const B = ({ on, onClick, label, children, disabled }) => (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cx('rounded-sm p-1.5 text-ink-600 hover:bg-pearl hover:text-ink-900 disabled:opacity-30', on && 'bg-wine-50 text-wine-800')}
    >
      {children}
    </button>
  );
  const c = () => editor.chain().focus();

  return (
    <div className="rounded-sm border border-line bg-white focus-within:border-wine-600">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-line bg-white/95 px-2 py-1.5 backdrop-blur">
        <B label="Heading 2" on={editor.isActive('heading', { level: 2 })} onClick={() => c().toggleHeading({ level: 2 }).run()}><Heading2 size={16} /></B>
        <B label="Heading 3" on={editor.isActive('heading', { level: 3 })} onClick={() => c().toggleHeading({ level: 3 }).run()}><Heading3 size={16} /></B>
        <span className="mx-1 h-5 w-px bg-line" />
        <B label="Bold" on={editor.isActive('bold')} onClick={() => c().toggleBold().run()}><Bold size={16} /></B>
        <B label="Italic" on={editor.isActive('italic')} onClick={() => c().toggleItalic().run()}><Italic size={16} /></B>
        <B label="Underline" on={editor.isActive('underline')} onClick={() => c().toggleUnderline().run()}><UIcon size={16} /></B>
        <B label="Strike" on={editor.isActive('strike')} onClick={() => c().toggleStrike().run()}><Strikethrough size={16} /></B>
        <span className="mx-1 h-5 w-px bg-line" />
        <B label="Bullet list" on={editor.isActive('bulletList')} onClick={() => c().toggleBulletList().run()}><List size={16} /></B>
        <B label="Numbered list" on={editor.isActive('orderedList')} onClick={() => c().toggleOrderedList().run()}><ListOrdered size={16} /></B>
        <B label="Quote" on={editor.isActive('blockquote')} onClick={() => c().toggleBlockquote().run()}><Quote size={16} /></B>
        <B label="Divider" onClick={() => c().setHorizontalRule().run()}><Minus size={16} /></B>
        <span className="mx-1 h-5 w-px bg-line" />
        <B label="Align left" on={editor.isActive({ textAlign: 'left' })} onClick={() => c().setTextAlign('left').run()}><AlignLeft size={16} /></B>
        <B label="Align center" on={editor.isActive({ textAlign: 'center' })} onClick={() => c().setTextAlign('center').run()}><AlignCenter size={16} /></B>
        <span className="mx-1 h-5 w-px bg-line" />
        <B label="Link" on={editor.isActive('link')} onClick={setLink}><Link2 size={16} /></B>
        <B label="Remove link" disabled={!editor.isActive('link')} onClick={() => c().unsetLink().run()}><Unlink size={16} /></B>
        <B label="Insert image" onClick={() => setMediaOpen(true)}><ImagePlus size={16} /></B>
        <span className="mx-1 h-5 w-px bg-line" />
        <B label="Undo" disabled={!editor.can().undo()} onClick={() => c().undo().run()}><Undo2 size={16} /></B>
        <B label="Redo" disabled={!editor.can().redo()} onClick={() => c().redo().run()}><Redo2 size={16} /></B>
        <B label="HTML source" on={source} onClick={() => setSource((s) => !s)}><Code2 size={16} /></B>
      </div>
      {source ? (
        <textarea
          className="block w-full resize-y border-0 bg-ink-950 p-4 font-mono text-[12.5px] text-white/85 focus:outline-none"
          style={{ minHeight }}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            editor.commands.setContent(e.target.value, { emitUpdate: false });
          }}
        />
      ) : (
        <EditorContent editor={editor} />
      )}
      <MediaLibrary
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        folder="content"
        onSelect={(img) => img && editor.chain().focus().setImage({ src: mediaUrl(img.url), alt: img.alt }).run()}
      />
    </div>
  );
}
