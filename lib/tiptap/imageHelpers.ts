"use client";

import { Editor } from "@tiptap/react";
import { saveImage } from "@/lib/imageStore";
import { uid } from "@/lib/utils";

const MAX_IMAGE_MB = 8;

export async function insertImageFile(editor: Editor, file: File, pos?: number) {
  if (!file.type.startsWith("image/")) return;
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
    alert(`Imagem muito grande (máx. ${MAX_IMAGE_MB}MB).`);
    return;
  }
  const imageId = uid();
  await saveImage(imageId, file);

  const attrs = { imageId, alt: file.name };
  if (pos != null) {
    editor.chain().focus().insertContentAt(pos, { type: "image", attrs }).run();
  } else {
    editor.chain().focus().setImage(attrs as any).run();
  }
}

export function pickImageFile(editor: Editor) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = () => {
    const file = input.files?.[0];
    if (file) insertImageFile(editor, file);
  };
  input.click();
}
