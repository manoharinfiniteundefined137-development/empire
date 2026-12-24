import { createStore } from "zustand/vanilla";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { z } from "zod";

const workspacePreferencesSchema = z.object({
  sidebarCollapsed: z.boolean(),
  tableDensity: z.enum(["comfortable", "compact"]),
});

export type WorkspacePreferences = z.infer<typeof workspacePreferencesSchema>;

export type TableDensity = WorkspacePreferences["tableDensity"];

type WorkspaceActions = {
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setTableDensity: (density: TableDensity) => void;
  resetPreferences: () => void;
};

export type WorkspaceStore = WorkspacePreferences & WorkspaceActions;

const defaultPreferences: WorkspacePreferences = {
  sidebarCollapsed: false,
  tableDensity: "comfortable",
};

const browserStorage: StateStorage = {
  getItem(name) {
    if (typeof window === "undefined") {
      return null;
    }

    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },

  setItem(name, value) {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Preferences remain usable in memory.
    }
  },

  removeItem(name) {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.removeItem(name);
    } catch {
      // Storage may be unavailable.
    }
  },
};

export function createWorkspaceStore() {
  return createStore<WorkspaceStore>()(
    persist(
      (set) => ({
        ...defaultPreferences,

        setSidebarCollapsed: (sidebarCollapsed) => {
          set({ sidebarCollapsed });
        },

        toggleSidebar: () => {
          set((state) => ({
            sidebarCollapsed: !state.sidebarCollapsed,
          }));
        },

        setTableDensity: (tableDensity) => {
          set({ tableDensity });
        },

        resetPreferences: () => {
          set({ ...defaultPreferences });
        },
      }),
      {
        name: "empire-workspace-preferences",

        version: 1,

        storage: createJSONStorage<WorkspacePreferences>(() => browserStorage),

        skipHydration: true,

        partialize: (state) => ({
          sidebarCollapsed: state.sidebarCollapsed,
          tableDensity: state.tableDensity,
        }),

        merge: (persistedState, currentState) => {
          const parsed = workspacePreferencesSchema.safeParse(persistedState);

          if (!parsed.success) {
            return currentState;
          }

          return {
            ...currentState,
            ...parsed.data,
          };
        },
      },
    ),
  );
}
