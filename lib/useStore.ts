"use client";

import { create } from "zustand";
import { EMPTY_DOC, NewnoData, Page, PageType, StickyNote, emptyNewnoData } from "./types";
import { loadData, saveData } from "./storage";
import { uid } from "./utils";

interface NewnoState extends NewnoData {
  hydrated: boolean;
  hydrate: () => void;
  createPage: (parentId?: string | null, title?: string, type?: PageType) => string;
  renamePage: (id: string, title: string) => void;
  setIcon: (id: string, icon: string) => void;
  deletePage: (id: string) => void;
  updateContent: (id: string, content: any) => void;
  toggleCollapsed: (id: string) => void;
  setActivePage: (id: string | null) => void;
  movePage: (id: string, newParentId: string | null) => void;
  addNote: (pageId: string, note: Partial<StickyNote>) => void;
  updateNote: (pageId: string, noteId: string, partial: Partial<StickyNote>) => void;
  removeNote: (pageId: string, noteId: string) => void;
  bringNoteToFront: (pageId: string, noteId: string) => void;
}

function persist(get: () => NewnoState) {
  const { hydrated, hydrate, createPage, renamePage, setIcon, deletePage, updateContent, toggleCollapsed, setActivePage, movePage, addNote, updateNote, removeNote, bringNoteToFront, ...data } = get();
  saveData(data);
}

function collectDescendantIds(pages: Page[], id: string): string[] {
  const children = pages.filter((p) => p.parentId === id);
  return children.flatMap((c) => [c.id, ...collectDescendantIds(pages, c.id)]);
}

function isDescendant(pages: Page[], candidateAncestorId: string, id: string): boolean {
  let current = pages.find((p) => p.id === id);
  while (current?.parentId) {
    if (current.parentId === candidateAncestorId) return true;
    current = pages.find((p) => p.id === current!.parentId);
  }
  return false;
}

function migratePage(p: any): Page {
  return {
    id: p.id,
    title: p.title ?? "Sem título",
    icon: p.icon ?? "📄",
    parentId: p.parentId ?? null,
    type: p.type ?? "doc",
    content: p.content ?? EMPTY_DOC,
    notes: (p.notes ?? []).map((n: any) => ({ ...n, textColor: n.textColor ?? null })),
    createdAt: p.createdAt ?? Date.now(),
    updatedAt: p.updatedAt ?? Date.now(),
    collapsed: p.collapsed ?? false,
  };
}

const NOTE_COLORS: StickyNote["color"][] = ["yellow", "pink", "mint", "blue", "purple", "orange"];

export const useNewnoStore = create<NewnoState>((set, get) => ({
  ...emptyNewnoData(),
  hydrated: false,

  hydrate: () => {
    const raw = loadData();
    const data = { ...raw, pages: raw.pages.map(migratePage) };
    if (data.pages.length === 0) {
      const welcomeId = uid();
      const welcome: Page = {
        id: welcomeId,
        title: "Bem-vindo ao Newno",
        icon: "👋",
        parentId: null,
        type: "doc",
        content: {
          type: "doc",
          content: [
            { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Bem-vindo ao Newno" }] },
            { type: "paragraph", content: [{ type: "text", text: "Este é o seu primeiro espaço de trabalho. Digite " }, { type: "text", marks: [{ type: "bold" }], text: "\"/\"" }, { type: "text", text: " em qualquer lugar para inserir um bloco, colar uma imagem, ou tocar uma música de fundo pelo player no canto da tela." }] },
            { type: "taskList", content: [
              { type: "taskItem", attrs: { checked: true }, content: [{ type: "paragraph", content: [{ type: "text", text: "Criar sua primeira página" }] }] },
              { type: "taskItem", attrs: { checked: false }, content: [{ type: "paragraph", content: [{ type: "text", text: "Colar uma imagem (Ctrl+V)" }] }] },
              { type: "taskItem", attrs: { checked: false }, content: [{ type: "paragraph", content: [{ type: "text", text: "Criar um quadro de post-its" }] }] },
            ] },
          ],
        },
        notes: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        collapsed: false,
      };
      set({ pages: [welcome], activePageId: welcomeId, hydrated: true });
      persist(get);
      return;
    }
    set({ ...data, hydrated: true });
  },

  createPage: (parentId = null, title = "Sem título", type = "doc") => {
    const id = uid();
    const page: Page = {
      id,
      title,
      icon: type === "board" ? "🗒️" : "📄",
      parentId,
      type,
      content: EMPTY_DOC,
      notes: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      collapsed: false,
    };
    set((s) => ({
      pages: [...s.pages, page],
      activePageId: id,
    }));
    persist(get);
    return id;
  },

  renamePage: (id, title) => {
    set((s) => ({
      pages: s.pages.map((p) =>
        p.id === id ? { ...p, title, updatedAt: Date.now() } : p
      ),
    }));
    persist(get);
  },

  setIcon: (id, icon) => {
    set((s) => ({
      pages: s.pages.map((p) => (p.id === id ? { ...p, icon } : p)),
    }));
    persist(get);
  },

  deletePage: (id) => {
    set((s) => {
      const toRemove = new Set([id, ...collectDescendantIds(s.pages, id)]);
      const pages = s.pages.filter((p) => !toRemove.has(p.id));
      const activePageId = toRemove.has(s.activePageId ?? "")
        ? pages[0]?.id ?? null
        : s.activePageId;
      return { pages, activePageId };
    });
    persist(get);
  },

  updateContent: (id, content) => {
    set((s) => ({
      pages: s.pages.map((p) =>
        p.id === id ? { ...p, content, updatedAt: Date.now() } : p
      ),
    }));
    persist(get);
  },

  toggleCollapsed: (id) => {
    set((s) => ({
      pages: s.pages.map((p) =>
        p.id === id ? { ...p, collapsed: !p.collapsed } : p
      ),
    }));
    persist(get);
  },

  setActivePage: (id) => {
    set({ activePageId: id });
  },

  movePage: (id, newParentId) => {
    set((s) => {
      if (id === newParentId) return s;
      if (newParentId && isDescendant(s.pages, id, newParentId)) return s;
      return {
        pages: s.pages.map((p) =>
          p.id === id ? { ...p, parentId: newParentId } : p
        ),
      };
    });
    persist(get);
  },

  addNote: (pageId, note) => {
    set((s) => {
      const page = s.pages.find((p) => p.id === pageId);
      const maxZ = page ? Math.max(0, ...page.notes.map((n) => n.zIndex)) : 0;
      const newNote: StickyNote = {
        id: uid(),
        text: "",
        color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
        textColor: null,
        x: 40,
        y: 40,
        width: 220,
        height: 200,
        rotation: Math.random() * 6 - 3,
        zIndex: maxZ + 1,
        ...note,
      };
      return {
        pages: s.pages.map((p) =>
          p.id === pageId
            ? { ...p, notes: [...p.notes, newNote], updatedAt: Date.now() }
            : p
        ),
      };
    });
    persist(get);
  },

  updateNote: (pageId, noteId, partial) => {
    set((s) => ({
      pages: s.pages.map((p) =>
        p.id === pageId
          ? {
              ...p,
              notes: p.notes.map((n) => (n.id === noteId ? { ...n, ...partial } : n)),
              updatedAt: Date.now(),
            }
          : p
      ),
    }));
    persist(get);
  },

  removeNote: (pageId, noteId) => {
    set((s) => ({
      pages: s.pages.map((p) =>
        p.id === pageId
          ? { ...p, notes: p.notes.filter((n) => n.id !== noteId), updatedAt: Date.now() }
          : p
      ),
    }));
    persist(get);
  },

  bringNoteToFront: (pageId, noteId) => {
    set((s) => {
      const page = s.pages.find((p) => p.id === pageId);
      if (!page) return s;
      const maxZ = Math.max(0, ...page.notes.map((n) => n.zIndex));
      return {
        pages: s.pages.map((p) =>
          p.id === pageId
            ? {
                ...p,
                notes: p.notes.map((n) =>
                  n.id === noteId ? { ...n, zIndex: maxZ + 1 } : n
                ),
              }
            : p
        ),
      };
    });
    persist(get);
  },
}));
