"use client";

import { BubbleMenu, Editor } from "@tiptap/react";
import { useState } from "react";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Link2,
  Baseline,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TEXT_COLORS } from "@/lib/colorPalette";

const COLORS = TEXT_COLORS;

function ToolbarButton({
  active,
  onClick,
  children,
  label,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={cn(
        "h-7 w-7 flex items-center justify-center rounded-md transition-colors",
        active
          ? "bg-black/10 dark:bg-white/15 text-accent-500"
          : "hover:bg-black/5 dark:hover:bg-white/10 text-black/70 dark:text-white/70"
      )}
    >
      {children}
    </button>
  );
}

export function EditorToolbar({ editor }: { editor: Editor | null }) {
  const [colorOpen, setColorOpen] = useState(false);
  const [customColor, setCustomColor] = useState("#e35b5b");

  if (!editor) return null;

  const currentColor = editor.getAttributes("textStyle").color as
    | string
    | undefined;

  return (
    <BubbleMenu
      editor={editor}
      tippyOptions={{ duration: 120, onHidden: () => setColorOpen(false) }}
      shouldShow={({ state }) => !state.selection.empty}
    >
      <div className="flex items-center gap-0.5 rounded-xl bg-white dark:bg-canvas-darkside shadow-menu dark:shadow-menu-dark p-1 relative">
        <ToolbarButton
          label="Negrito"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={14} />
        </ToolbarButton>
        <ToolbarButton
          label="Itálico"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={14} />
        </ToolbarButton>
        <ToolbarButton
          label="Tachado"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough size={14} />
        </ToolbarButton>
        <ToolbarButton
          label="Código"
          active={editor.isActive("code")}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code size={14} />
        </ToolbarButton>
        <ToolbarButton
          label="Link"
          active={editor.isActive("link")}
          onClick={() => {
            const prev = editor.getAttributes("link").href as string | undefined;
            const url = window.prompt("URL do link", prev || "https://");
            if (url === null) return;
            if (url === "") {
              editor.chain().focus().unsetLink().run();
              return;
            }
            editor.chain().focus().setLink({ href: url }).run();
          }}
        >
          <Link2 size={14} />
        </ToolbarButton>

        <div className="w-px h-4 bg-black/10 dark:bg-white/15 mx-0.5" />

        <div className="relative">
          <ToolbarButton
            label="Cor da fonte"
            active={colorOpen || !!currentColor}
            onClick={() => setColorOpen((v) => !v)}
          >
            <Baseline size={14} style={currentColor ? { color: currentColor } : undefined} />
          </ToolbarButton>

          {colorOpen && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 z-30 w-52 rounded-xl bg-white dark:bg-canvas-darkside shadow-menu dark:shadow-menu-dark p-2 animate-pop-in">
              <div className="grid grid-cols-5 gap-1.5 mb-2">
                {COLORS.map((c) => (
                  <button
                    key={c.label}
                    onClick={() => {
                      if (c.value) {
                        editor.chain().focus().setColor(c.value).run();
                      } else {
                        editor.chain().focus().unsetColor().run();
                      }
                      setColorOpen(false);
                    }}
                    title={c.label}
                    className="h-7 w-7 rounded-full flex items-center justify-center border border-black/10 dark:border-white/15"
                    style={{ backgroundColor: c.value ?? "transparent" }}
                  >
                    {!c.value && (
                      <span className="text-[9px] text-black/50 dark:text-white/50">A</span>
                    )}
                    {currentColor === c.value && (
                      <Check size={11} className="text-white drop-shadow" />
                    )}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 pt-1.5 border-t border-black/5 dark:border-white/10">
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="h-7 w-7 rounded cursor-pointer bg-transparent"
                />
                <button
                  onClick={() => {
                    editor.chain().focus().setColor(customColor).run();
                    setColorOpen(false);
                  }}
                  className="flex-1 h-7 rounded-lg text-xs bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15"
                >
                  Aplicar cor
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </BubbleMenu>
  );
}
