// The signed-in session, kept current by the single auth listener in src/routes/__root.tsx.
import type { Session } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";

let current: Session | null | undefined;
const listeners = new Set<() => void>();

export function setAuthSession(session: Session | null) {
  current = session;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** undefined while the browser is still reading the session, null when signed out. */
export function useAuthSession() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => undefined,
  );
}
