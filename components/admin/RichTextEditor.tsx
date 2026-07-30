"use client";

import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";

export default function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Link.configure({ openOnClick: false }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: "prose-article min-h-[280px] px-4 py-3 outline-none",
      },
    },
  });

  // useEditor's `content` option only sets the initial value. Without this,
  // programmatic updates to `value` (e.g. the "Translate to Hindi" button
  // filling this field after the editor already mounted empty) would never
  // actually show up in the editor.
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, false);
    }
  }, [value, editor]);

  if (!editor) return null;

  function toolbarBtn(label: string, active: boolean, onClick: () => void, key: string) {
    return (
      <button
        key={key}
        type="button"
        onClick={onClick}
        className={`px-2.5 py-1.5 text-sm rounded font-medium ${
          active ? "bg-accent text-white" : "hover:bg-paper text-ink-muted"
        }`}
      >
        {label}
      </button>
    );
  }

  return (
    <div className="border border-border rounded-md overflow-hidden">
      <div className="flex flex-wrap gap-1 border-b border-border bg-paper/60 p-1.5">
        {toolbarBtn("B", editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), "bold")}
        {toolbarBtn("I", editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), "italic")}
        {toolbarBtn("H2", editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), "h2")}
        {toolbarBtn("H3", editor.isActive("heading", { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), "h3")}
        {toolbarBtn("Quote", editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), "quote")}
        {toolbarBtn("List", editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), "list")}
        {toolbarBtn("1.List", editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), "olist")}
        {toolbarBtn(
          "Link",
          editor.isActive("link"),
          () => {
            const url = window.prompt("Link URL");
            if (url) editor.chain().focus().setLink({ href: url }).run();
            else editor.chain().focus().unsetLink().run();
          },
          "link"
        )}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
