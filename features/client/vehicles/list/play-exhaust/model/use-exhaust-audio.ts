"use client";

import { useEffect, useState } from "react";
import { exhaustAudioController } from "./exhaust-audio-controller";

/** Возвращает `[isPlaying, toggle]` для конкретного audio URL. */
export function useExhaustAudio(url: string | null | undefined): {
  isPlaying: boolean;
  toggle: () => void;
} {
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!url) return;
    const sync = () => setIsPlaying(exhaustAudioController.isPlayingUrl(url));
    sync();
    return exhaustAudioController.subscribe(sync);
  }, [url]);

  const toggle = () => {
    if (!url) return;
    void exhaustAudioController.toggle(url);
  };

  return { isPlaying, toggle };
}
