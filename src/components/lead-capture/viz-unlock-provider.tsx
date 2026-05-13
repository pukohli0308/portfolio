"use client";

/**
 * src/components/lead-capture/viz-unlock-provider.tsx
 *
 * React context for the architecture-viz unlock state.
 *
 * Hydration safety:
 *   Server render and the first client render both start with
 *   `unlocked = false`. A `useEffect` then reads the cookie on the
 *   client and updates state. This guarantees the server-rendered
 *   markup matches the initial client render (no hydration warnings)
 *   while still picking up the cookie on mount.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  hasUnlockCookie,
  setUnlockCookie,
} from "@/lib/lead-capture/cookie";

interface VizUnlockContextValue {
  unlocked: boolean;
  markUnlocked: () => void;
}

const VizUnlockContext = createContext<VizUnlockContextValue | null>(null);

export function VizUnlockProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [unlocked, setUnlocked] = useState<boolean>(false);

  useEffect(() => {
    if (hasUnlockCookie()) {
      setUnlocked(true);
    }
  }, []);

  const markUnlocked = useCallback((): void => {
    setUnlockCookie();
    setUnlocked(true);
  }, []);

  const value: VizUnlockContextValue = useMemo(
    () => ({ unlocked, markUnlocked }),
    [unlocked, markUnlocked],
  );

  return (
    <VizUnlockContext.Provider value={value}>
      {children}
    </VizUnlockContext.Provider>
  );
}

export function useVizUnlock(): VizUnlockContextValue {
  const ctx = useContext(VizUnlockContext);
  if (ctx === null) {
    return {
      unlocked: false,
      markUnlocked: () => undefined,
    };
  }
  return ctx;
}

export default VizUnlockProvider;
