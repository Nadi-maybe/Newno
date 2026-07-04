"use client";

import { useEffect, useState } from "react";
import { PanelLeft, FileText, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useNewnoStore } from "@/lib/useStore";
import { Sidebar } from "@/components/Sidebar";
import { Editor } from "@/components/Editor";
import { Board } from "@/components/Board";
import { MusicPlayer } from "@/components/MusicPlayer";
import { FloatingNotes } from "@/components/FloatingNotes";

export function Workspace() {
  const hydrated = useNewnoStore((s) => s.hydrated);
  const hydrate = useNewnoStore((s) => s.hydrate);
  const pages = useNewnoStore((s) => s.pages);
  const activePageId = useNewnoStore((s) => s.activePageId);
  const createPage = useNewnoStore((s) => s.createPage);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setSidebarOpen(!mobile);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (!hydrated) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white dark:bg-canvas-dark text-black/30 dark:text-white/30 text-sm">
        Carregando o seu espaço de trabalho...
      </div>
    );
  }

  const activePage = pages.find((p) => p.id === activePageId) ?? null;

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-white dark:bg-canvas-dark text-black dark:text-white/90">
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ type: "tween", duration: 0.18 }}
            className="w-64 shrink-0 h-full z-20 fixed md:relative"
          >
            <Sidebar
              onClose={() => setSidebarOpen(false)}
              onNavigate={() => isMobile && setSidebarOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-10"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 h-full overflow-y-auto relative">
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Abrir barra lateral"
            className="fixed top-3 left-3 z-10 h-8 w-8 flex items-center justify-center rounded-md bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-black/60 dark:text-white/60"
          >
            <PanelLeft size={15} />
          </button>
        )}

        {activePage ? (
          activePage.type === "board" ? (
            <Board key={activePage.id} page={activePage} />
          ) : (
            <Editor key={activePage.id} page={activePage} />
          )
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-black/35 dark:text-white/35">
            <FileText size={36} strokeWidth={1.3} />
            <p className="text-sm">Nenhuma página selecionada</p>
            <button
              onClick={() => createPage(null)}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
            >
              <Plus size={14} /> Criar página
            </button>
          </div>
        )}
      </div>

      <MusicPlayer />
      <FloatingNotes />
    </div>
  );
}
