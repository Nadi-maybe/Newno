"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import TextStyle from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import { useEffect, useRef, useState } from "react";
import { useNewnoStore } from "@/lib/useStore";
import { SlashCommand } from "@/lib/tiptap/slashCommand";
import { DragHandle } from "@/lib/tiptap/dragHandle";
import { CustomImage } from "@/lib/tiptap/customImage";
import { MathBlock, MathInline } from "@/lib/tiptap/mathExtension";
import { insertImageFile } from "@/lib/tiptap/imageHelpers";
import { Page } from "@/lib/types";
import { EmojiPicker } from "@/components/EmojiPicker";
import { EditorToolbar } from "@/components/EditorToolbar";

export function Editor({ page }: { page: Page }) {
  const updateContent = useNewnoStore((s) => s.updateContent);
  const renamePage = useNewnoStore((s) => s.renamePage);
  const setIcon = useNewnoStore((s) => s.setIcon);
  const [title, setTitle] = useState(page.title);
  const [showEmoji, setShowEmoji] = useState(false);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === "heading") return "Título sem título";
          return 'Digite "/" para inserir um bloco...';
        },
      }),
      Link.configure({ openOnClick: false }),
      TextStyle,
      Color,
      CustomImage,
      MathBlock,
      MathInline,
      SlashCommand,
      DragHandle,
    ],
    content: page.content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "newno-prose prose prose-neutral dark:prose-invert max-w-none focus:outline-none min-h-[60vh]",
      },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) =>
          f.type.startsWith("image/")
        );
        if (files.length === 0) return false;
        event.preventDefault();
        files.forEach((file) => {
          if (editor) insertImageFile(editor, file, view.state.selection.from);
        });
        return true;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []).filter((f) =>
          f.type.startsWith("image/")
        );
        if (files.length === 0) return false;
        event.preventDefault();
        const coords = { left: event.clientX, top: event.clientY };
        const pos = view.posAtCoords(coords)?.pos;
        files.forEach((file) => {
          if (editor) insertImageFile(editor, file, pos);
        });
        return true;
      },
    },
    onUpdate: ({ editor }) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        updateContent(page.id, editor.getJSON());
      }, 400);
    },
  });

  // reload editor content whenever the active page changes
  useEffect(() => {
    if (!editor) return;
    if (editor.getJSON && JSON.stringify(editor.getJSON()) !== JSON.stringify(page.content)) {
      editor.commands.setContent(page.content);
    }
    setTitle(page.title);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.id]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  const autoGrow = () => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  useEffect(autoGrow, [title]);

  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-10 md:py-16 animate-fade-in">
      <div className="relative inline-block mb-3">
        <button
          onClick={() => setShowEmoji((v) => !v)}
          className="text-5xl leading-none hover:opacity-70 transition-opacity"
          aria-label="Alterar ícone da página"
        >
          {page.icon}
        </button>
        {showEmoji && (
          <EmojiPicker
            onSelect={(emoji) => {
              setIcon(page.id, emoji);
              setShowEmoji(false);
            }}
            onClose={() => setShowEmoji(false)}
          />
        )}
      </div>

      <textarea
        ref={titleRef}
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          renamePage(page.id, e.target.value || "Sem título");
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            editor?.commands.focus("start");
          }
        }}
        rows={1}
        placeholder="Sem título"
        className="w-full resize-none overflow-hidden bg-transparent text-4xl md:text-5xl font-bold outline-none placeholder:text-black/20 dark:placeholder:text-white/20 mb-6"
      />

      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
