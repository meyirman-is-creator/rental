"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type ClientAppHeaderConfig = {
  title: React.ReactNode | null;
  left: React.ReactNode | null;
  right: React.ReactNode | null;
};

const ClientAppHeaderContext = createContext<{
  title: React.ReactNode | null;
  left: React.ReactNode | null;
  right: React.ReactNode | null;
  setHeader: (p: Partial<ClientAppHeaderConfig>) => void;
} | null>(null);

export function ClientAppHeaderProvider({ children }: { children: React.ReactNode }) {
  const [title, setTitle] = useState<React.ReactNode | null>(null);
  const [left, setLeft] = useState<React.ReactNode | null>(null);
  const [right, setRight] = useState<React.ReactNode | null>(null);

  const setHeader = useCallback((p: Partial<ClientAppHeaderConfig>) => {
    if ("title" in p) setTitle(p.title ?? null);
    if ("left" in p) setLeft(p.left ?? null);
    if ("right" in p) setRight(p.right ?? null);
  }, []);

  const value = useMemo(
    () => ({ title, left, right, setHeader }),
    [title, left, right, setHeader],
  );

  return (
    <ClientAppHeaderContext.Provider value={value}>
      {children}
    </ClientAppHeaderContext.Provider>
  );
}

export function useClientAppHeader() {
  const ctx = useContext(ClientAppHeaderContext);
  if (!ctx) {
    throw new Error("useClientAppHeader must be used within ClientAppHeaderProvider");
  }
  return ctx;
}
