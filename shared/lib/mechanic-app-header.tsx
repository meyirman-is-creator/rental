"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type MechanicAppHeaderConfig = {
  title: React.ReactNode | null;
  left: React.ReactNode | null;
  right: React.ReactNode | null;
};

const MechanicAppHeaderContext = createContext<{
  title: React.ReactNode | null;
  left: React.ReactNode | null;
  right: React.ReactNode | null;
  setHeader: (p: Partial<MechanicAppHeaderConfig>) => void;
} | null>(null);

export function MechanicAppHeaderProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [title, setTitle] = useState<React.ReactNode | null>(null);
  const [left, setLeft] = useState<React.ReactNode | null>(null);
  const [right, setRight] = useState<React.ReactNode | null>(null);

  const setHeader = useCallback((p: Partial<MechanicAppHeaderConfig>) => {
    if ("title" in p) setTitle(p.title ?? null);
    if ("left" in p) setLeft(p.left ?? null);
    if ("right" in p) setRight(p.right ?? null);
  }, []);

  const value = useMemo(
    () => ({ title, left, right, setHeader }),
    [title, left, right, setHeader],
  );

  return (
    <MechanicAppHeaderContext.Provider value={value}>
      {children}
    </MechanicAppHeaderContext.Provider>
  );
}

export function useMechanicAppHeader() {
  const ctx = useContext(MechanicAppHeaderContext);
  if (!ctx) {
    throw new Error(
      "useMechanicAppHeader must be used within MechanicAppHeaderProvider",
    );
  }
  return ctx;
}
