"use client";

import { useRef } from "react";
import { Plus } from "lucide-react";
import { useNewnoStore } from "@/lib/useStore";
import { Page } from "@/lib/types";
import { StickyNoteCard } from "@/components/StickyNoteCard";

export function Board({ page }: { page: Page }) {
  const addNote = useNewnoStore((s) => s.addNote);
  const updateNote = useNewnoStore((s) => s.updateNote);
  const removeNote = useNewnoStore((s) => s.removeNote);
  const bringNoteToFront = useNewnoStore((s) => s.bringNoteToFront);
  const renamePage = useNewnoStore((s) => s.renamePage);
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleAdd = () => {
    addNote(page.id, {
      x: 40 + Math.random() * 80,
      y: 40 + Math.random() * 60,
    });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 px-6 md:px-10 pt-8 pb-4">
        <span className="text-3xl">{page.icon}</span>
        <input
          value={page.title}
          onChange={(e) => renamePage(page.id, e.target.value || "Sem título")}
          placeholder="Sem título"
          className="text-2xl font-bold bg-transparent outline-none flex-1 placeholder:text-black/20 dark:placeholder:text-white/20"
        />
        <button
          onClick={handleAdd}
          className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-accent-500 text-white hover:bg-accent-600 transition-colors shrink-0"
        >
          <Plus size={14} /> Post-it
        </button>
      </div>

      <div
        ref={canvasRef}
        className="flex-1 relative mx-4 md:mx-8 mb-6 rounded-2xl bg-[radial-gradient(circle,rgba(0,0,0,0.06)_1px,transparent_1px)] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:18px_18px] border border-black/5 dark:border-white/5 overflow-auto"
      >
        {page.notes.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-black/25 dark:text-white/25 pointer-events-none">
            <p className="text-sm">Quadro vazio</p>
            <p className="text-xs">Clique em "Post-it" para começar</p>
          </div>
        )}
        {page.notes.map((note) => (
          <StickyNoteCard
            key={note.id}
            note={note}
            positionMode="absolute"
            onMove={(x, y) => updateNote(page.id, note.id, { x, y })}
            onResize={(width, height) => updateNote(page.id, note.id, { width, height })}
            onTextChange={(text) => updateNote(page.id, note.id, { text })}
            onColorChange={(color) => updateNote(page.id, note.id, { color })}
            onTextColorChange={(textColor) => updateNote(page.id, note.id, { textColor })}
            onRemove={() => removeNote(page.id, note.id)}
            onFocus={() => bringNoteToFront(page.id, note.id)}
          />
        ))}
      </div>
    </div>
  );
}
