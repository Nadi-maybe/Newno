"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Music2,
  X,
  Minus,
  Youtube,
  ListMusic,
  GripHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Source = "lofi" | "spotify" | null;

const LOFI_VIDEO_ID = "jfKfPfyJRdk"; // rádio lo-fi 24/7, amplamente usado como embed público
const DEFAULT_SPOTIFY_PLAYLIST = "37i9dQZF1DWWQRwui0ExPn"; // playlist pública "Lo-Fi Beats"

export function MusicPlayer() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [source, setSource] = useState<Source>(null);
  const [spotifyId, setSpotifyId] = useState(DEFAULT_SPOTIFY_PLAYLIST);
  const [spotifyInput, setSpotifyInput] = useState("");
  const dragRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("newno:music-source");
    if (saved === "lofi" || saved === "spotify") setSource(saved);
    const savedPlaylist = window.localStorage.getItem("newno:music-spotify");
    if (savedPlaylist) setSpotifyId(savedPlaylist);
  }, []);

  useEffect(() => {
    if (source) window.localStorage.setItem("newno:music-source", source);
  }, [source]);

  const startDrag = (e: React.MouseEvent) => {
    const startX = e.clientX;
    const startY = e.clientY;
    const rect = dragRef.current?.getBoundingClientRect();
    const originX = rect?.left ?? window.innerWidth - 340;
    const originY = rect?.top ?? window.innerHeight - 100;

    const onMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      setPos({
        x: Math.min(Math.max(8, originX + dx), window.innerWidth - 300),
        y: Math.min(Math.max(8, originY + dy), window.innerHeight - 60),
      });
    };
    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  };

  const applySpotifyLink = () => {
    const match = spotifyInput.match(
      /playlist\/([a-zA-Z0-9]+)|playlist:([a-zA-Z0-9]+)/
    );
    const id = match ? match[1] || match[2] : spotifyInput.trim();
    if (id) {
      setSpotifyId(id);
      window.localStorage.setItem("newno:music-spotify", id);
      setSpotifyInput("");
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Abrir player de música"
        className="fixed bottom-4 right-4 z-40 h-11 w-11 rounded-full bg-accent-500 text-white flex items-center justify-center shadow-lg hover:bg-accent-600 transition-colors"
      >
        <Music2 size={18} />
      </button>
    );
  }

  return (
    <motion.div
      ref={dragRef}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      style={pos ? { left: pos.x, top: pos.y, right: "auto", bottom: "auto" } : undefined}
      className={cn(
        "fixed z-40 bottom-4 right-4 w-[300px] rounded-2xl bg-white dark:bg-canvas-darkside shadow-menu dark:shadow-menu-dark border border-black/5 dark:border-white/10 overflow-hidden"
      )}
    >
      <div
        onMouseDown={startDrag}
        className="flex items-center gap-2 px-3 py-2 cursor-grab active:cursor-grabbing bg-black/[0.02] dark:bg-white/[0.03] border-b border-black/5 dark:border-white/5"
      >
        <GripHorizontal size={13} className="text-black/30 dark:text-white/30" />
        <span className="text-xs font-medium flex-1 text-black/60 dark:text-white/60">
          Música de fundo
        </span>
        <button
          onClick={() => setMinimized((v) => !v)}
          aria-label="Minimizar player"
          className="h-6 w-6 flex items-center justify-center rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-black/40 dark:text-white/40"
        >
          <Minus size={13} />
        </button>
        <button
          onClick={() => setOpen(false)}
          aria-label="Fechar player"
          className="h-6 w-6 flex items-center justify-center rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-black/40 dark:text-white/40"
        >
          <X size={13} />
        </button>
      </div>

      <AnimatePresence>
        {!minimized && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex gap-1 p-2 pb-0">
              <button
                onClick={() => setSource("lofi")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-lg transition-colors",
                  source === "lofi"
                    ? "bg-red-500/10 text-red-500"
                    : "bg-black/5 dark:bg-white/5 text-black/50 dark:text-white/50"
                )}
              >
                <Youtube size={13} /> Lo-fi rádio
              </button>
              <button
                onClick={() => setSource("spotify")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-lg transition-colors",
                  source === "spotify"
                    ? "bg-green-500/10 text-green-500"
                    : "bg-black/5 dark:bg-white/5 text-black/50 dark:text-white/50"
                )}
              >
                <ListMusic size={13} /> Spotify
              </button>
            </div>

            <div className="p-2">
              {source === "lofi" && (
                <iframe
                  key="lofi"
                  className="w-full aspect-video rounded-xl"
                  src={`https://www.youtube.com/embed/${LOFI_VIDEO_ID}?autoplay=1`}
                  title="Lo-fi rádio ao vivo"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}

              {source === "spotify" && (
                <div className="flex flex-col gap-2">
                  <iframe
                    key={spotifyId}
                    className="w-full rounded-xl"
                    style={{ height: 152 }}
                    src={`https://open.spotify.com/embed/playlist/${spotifyId}?utm_source=generator&theme=0`}
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                  />
                  <div className="flex gap-1.5">
                    <input
                      value={spotifyInput}
                      onChange={(e) => setSpotifyInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && applySpotifyLink()}
                      placeholder="Colar link de playlist do Spotify"
                      className="flex-1 h-8 px-2 rounded-lg bg-black/5 dark:bg-white/5 text-xs outline-none placeholder:text-black/35 dark:placeholder:text-white/35"
                    />
                    <button
                      onClick={applySpotifyLink}
                      className="px-2.5 rounded-lg bg-black/5 dark:bg-white/10 text-xs hover:bg-black/10 dark:hover:bg-white/15"
                    >
                      Usar
                    </button>
                  </div>
                </div>
              )}

              {!source && (
                <p className="text-xs text-center text-black/35 dark:text-white/35 py-4">
                  Escolha uma fonte de música acima
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
