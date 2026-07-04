"use client";

import { useEffect, useRef } from "react";

const EMOJIS = [
  "📄", "📝", "📋", "📌", "📎", "🗂️", "📁", "🗒️",
  "✅", "🎯", "💡", "🔥", "⭐", "🚀", "🎨", "🧠",
  "📚", "🛠️", "💻", "🌱", "🌙", "☀️", "🍃", "🏆",
  "❤️", "👋", "🧩", "📊", "🗓️", "✍️", "🔖", "🎧",
];

export function EmojiPicker({
  onSelect,
  onClose,
}: {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute z-30 top-full left-0 mt-2 w-72 grid grid-cols-8 gap-1 rounded-xl bg-white dark:bg-canvas-darkside shadow-menu dark:shadow-menu-dark p-2 animate-pop-in"
    >
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => onSelect(emoji)}
          className="h-8 w-8 flex items-center justify-center text-xl rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
