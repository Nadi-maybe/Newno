import { emptyNewnoData, NewnoData } from "./types";

const STORAGE_KEY = "newno:data";

export function loadData(): NewnoData {
  if (typeof window === "undefined") return emptyNewnoData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyNewnoData();
    const parsed = JSON.parse(raw) as NewnoData;
    return { ...emptyNewnoData(), ...parsed };
  } catch {
    return emptyNewnoData();
  }
}

export function saveData(data: NewnoData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
