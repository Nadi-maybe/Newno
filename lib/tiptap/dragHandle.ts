"use client";

import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

const key = new PluginKey("dragHandle");

function buildHandle(): HTMLElement {
  const handle = document.createElement("div");
  handle.className = "newno-drag-handle";
  handle.draggable = true;
  handle.innerHTML =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/></svg>';
  return handle;
}

export const DragHandle = Extension.create({
  name: "dragHandle",

  addProseMirrorPlugins() {
    const editor = this.editor;
    let dragSourcePos: number | null = null;

    return [
      new Plugin({
        key,
        state: {
          init: () => ({ dropPos: null as number | null }),
          apply(tr, prev) {
            const meta = tr.getMeta(key);
            if (meta !== undefined) return { dropPos: meta.dropPos };
            if (tr.docChanged) return { dropPos: null };
            return prev;
          },
        },
        props: {
          decorations(state) {
            const decos: Decoration[] = [];
            state.doc.forEach((node, offset) => {
              decos.push(
                Decoration.node(offset, offset + node.nodeSize, {
                  class: "newno-block",
                })
              );
              decos.push(
                Decoration.widget(offset + 1, buildHandle, {
                  side: -1,
                  ignoreSelection: true,
                  key: `handle-${offset}`,
                })
              );
            });
            const pluginState = key.getState(state);
            if (pluginState?.dropPos != null) {
              decos.push(
                Decoration.widget(
                  pluginState.dropPos,
                  () => {
                    const line = document.createElement("div");
                    line.className = "newno-drop-indicator";
                    return line;
                  },
                  { side: -1, key: "drop-indicator" }
                )
              );
            }
            return DecorationSet.create(state.doc, decos);
          },

          handleDOMEvents: {
            dragstart(view, event) {
              const target = event.target as HTMLElement;
              if (!target.closest(".newno-drag-handle")) return false;
              const blockEl = target.closest(".newno-block") as HTMLElement | null;
              if (!blockEl) return false;
              const pos = view.posAtDOM(blockEl, 0);
              const $pos = view.state.doc.resolve(pos);
              dragSourcePos = $pos.before(1);
              event.dataTransfer?.setData("text/plain", "block");
              if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
              return true;
            },
            dragover(view, event) {
              if (dragSourcePos == null) return false;
              event.preventDefault();
              const coords = { left: event.clientX, top: event.clientY };
              const target = view.posAtCoords(coords);
              if (!target) return false;
              const $pos = view.state.doc.resolve(target.pos);
              const dropPos = $pos.before(1);
              const tr = view.state.tr.setMeta(key, { dropPos });
              view.dispatch(tr);
              return true;
            },
            drop(view, event) {
              if (dragSourcePos == null) return false;
              event.preventDefault();
              const coords = { left: event.clientX, top: event.clientY };
              const target = view.posAtCoords(coords);
              if (!target) {
                dragSourcePos = null;
                return false;
              }
              const $pos = view.state.doc.resolve(target.pos);
              let dropPos = $pos.before(1);

              const node = view.state.doc.nodeAt(dragSourcePos);
              if (!node) {
                dragSourcePos = null;
                return false;
              }
              const from = dragSourcePos;
              const to = dragSourcePos + node.nodeSize;

              if (dropPos >= from && dropPos <= to) {
                dragSourcePos = null;
                view.dispatch(view.state.tr.setMeta(key, { dropPos: null }));
                return true;
              }

              let tr = view.state.tr.delete(from, to);
              if (dropPos > to) dropPos -= node.nodeSize;
              tr = tr.insert(dropPos, node);
              tr.setMeta(key, { dropPos: null });
              view.dispatch(tr.scrollIntoView());
              dragSourcePos = null;
              return true;
            },
            dragend(view) {
              if (dragSourcePos != null) {
                view.dispatch(view.state.tr.setMeta(key, { dropPos: null }));
              }
              dragSourcePos = null;
              return false;
            },
          },
        },
      }),
    ];
  },
});
