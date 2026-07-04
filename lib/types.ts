export type PageType = "doc" | "board";

export interface StickyNote {
  id: string;
  text: string;
  color: "yellow" | "pink" | "mint" | "blue" | "purple" | "orange";
  textColor: string | null; // null = cor padrão
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

export interface FloatingNote extends StickyNote {}

export interface Page {
  id: string;
  title: string;
  icon: string; // emoji
  parentId: string | null;
  type: PageType;
  content: any; // TipTap JSON document (type === "doc")
  notes: StickyNote[]; // sticky notes (type === "board")
  createdAt: number;
  updatedAt: number;
  collapsed: boolean;
}

export interface NewnoData {
  version: 1;
  pages: Page[];
  activePageId: string | null;
}

export const EMPTY_DOC = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

export function emptyNewnoData(): NewnoData {
  return {
    version: 1,
    pages: [],
    activePageId: null,
  };
}
