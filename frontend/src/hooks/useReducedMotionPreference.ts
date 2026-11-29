"use client";

import { useCallback, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const serverSnapshot = () => false;

export default function useReducedMotionPreference() {
  const subscribe = useCallback((notify: () => void) => {
    const media = window.matchMedia(QUERY);
    media.addEventListener("change", notify);
    return () => media.removeEventListener("change", notify);
  }, []);

  const snapshot = useCallback(() => window.matchMedia(QUERY).matches, []);
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

