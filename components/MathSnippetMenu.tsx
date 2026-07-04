"use client";

import { useEffect, useRef, useState } from "react";
import { MATH_SNIPPETS, MathSnippet } from "@/lib/tiptap/mathSnippets";
import { cn } from "@/lib/utils";

export function MathSnippetMenu({
  onSelect,
  onClose,
}: {
  onSelect: (snippet: MathSnippet) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = MATH_SNIPPETS.filter((s) =>
    s.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => setSelected(0), [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((s) => (s + 1) % Math.max(1, filtered.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((s) => (s + filtered.length - 1) % Math.max(1, filtered.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[selected]) onSelect(filtered[selected]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Tab") {
      e.preventDefault();
    }
  };

  return (
    <div
      onMouseDown={(e) => e.preventDefault()}
      className="absolute z-40 top-full left-0 mt-1.5 w-60 rounded-xl bg-white shadow-menu border border-black/10 animate-pop-in overflow-hidden"
    >
      <input
        ref={searchRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={onClose}
        placeholder="Buscar símbolo..."
        className="w-full px-2.5 py-2 text-sm text-black outline-none border-b border-black/10"
      />
      <div className="max-h-60 overflow-y-auto p-1.5">
        {filtered.length === 0 && (
          <p className="text-xs text-black/40 px-2 py-2">Nenhum símbolo encontrado</p>
        )}
        {filtered.map((snippet, index) => (
          <button
            key={snippet.label}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(snippet);
            }}
            onMouseEnter={() => setSelected(index)}
            className={cn(
              "w-full flex items-center gap-3 px-2.5 py-1.5 rounded-lg text-left transition-colors",
              index === selected ? "bg-black/[0.06]" : "hover:bg-black/[0.04]"
            )}
          >
            <span className="h-7 w-7 shrink-0 rounded-md border border-black/10 flex items-center justify-center text-sm font-serif text-black">
              {snippet.symbol}
            </span>
            <span className="text-sm text-black">{snippet.label}</span>
          </button>
        ))}
      </div>
      <div className="text-[10px] text-black/35 px-2.5 py-1 border-t border-black/10">
        ↑↓ navegar · Enter selecionar · Esc fechar
      </div>
    </div>
  );
}
