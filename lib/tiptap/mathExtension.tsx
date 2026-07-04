"use client";

import "katex/dist/katex.min.css";
import katex from "katex";
import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { MathSnippetMenu } from "@/components/MathSnippetMenu";
import { MathSnippet } from "@/lib/tiptap/mathSnippets";

function renderLatex(latex: string, displayMode: boolean): string {
  if (!latex.trim()) return "";
  try {
    return katex.renderToString(latex, {
      throwOnError: false,
      displayMode,
      output: "html",
    });
  } catch {
    return `<span class="text-red-400">Fórmula inválida</span>`;
  }
}

function MathNodeView({
  node,
  updateAttributes,
  deleteNode,
  editor,
  as,
  displayMode,
}: any) {
  const [editing, setEditing] = useState(!node.attrs.latex);
  const [value, setValue] = useState(node.attrs.latex || "");
  const [snippetMenuOpen, setSnippetMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const cursorPos = useRef<number>(0);
  const pendingCursor = useRef<number | null>(null);

  const html = useMemo(
    () => renderLatex(node.attrs.latex || "", displayMode),
    [node.attrs.latex, displayMode]
  );

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (pendingCursor.current != null && inputRef.current) {
      inputRef.current.setSelectionRange(pendingCursor.current, pendingCursor.current);
      pendingCursor.current = null;
    }
  }, [value]);

  const commit = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      deleteNode();
      return;
    }
    updateAttributes({ latex: trimmed });
    setEditing(false);
  };

  const insertSnippet = (snippet: MathSnippet) => {
    const insertPos = cursorPos.current;
    const cursorInTemplate = snippet.template.indexOf("|");
    const text = snippet.template.replace("|", "");
    const newValue = value.slice(0, insertPos) + text + value.slice(insertPos);
    pendingCursor.current = insertPos + cursorInTemplate;
    setValue(newValue);
    setSnippetMenuOpen(false);
    inputRef.current?.focus();
  };

  const Wrapper = as === "span" ? "span" : "div";

  if (editing) {
    return (
      <NodeViewWrapper as={as} className={as === "span" ? "inline-block relative" : "block my-2 relative"}>
        <Wrapper
          className={
            as === "span"
              ? "inline-flex items-center gap-1 relative"
              : "flex items-center gap-2 relative"
          }
        >
          <input
            ref={inputRef as any}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onSelect={(e) => {
              cursorPos.current = (e.target as HTMLInputElement).selectionStart ?? value.length;
            }}
            onBlur={(e) => {
              // don't commit if focus moved into the snippet menu
              if (snippetMenuOpen) return;
              commit();
            }}
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                cursorPos.current = inputRef.current?.selectionStart ?? value.length;
                setSnippetMenuOpen(true);
                return;
              }
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                commit();
              }
              if (e.key === "Escape") {
                setValue(node.attrs.latex || "");
                setEditing(false);
              }
            }}
            placeholder={
              displayMode ? "Digite LaTeX, ex: x = {-b \\pm \\sqrt{b^2-4ac} \\over 2a} · TAB p/ símbolos" : "Digite LaTeX · TAB p/ símbolos"
            }
            className={
              "font-mono text-sm rounded-md border border-accent-400/50 bg-white text-black placeholder:text-black/40 outline-none px-2 py-1 " +
              (displayMode ? "w-full" : "w-56")
            }
          />
          <span className="text-[10px] text-black/30 dark:text-white/30 shrink-0">
            LaTeX
          </span>

          {snippetMenuOpen && (
            <MathSnippetMenu
              onSelect={insertSnippet}
              onClose={() => {
                setSnippetMenuOpen(false);
                inputRef.current?.focus();
              }}
            />
          )}
        </Wrapper>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper as={as} className={as === "span" ? "inline-block" : "block my-2"}>
      <span
        onClick={() => {
          if (editor.isEditable) setEditing(true);
        }}
        className={
          "newno-math " +
          (displayMode
            ? "block px-3 py-2 rounded-lg hover:bg-black/[0.03] dark:hover:bg-white/[0.05] cursor-text overflow-x-auto"
            : "inline-block px-1 rounded hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-text")
        }
        dangerouslySetInnerHTML={{
          __html: html || `<span class="text-black/30 dark:text-white/30 text-sm font-mono">fórmula vazia</span>`,
        }}
      />
    </NodeViewWrapper>
  );
}

export const MathBlock = Node.create({
  name: "mathBlock",
  group: "block",
  atom: true,
  selectable: true,
  draggable: false,

  addAttributes() {
    return {
      latex: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-math-block]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-math-block": "true" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer((props) => (
      <MathNodeView {...props} as="div" displayMode={true} />
    ));
  },
});

export const MathInline = Node.create({
  name: "mathInline",
  group: "inline",
  inline: true,
  atom: true,

  addAttributes() {
    return {
      latex: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-math-inline]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes, { "data-math-inline": "true" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer((props) => (
      <MathNodeView {...props} as="span" displayMode={false} />
    ));
  },
});
