"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SlashCommandItem {
  key: string;
  label: string;
  description: string;
  icon: LucideIcon;
  command: (args: { editor: any; range: any }) => void;
}

interface SlashMenuListProps {
  items: SlashCommandItem[];
  command: (item: SlashCommandItem) => void;
}

export const SlashMenuList = forwardRef<any, SlashMenuListProps>(
  (props, ref) => {
    const [selected, setSelected] = useState(0);

    useEffect(() => setSelected(0), [props.items]);

    const select = (index: number) => {
      const item = props.items[index];
      if (item) props.command(item);
    };

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }: { event: KeyboardEvent }) => {
        if (event.key === "ArrowUp") {
          setSelected((s) => (s + props.items.length - 1) % props.items.length);
          return true;
        }
        if (event.key === "ArrowDown") {
          setSelected((s) => (s + 1) % props.items.length);
          return true;
        }
        if (event.key === "Enter") {
          select(selected);
          return true;
        }
        return false;
      },
    }));

    if (props.items.length === 0) {
      return (
        <div className="w-64 rounded-xl bg-white dark:bg-canvas-darkside shadow-menu dark:shadow-menu-dark p-3 text-sm text-black/40 dark:text-white/40">
          Nenhum bloco encontrado
        </div>
      );
    }

    return (
      <div className="w-64 max-h-80 overflow-y-auto rounded-xl bg-white dark:bg-canvas-darkside shadow-menu dark:shadow-menu-dark p-1.5 animate-pop-in">
        {props.items.map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => select(index)}
              onMouseEnter={() => setSelected(index)}
              className={cn(
                "w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors",
                index === selected
                  ? "bg-black/[0.06] dark:bg-white/10"
                  : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
              )}
            >
              <span className="h-8 w-8 shrink-0 rounded-md border border-black/10 dark:border-white/10 flex items-center justify-center bg-white dark:bg-canvas-dark text-black/70 dark:text-white/80">
                <Icon size={16} />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-medium text-black dark:text-white/90">{item.label}</span>
                <span className="text-xs text-black/40 dark:text-white/40">
                  {item.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    );
  }
);
SlashMenuList.displayName = "SlashMenuList";
