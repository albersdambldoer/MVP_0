import { create } from "zustand";

export type ToastVariant = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  message: string;
}

interface ToastState {
  items: ToastItem[];
  push: (item: Omit<ToastItem, "id">) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  items: [],
  push: ({ variant, message }) =>
    set((s) => ({
      items: [...s.items, { id: crypto.randomUUID(), variant, message }].slice(-3),
    })),
  dismiss: (id) =>
    set((s) => ({
      items: s.items.filter((i) => i.id !== id),
    })),
}));

export function pushToast(variant: ToastVariant, message: string): void {
  useToastStore.getState().push({ variant, message });
}
