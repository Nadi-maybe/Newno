"use client";

import { useRef, useState } from "react";
import { Trash2, Palette, Type as TypeIcon } from "lucide-react";
import { motion } from "framer-motion";
import { StickyNote } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TEXT_COLORS } from "@/lib/colorPalette";

const BG_COLOR_MAP: Record<StickyNote["color"], string> = {
  yellow: "bg-amber-200/90 dark:bg-amber-300/25 border-amber-300/60 dark:border-amber-300/30",
  pink: "bg-pink-200/90 dark:bg-pink-300/20 border-pink-300/60 dark:border-pink-300/30",
  mint: "bg-emerald-200/90 dark:bg-emerald-300/20 border-emerald-300/60 dark:border-emerald-300/30",
  blue: "bg-sky-200/90 dark:bg-sky-300/20 border-sky-300/60 dark:border-sky-300/30",
  purple: "bg-violet-200/90 dark:bg-violet-300/20 border-violet-300/60 dark:border-violet-300/30",
  orange: "bg-orange-200/90 dark:bg-orange-300/20 border-orange-300/60 dark:border-orange-300/30",
};

const BG_SWATCH: Record<StickyNote["color"], string> = {
  yellow: "bg-amber-300",
  pink: "bg-pink-300",
  mint: "bg-emerald-300",
  blue: "bg-sky-300",
  purple: "bg-violet-300",
  orange: "bg-orange-300",
};

const BG_COLORS: StickyNote["color"][] = ["yellow", "pink", "mint", "blue", "purple", "orange"];

interface Props {
  note: StickyNote;
  positionMode: "absolute" | "fixed";
  onMove: (x: number, y: number) => void;
  onResize: (width: number, height: number) => void;
  onTextChange: (text: string) => void;
  onColorChange: (color: StickyNote["color"]) => void;
  onTextColorChange: (color: string | null) => void;
  onRemove: () => void;
  onFocus: () => void;
}

export function StickyNoteCard({
  note,
  positionMode,
  onMove,
  onResize,
  onTextChange,
  onColorChange,
  onTextColorChange,
  onRemove,
  onFocus,
}: Props) {
  const [showBgColors, setShowBgColors] = useState(false);
  const [showTextColors, setShowTextColors] = useState(false);
  const dragging = useRef(false);

  const startDrag = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
    dragging.current = true;
    onFocus();
    const startX = e.clientX;
    const startY = e.clientY;
    const originX = note.x;
    const originY = note.y;

    const onMoveHandler = (moveEvent: MouseEvent) => {
      if (!dragging.current) return;
      onMove(
        Math.max(0, originX + (moveEvent.clientX - startX)),
        Math.max(0, originY + (moveEvent.clientY - startY))
      );
    };
    const onUp = () => {
      dragging.current = false;
      document.removeEventListener("mousemove", onMoveHandler);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMoveHandler);
    document.addEventListener("mouseup", onUp);
  };

  const startResize = (e: React.MouseEvent) => {
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = note.width;
    const startH = note.height;

    const onMoveHandler = (moveEvent: MouseEvent) => {
      onResize(
        Math.max(140, startW + (moveEvent.clientX - startX)),
        Math.max(120, startH + (moveEvent.clientY - startY))
      );
    };
    const onUp = () => {
      document.removeEventListener("mousemove", onMoveHandler);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMoveHandler);
    document.addEventListener("mouseup", onUp);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      onMouseDown={startDrag}
      style={{
        position: positionMode,
        left: note.x,
        top: note.y,
        width: note.width,
        height: note.height,
        zIndex: note.zIndex,
        transform: `rotate(${note.rotation}deg)`,
      }}
      className={cn(
        "rounded-lg border shadow-md p-3 flex flex-col cursor-grab active:cursor-grabbing select-none",
        BG_COLOR_MAP[note.color]
      )}
    >
      <div className="flex items-center justify-end gap-1 mb-1" data-no-drag>
        <div className="relative">
          <button
            onClick={() => {
              setShowTextColors(false);
              setShowBgColors((v) => !v);
            }}
            className="h-5 w-5 flex items-center justify-center rounded hover:bg-black/10 text-black/40"
            aria-label="Mudar cor de fundo"
            title="Cor de fundo"
          >
            <Palette size={12} />
          </button>
          {showBgColors && (
            <div className="absolute right-0 top-6 z-10 flex gap-1 p-1.5 rounded-lg bg-white dark:bg-canvas-darkside shadow-menu dark:shadow-menu-dark">
              {BG_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    onColorChange(c);
                    setShowBgColors(false);
                  }}
                  className={cn("h-5 w-5 rounded-full border", BG_SWATCH[c])}
                  aria-label={`Cor de fundo ${c}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setShowBgColors(false);
              setShowTextColors((v) => !v);
            }}
            className="h-5 w-5 flex items-center justify-center rounded hover:bg-black/10 text-black/40"
            aria-label="Mudar cor da fonte"
            title="Cor da fonte"
          >
            <TypeIcon size={12} />
          </button>
          {showTextColors && (
            <div className="absolute right-0 top-6 z-10 grid grid-cols-5 gap-1 p-1.5 w-40 rounded-lg bg-white dark:bg-canvas-darkside shadow-menu dark:shadow-menu-dark">
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.label}
                  onClick={() => {
                    onTextColorChange(c.value);
                    setShowTextColors(false);
                  }}
                  title={c.label}
                  className="h-5 w-5 rounded-full border border-black/10 flex items-center justify-center"
                  style={{ backgroundColor: c.value ?? "transparent" }}
                >
                  {!c.value && <span className="text-[8px] text-black/50">A</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={onRemove}
          className="h-5 w-5 flex items-center justify-center rounded hover:bg-black/10 text-black/40"
          aria-label="Remover post-it"
          title="Remover"
        >
          <Trash2 size={12} />
        </button>
      </div>

      <textarea
        data-no-drag
        value={note.text}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder="Escreva algo..."
        className="flex-1 bg-transparent resize-none outline-none text-sm font-medium leading-snug"
        style={{ color: note.textColor ?? undefined }}
      />

      <div
        onMouseDown={startResize}
        className="absolute bottom-1 right-1 w-3 h-3 cursor-nwse-resize opacity-40 hover:opacity-70"
      >
        <svg viewBox="0 0 10 10" className="w-full h-full">
          <path d="M9 1L1 9M9 5L5 9" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>
    </motion.div>
  );
}
