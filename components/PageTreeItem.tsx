"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronRight, Plus, MoreHorizontal, Trash2, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNewnoStore } from "@/lib/useStore";
import { Page } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PageTreeItem({
  page,
  depth,
  onNavigate,
}: {
  page: Page;
  depth: number;
  onNavigate: () => void;
}) {
  const pages = useNewnoStore((s) => s.pages);
  const activePageId = useNewnoStore((s) => s.activePageId);
  const setActivePage = useNewnoStore((s) => s.setActivePage);
  const toggleCollapsed = useNewnoStore((s) => s.toggleCollapsed);
  const createPage = useNewnoStore((s) => s.createPage);
  const deletePage = useNewnoStore((s) => s.deletePage);
  const movePage = useNewnoStore((s) => s.movePage);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const children = pages.filter((p) => p.parentId === page.id);
  const hasChildren = children.length > 0;
  const isActive = activePageId === page.id;

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  return (
    <div>
      <div
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/page-id", page.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const draggedId = e.dataTransfer.getData("text/page-id");
          if (draggedId && draggedId !== page.id) movePage(draggedId, page.id);
        }}
        onClick={() => {
          setActivePage(page.id);
          onNavigate();
        }}
        className={cn(
          "group flex items-center gap-1 rounded-lg pr-1.5 py-1 cursor-pointer text-sm transition-colors",
          isActive
            ? "bg-black/[0.06] dark:bg-white/10"
            : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]",
          dragOver && "ring-1 ring-accent-400"
        )}
        style={{ paddingLeft: 8 + depth * 16 }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleCollapsed(page.id);
          }}
          className={cn(
            "h-5 w-5 flex items-center justify-center rounded shrink-0 text-black/40 dark:text-white/40 hover:bg-black/10 dark:hover:bg-white/10",
            !hasChildren && "invisible"
          )}
        >
          <ChevronRight
            size={13}
            className={cn("transition-transform", !page.collapsed && "rotate-90")}
          />
        </button>

        <span className="shrink-0 text-[15px] leading-none">{page.icon || "📄"}</span>

        <span className="flex-1 truncate py-0.5">{page.title || "Sem título"}</span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            createPage(page.id);
          }}
          aria-label="Nova subpágina"
          className="opacity-0 group-hover:opacity-100 h-5 w-5 flex items-center justify-center rounded hover:bg-black/10 dark:hover:bg-white/10 text-black/40 dark:text-white/40 shrink-0"
        >
          <Plus size={13} />
        </button>

        <div className="relative shrink-0" ref={menuRef}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            aria-label="Mais opções"
            className="opacity-0 group-hover:opacity-100 h-5 w-5 flex items-center justify-center rounded hover:bg-black/10 dark:hover:bg-white/10 text-black/40 dark:text-white/40"
          >
            <MoreHorizontal size={13} />
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute right-0 top-full mt-1 z-20 w-40 rounded-lg bg-white dark:bg-canvas-darkside shadow-menu dark:shadow-menu-dark p-1"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Excluir "${page.title || "Sem título"}" e subpáginas?`)) {
                      deletePage(page.id);
                    }
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-red-400 hover:bg-red-400/10"
                >
                  <Trash2 size={13} /> Excluir
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {hasChildren && !page.collapsed && (
        <div>
          {children.map((child) => (
            <PageTreeItem
              key={child.id}
              page={child}
              depth={depth + 1}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
