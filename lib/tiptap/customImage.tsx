"use client";

import Image from "@tiptap/extension-image";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import { useEffect, useRef, useState } from "react";
import { ImageIcon, Trash2 } from "lucide-react";
import { getImageObjectURL, deleteImage } from "@/lib/imageStore";

function ImageView({ node, updateAttributes, deleteNode, selected }: any) {
  const { imageId, src, alt, width } = node.attrs;
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(src || null);
  const [loading, setLoading] = useState(!!imageId && !src);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const resizing = useRef(false);

  useEffect(() => {
    let cancelled = false;
    if (imageId && !src) {
      getImageObjectURL(imageId).then((url) => {
        if (!cancelled) {
          setResolvedSrc(url);
          setLoading(false);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [imageId, src]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    resizing.current = true;
    const startX = e.clientX;
    const startWidth = wrapperRef.current?.offsetWidth ?? 400;

    const onMove = (moveEvent: MouseEvent) => {
      if (!resizing.current) return;
      const delta = moveEvent.clientX - startX;
      const newWidth = Math.max(120, Math.min(900, startWidth + delta));
      updateAttributes({ width: newWidth });
    };
    const onUp = () => {
      resizing.current = false;
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  };

  const remove = async () => {
    if (!confirm("Remover esta imagem?")) return;
    if (imageId) {
      try {
        await deleteImage(imageId);
      } catch {
        /* ignore */
      }
    }
    deleteNode();
  };

  return (
    <NodeViewWrapper className="newno-image-wrapper" style={{ width: width || "100%", maxWidth: "100%" }}>
      <div
        ref={wrapperRef}
        className={`relative inline-block group/img rounded-lg overflow-hidden ${
          selected ? "ring-2 ring-accent-400" : ""
        }`}
        style={{ width: width || "100%" }}
      >
        {loading || !resolvedSrc ? (
          <div className="flex items-center justify-center gap-2 h-40 bg-black/5 dark:bg-white/5 rounded-lg text-black/30 dark:text-white/30 text-sm">
            <ImageIcon size={16} /> Carregando imagem...
          </div>
        ) : (
          <img
            src={resolvedSrc}
            alt={alt || ""}
            className="w-full h-auto block rounded-lg"
            draggable={false}
          />
        )}

        <button
          onClick={remove}
          aria-label="Remover imagem"
          className="absolute top-1.5 right-1.5 h-7 w-7 flex items-center justify-center rounded-lg bg-black/50 text-white opacity-0 group-hover/img:opacity-100 hover:bg-red-500/80 transition-opacity"
        >
          <Trash2 size={14} />
        </button>

        <div
          onMouseDown={startResize}
          className="absolute bottom-1.5 right-1.5 w-3 h-3 rounded-sm bg-black/40 opacity-0 group-hover/img:opacity-100 cursor-nwse-resize transition-opacity"
        />
      </div>
    </NodeViewWrapper>
  );
}

export const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      imageId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-image-id"),
        renderHTML: (attrs) =>
          attrs.imageId ? { "data-image-id": attrs.imageId } : {},
      },
      width: {
        default: null,
        parseHTML: (el) => el.style.width || null,
        renderHTML: (attrs) => (attrs.width ? { style: `width:${attrs.width}px` } : {}),
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageView);
  },
});
