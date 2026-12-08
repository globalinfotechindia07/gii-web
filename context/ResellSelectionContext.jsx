"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";

const STORAGE_KEY = "gii_selected_resell_projects_v1";
const EMPTY_IDS = [];
const listeners = new Set();

let cachedRaw = null;
let cachedIds = EMPTY_IDS;

function readSelectedIdsFromStorage() {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedIds;
    cachedRaw = raw;
    if (!raw) {
      cachedIds = EMPTY_IDS;
      return cachedIds;
    }
    const parsed = JSON.parse(raw);
    cachedIds = Array.isArray(parsed) ? parsed.map(String) : EMPTY_IDS;
    return cachedIds;
  } catch {
    cachedIds = EMPTY_IDS;
    return cachedIds;
  }
}

function writeSelectedIdsToStorage(nextIds) {
  if (typeof window === "undefined") return;
  try {
    const normalized = Array.from(new Set(nextIds.map(String)));
    const serialized = JSON.stringify(normalized);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedIds = normalized;
    listeners.forEach((listener) => listener());
  } catch {
    // Ignore storage errors
  }
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cachedRaw = null;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

const ResellSelectionContext = createContext(null);

export function ResellSelectionProvider({ children }) {
  const selectedIds = useSyncExternalStore(
    subscribe,
    readSelectedIdsFromStorage,
    () => EMPTY_IDS
  );

  const toggleProject = useCallback(
    (id) => {
      const strId = String(id);
      const next = selectedIds.includes(strId)
        ? selectedIds.filter((item) => item !== strId)
        : [...selectedIds, strId];
      writeSelectedIdsToStorage(next);
    },
    [selectedIds]
  );

  const addProjects = useCallback(
    (ids) => {
      writeSelectedIdsToStorage([...selectedIds, ...ids]);
    },
    [selectedIds]
  );

  const clearSelection = useCallback(() => {
    writeSelectedIdsToStorage(EMPTY_IDS);
  }, []);

  return (
    <ResellSelectionContext.Provider
      value={{
        selectedIds,
        isSelected: (id) => selectedIds.includes(String(id)),
        toggleProject,
        addProjects,
        clearSelection,
      }}
    >
      {children}
    </ResellSelectionContext.Provider>
  );
}

export function useResellSelection() {
  const ctx = useContext(ResellSelectionContext);
  if (!ctx) {
    throw new Error("useResellSelection must be used inside ResellSelectionProvider");
  }
  return ctx;
}