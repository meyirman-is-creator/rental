"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Volume2, Square } from "lucide-react";
import { useExhaustAudio } from "../model";
import styles from "./play-exhaust-button.module.scss";

export interface PlayExhaustButtonProps {
  /** Прямой публичный URL аудио. Если null/пусто — компонент не рендерится. */
  audioUrl?: string | null;
  /** Компактный вариант — только иконка, без подписи. Используется поверх фото. */
  compact?: boolean;
  className?: string;
}

/**
 * Кнопка «Послушать выхлоп» на карточке машины (SCRUM-365).
 * Играет `audio_url` через общий контроллер — только одна карточка звучит
 * одновременно. Клик по кнопке НЕ должен пробрасываться в родительский onClick
 * карточки (иначе откроется booking-модалка), поэтому `stopPropagation`.
 */
export function PlayExhaustButton({
  audioUrl,
  compact = false,
  className,
}: PlayExhaustButtonProps) {
  const t = useTranslations("clientList.card");
  const { isPlaying, toggle } = useExhaustAudio(audioUrl ?? null);

  if (!audioUrl) return null;

  const label = isPlaying ? t("exhaustStop") : t("exhaustPlay");

  return (
    <button
      type="button"
      className={[
        styles.button,
        compact ? styles.buttonCompact : "",
        isPlaying ? styles.buttonPlaying : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={(e) => {
        e.stopPropagation();
        toggle();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      aria-pressed={isPlaying}
      aria-label={label}
      title={label}
    >
      {isPlaying ? (
        <Square size={compact ? 16 : 16} strokeWidth={2.2} className={styles.icon} aria-hidden />
      ) : (
        <Volume2 size={compact ? 16 : 16} strokeWidth={2.2} className={styles.icon} aria-hidden />
      )}
      {!compact && <span className={styles.label}>{label}</span>}
    </button>
  );
}
