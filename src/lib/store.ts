// The only module that reads or writes saved data. Today it uses this browser's storage;
// moving to a real backend means replacing this file's load/persist, not its callers.
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { LoyaltyError } from "./loyalty";
import { seedData } from "./seed";
import type { AppData, Session } from "./types";

const STORAGE_KEY = "selly:dados:v1";

let state: AppData = seedData;
let hydrated = false;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Loads saved data once, after the first render, so server and browser output match. */
export function hydrateStore() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = JSON.parse(raw) as AppData;
  } catch {
    state = seedData;
  }
  emit();
}

function commit(next: AppData) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the change still holds for this visit.
  }
  emit();
}

export const getData = () => state;

export function useAppData() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => seedData,
  );
}

/** Applies a rule from loyalty.ts and saves the result. Throws LoyaltyError when the rule refuses. */
export function run<T extends { data: AppData }>(rule: (data: AppData) => T): T {
  const result = rule(state);
  commit(result.data);
  return result;
}

export function setSession(patch: Partial<Session>) {
  commit({ ...state, session: { ...state.session, ...patch } });
}

export function resetData() {
  commit(seedData);
}

/** Runs an action from the screen and tells the user how it went. */
export function attempt(action: () => void, success?: string) {
  try {
    action();
    if (success) toast.success(success);
    return true;
  } catch (error) {
    toast.error(error instanceof LoyaltyError ? error.message : "Não foi possível concluir a ação.");
    return false;
  }
}
