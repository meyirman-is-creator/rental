"use client";

/**
 * Мини-контроллер общего HTMLAudioElement для звука выхлопа (SCRUM-365):
 * — только одна карточка играет одновременно (переключение — старая ставится на паузу);
 * — все `PlayExhaustButton` подписываются на изменения «текущего src» и
 *   обновляют состояние (кнопка меняет иконку play/stop).
 *
 * Держим в module-scope, чтобы шарить между всеми карточками списка.
 */

type Listener = () => void;

class ExhaustAudioController {
  private audio: HTMLAudioElement | null = null;
  private currentUrl: string | null = null;
  private isPlaying = false;
  private listeners = new Set<Listener>();

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (this.audio) return this.audio;
    const el = new Audio();
    el.preload = "none";
    el.addEventListener("ended", () => {
      this.isPlaying = false;
      this.currentUrl = null;
      this.emit();
    });
    el.addEventListener("pause", () => {
      // pause может быть по кнопке или из-за смены src — синхронизируем флаг.
      if (el.ended) return;
      this.isPlaying = false;
      this.emit();
    });
    el.addEventListener("play", () => {
      this.isPlaying = true;
      this.emit();
    });
    el.addEventListener("error", () => {
      this.isPlaying = false;
      this.currentUrl = null;
      this.emit();
    });
    this.audio = el;
    return el;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  isPlayingUrl(url: string): boolean {
    return this.isPlaying && this.currentUrl === url;
  }

  async toggle(url: string): Promise<void> {
    const el = this.ensureAudio();
    if (!el) return;

    if (this.currentUrl === url && this.isPlaying) {
      el.pause();
      this.isPlaying = false;
      this.emit();
      return;
    }

    if (this.currentUrl !== url) {
      el.pause();
      el.src = url;
      this.currentUrl = url;
    }

    try {
      await el.play();
      // isPlaying выставится в обработчике "play"
    } catch (e) {
      // Автоплей запрещён / сеть — молча логируем, состояние сбросим.
      // eslint-disable-next-line no-console
      console.warn("[exhaust-audio] play failed:", e);
      this.isPlaying = false;
      this.currentUrl = null;
      this.emit();
    }
  }

  stopIfPlaying(url: string): void {
    if (this.currentUrl === url && this.audio && this.isPlaying) {
      this.audio.pause();
    }
  }
}

export const exhaustAudioController = new ExhaustAudioController();
