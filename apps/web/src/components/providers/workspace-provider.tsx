"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useStore } from "zustand";

import {
  createWorkspaceStore,
  type WorkspaceStore,
} from "@/stores/workspace.store";

type WorkspaceStoreApi = ReturnType<typeof createWorkspaceStore>;

const WorkspaceContext = createContext<WorkspaceStoreApi | null>(null);

type WorkspaceProviderProps = {
  children: ReactNode;
};

export function WorkspaceProvider({ children }: WorkspaceProviderProps) {
  const [store] = useState(createWorkspaceStore);

  useEffect(() => {
    void store.persist.rehydrate();
  }, [store]);

  return (
    <WorkspaceContext.Provider value={store}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspaceStore<T>(
  selector: (state: WorkspaceStore) => T,
): T {
  const store = useContext(WorkspaceContext);

  if (!store) {
    throw new Error("useWorkspaceStore must be used within WorkspaceProvider.");
  }

  return useStore(store, selector);
}
