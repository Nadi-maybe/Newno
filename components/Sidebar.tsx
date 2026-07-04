"use client";

import { Plus, PanelLeftClose, Search, FileText, LayoutGrid } from "lucide-react";
import { useMemo, useState } from "react";
import { useNewnoStore } from "@/lib/useStore";
import { PageTreeItem } from "@/components/PageTreeItem";
import { cn } from "@/lib/utils";

export function Sidebar({
  onClose,
  onNavigate,
}: {
  onClose: () => void;
  onNavigate: () => void;
}) {
  const pages = useNewnoStore((s) => s.pages);
  const createPage = useNewnoStore((s) => s.createPage);
  const setActivePage = useNewnoStore((s) => s.setActivePage);
  const [query, setQuery] = useState("");

  const rootPages = useMemo(
    () => pages.filter((p) => p.parentId === null),
    [pages]
  );

  const searchResults = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.toLowerCase();
    return pages.filter((p) => p.title.toLowerCase().includes(q));
  }, [pages, query]);

  return (
    <div className="flex flex-col h-full bg-black/[0.02] dark:bg-canvas-darkside/60 border-r border-black/5 dark:border-white/5">
      <div className="flex items-center justify-between px-3 pt-3 pb-2">
        <span className="text-sm font-semibold px-1">Newno</span>
        <button
          onClick={onClose}
          aria-label="Fechar barra lateral"
          className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-black/50 dark:text-white/50"
        >
          <PanelLeftClose size={15} />
        </button>
      </div>

      <div className="px-3 pb-2">
        <div className="flex items-center gap-2 rounded-lg bg-black/5 dark:bg-white/5 px-2.5 h-8">
          <Search size={13} className="text-black/35 dark:text-white/35 shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar páginas..."
            className="bg-transparent text-sm outline-none w-full placeholder:text-black/35 dark:placeholder:text-white/35"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {searchResults ? (
          <div className="flex flex-col gap-0.5">
            {searchResults.length === 0 && (
              <p className="text-xs text-black/35 dark:text-white/35 px-2 py-2">
                Nenhuma página encontrada
              </p>
            )}
            {searchResults.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setActivePage(p.id);
                  setQuery("");
                  onNavigate();
                }}
                className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-left"
              >
                <FileText size={13} className="shrink-0 text-black/40 dark:text-white/40" />
                <span className="truncate">{p.title || "Sem título"}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {rootPages.map((page) => (
              <PageTreeItem
                key={page.id}
                page={page}
                depth={0}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </div>

      <div className="p-2 border-t border-black/5 dark:border-white/5 flex gap-1">
        <button
          onClick={() => {
            createPage(null, "Sem título", "doc");
            onNavigate();
          }}
          className="flex-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-black/60 dark:text-white/60 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
        >
          <Plus size={15} />
          Página
        </button>
        <button
          onClick={() => {
            createPage(null, "Novo quadro", "board");
            onNavigate();
          }}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-black/60 dark:text-white/60 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
        >
          <LayoutGrid size={15} />
          Quadro
        </button>
      </div>
    </div>
  );
}
