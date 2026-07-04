"use client";

import { useEffect } from "react";
import { StickyNote as StickyNoteIcon } from "lucide-react";
import { useFloatingNotesStore } from "@/lib/floatingNotesStore";
import { StickyNoteCard } from "@/components/StickyNoteCard";

export function FloatingNotes() {
  const hydrated = useFloatingNotesStore((s) => s.hydrated);
  const hydrate = useFloatingNotesStore((s) => s.hydrate);
  const notes = useFloatingNotesStore((s) => s.notes);
  const addNote = useFloatingNotesStore((s) => s.addNote);
  const updateNote = useFloatingNotesStore((s) => s.updateNote);
  const removeNote = useFloatingNotesStore((s) => s.removeNote);
  const bringToFront = useFloatingNotesStore((s) => s.bringToFront);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ctrl+Tab é reservado pelo navegador para trocar de aba em alguns
      // sistemas; ainda assim tentamos capturar quando o navegador permite.
      if (e.ctrlKey && e.key === "Tab") {
        e.preventDefault();
        addNote();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [addNote]);

  if (!hydrated) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-30">
      <button
        onClick={() => addNote()}
        aria-label="Adicionar post-it flutuante (Ctrl+Tab)"
        title="Novo post-it flutuante (Ctrl+Tab)"
        className="pointer-events-auto fixed bottom-4 left-4 z-40 h-11 w-11 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shadow-lg hover:bg-amber-300 transition-colors"
      >
        <StickyNoteIcon size={18} />
      </button>

      {notes.map((note) => (
        <div key={note.id} className="pointer-events-auto">
          <StickyNoteCard
            note={note}
            positionMode="fixed"
            onMove={(x, y) => updateNote(note.id, { x, y })}
            onResize={(width, height) => updateNote(note.id, { width, height })}
            onTextChange={(text) => updateNote(note.id, { text })}
            onColorChange={(color) => updateNote(note.id, { color })}
            onTextColorChange={(textColor) => updateNote(note.id, { textColor })}
            onRemove={() => removeNote(note.id)}
            onFocus={() => bringToFront(note.id)}
          />
        </div>
      ))}
    </div>
  );
}
