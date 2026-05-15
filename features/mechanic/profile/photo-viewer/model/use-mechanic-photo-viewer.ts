"use client";

import { useCallback, useState } from "react";

export interface MechanicPhotoViewerState {
  url: string;
  title: string;
}

export function useMechanicPhotoViewer() {
  const [state, setState] = useState<MechanicPhotoViewerState | null>(null);

  const openPhoto = useCallback((url: string, title: string) => {
    const u = url?.trim();
    if (u) setState({ url: u, title });
  }, []);

  const closePhoto = useCallback(() => setState(null), []);

  return {
    viewer: state,
    openPhoto,
    closePhoto,
    isOpen: state != null,
  };
}
