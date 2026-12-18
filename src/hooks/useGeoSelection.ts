import { useRef } from "react";

/**
 * Decides whether an incoming geolocation fix must be honored.
 *
 * Repeat fixes usually carry identical coordinates (the browser caches them
 * via `maximumAge`), so a plain "ignore identical keys" guard would swallow
 * an explicit "Locate me" press — the button would appear to do nothing.
 * Arming a request (page load, locate press) forces the next fix through even
 * when its coordinates match the last handled ones.
 */
export function shouldHonorGeoFix(
  lastKey: string | null,
  key: string,
  armed: boolean
): boolean {
  if (armed) return true;
  return lastKey !== key;
}

export function useGeoSelection() {
  const lastKey = useRef<string | null>(null);
  const armed = useRef(false);

  return {
    /** Mark the next fix as explicitly requested — it must take effect. */
    arm: () => {
      armed.current = true;
    },
    /**
     * Returns the fix key when it must be honored (and records it),
     * or null when it is a duplicate of an already-handled fix.
     */
    take: (key: string): string | null => {
      if (!shouldHonorGeoFix(lastKey.current, key, armed.current)) return null;
      armed.current = false;
      lastKey.current = key;
      return key;
    },
    isArmed: () => armed.current,
  };
}
