"use client";

import { create } from "zustand";
import { StickyNote } from "./types";
import { uid } from "./utils";

const STORAGE_KEY = "newno:floating-notes";

interface FloatingNotesState {
  notes: StickyNote[];
  hydrated: boolean;
  hydrate: () => void;
  addNote: (partial?: Partial<StickyNote>) => void;
  updateNote: (id: string, partial: Partial<StickyNote>) => void;
  removeNote: (id: string) => void;
  bringToFront: (id: string) => void;
}

function persist(notes: StickyNote[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function load(): StickyNote[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as any[];
    return parsed.map((n) => ({ ...n, textColor: n.textColor ?? null }));
  } catch {
    return [];
  }
}

export const useFloatingNotesStore = create<FloatingNotesState>((set, get) => ({
  notes: [],
  hydrated: false,

  hydrate: () => {
    set({ notes: load(), hydrated: true });
  },

  addNote: (partial) => {
    const maxZ = Math.max(0, ...get().notes.map((n) => n.zIndex));
    const centerX = Math.max(20, window.innerWidth / 2 - 110 + (Math.random() * 60 - 30));
    const centerY = Math.max(20, window.innerHeight / 2 - 100 + (Math.random() * 60 - 30));
    const note: StickyNote = {
      id: uid(),
      text: "",
      color: (["yellow", "pink", "mint", "blue", "purple", "orange"] as const)[
        Math.floor(Math.random() * 6)
      ],
      textColor: null,
      x: centerX,
      y: centerY,
      width: 220,
      height: 200,
      rotation: Math.random() * 6 - 3,
      zIndex: maxZ + 1,
      ...partial,
    };
    const notes = [...get().notes, note];
    set({ notes });
    persist(notes);
  },

  updateNote: (id, partial) => {
    const notes = get().notes.map((n) => (n.id === id ? { ...n, ...partial } : n));
    set({ notes });
    persist(notes);
  },

  removeNote: (id) => {
    const notes = get().notes.filter((n) => n.id !== id);
    set({ notes });
    persist(notes);
  },

  bringToFront: (id) => {
    const maxZ = Math.max(0, ...get().notes.map((n) => n.zIndex));
    const notes = get().notes.map((n) => (n.id === id ? { ...n, zIndex: maxZ + 1 } : n));
    set({ notes });
    persist(notes);
  },
}));
