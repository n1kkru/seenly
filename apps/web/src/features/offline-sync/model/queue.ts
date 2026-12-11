import { create } from "zustand";

export type OfflineMutation = {
  id: string;
  at: number;
  payload: unknown;
};

type OfflineQueueState = {
  items: OfflineMutation[];
  enqueue: (payload: unknown) => void;
  clear: () => void;
};

export const useOfflineQueue = create<OfflineQueueState>((set) => ({
  items: [],
  enqueue: (payload) =>
    set((state) => ({
      items: [
        ...state.items,
        { id: crypto.randomUUID(), at: Date.now(), payload },
      ],
    })),
  clear: () => set({ items: [] }),
}));
