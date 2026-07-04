"use client";

import { Extension } from "@tiptap/core";
import Suggestion, { SuggestionOptions } from "@tiptap/suggestion";
import { ReactRenderer } from "@tiptap/react";
import tippy, { type Instance } from "tippy.js";
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListTodo,
  Quote,
  Code2,
  Minus,
  Type,
  ImageIcon,
  Sigma,
} from "lucide-react";
import { SlashMenuList, SlashCommandItem } from "@/components/SlashMenuList";
import { pickImageFile } from "./imageHelpers";

const COMMANDS: SlashCommandItem[] = [
  {
    key: "text",
    label: "Texto",
    description: "Parágrafo simples",
    icon: Type,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setParagraph().run(),
  },
  {
    key: "h1",
    label: "Título 1",
    description: "Título de seção grande",
    icon: Heading1,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 1 }).run(),
  },
  {
    key: "h2",
    label: "Título 2",
    description: "Título de seção médio",
    icon: Heading2,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 2 }).run(),
  },
  {
    key: "h3",
    label: "Título 3",
    description: "Título de seção pequeno",
    icon: Heading3,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 3 }).run(),
  },
  {
    key: "bullet",
    label: "Lista",
    description: "Lista com marcadores",
    icon: List,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleBulletList().run(),
  },
  {
    key: "ordered",
    label: "Lista numerada",
    description: "Lista com números",
    icon: ListOrdered,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
  },
  {
    key: "todo",
    label: "Lista de tarefas",
    description: "Itens com checkbox",
    icon: ListTodo,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleTaskList().run(),
  },
  {
    key: "quote",
    label: "Citação",
    description: "Bloco de citação",
    icon: Quote,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
  },
  {
    key: "code",
    label: "Código",
    description: "Bloco de código",
    icon: Code2,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    key: "image",
    label: "Imagem",
    description: "Enviar do seu computador",
    icon: ImageIcon,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).run();
      pickImageFile(editor);
    },
  },
  {
    key: "math-block",
    label: "Fórmula (bloco)",
    description: "Equação matemática em LaTeX",
    icon: Sigma,
    command: ({ editor, range }) =>
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertContent({ type: "mathBlock", attrs: { latex: "" } })
        .run(),
  },
  {
    key: "math-inline",
    label: "Fórmula (linha)",
    description: "Equação matemática no meio do texto",
    icon: Sigma,
    command: ({ editor, range }) =>
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertContent({ type: "mathInline", attrs: { latex: "" } })
        .run(),
  },
  {
    key: "divider",
    label: "Divisor",
    description: "Linha divisória",
    icon: Minus,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
  },
];

const suggestion: Omit<SuggestionOptions, "editor"> = {
  char: "/",
  startOfLine: false,
  items: ({ query }) =>
    COMMANDS.filter((c) =>
      c.label.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 10),
  command: ({ editor, range, props }) => {
    (props as SlashCommandItem).command({ editor, range });
  },
  render: () => {
    let component: ReactRenderer<any>;
    let popup: Instance[];

    return {
      onStart: (props) => {
        component = new ReactRenderer(SlashMenuList, {
          props,
          editor: props.editor,
        });
        if (!props.clientRect) return;
        popup = tippy("body", {
          getReferenceClientRect: props.clientRect as () => DOMRect,
          appendTo: () => document.body,
          content: component.element,
          showOnCreate: true,
          interactive: true,
          trigger: "manual",
          placement: "bottom-start",
          arrow: false,
          offset: [0, 4],
          animation: false,
        });
      },
      onUpdate: (props) => {
        component.updateProps(props);
        if (!props.clientRect) return;
        popup?.[0]?.setProps({
          getReferenceClientRect: props.clientRect as () => DOMRect,
        });
      },
      onKeyDown: (props) => {
        if (props.event.key === "Escape") {
          popup?.[0]?.hide();
          return true;
        }
        return component.ref?.onKeyDown?.(props) ?? false;
      },
      onExit: () => {
        popup?.[0]?.destroy();
        component.destroy();
      },
    };
  },
};

export const SlashCommand = Extension.create({
  name: "slashCommand",
  addOptions() {
    return { suggestion };
  },
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ];
  },
});

export { COMMANDS };
