"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, SyntheticEvent } from "react";

interface RetryImageProps {
  src: string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  loading?: "eager" | "lazy";
  /** Сколько раз пытаться перезагрузить кадр перед окончательным failure. */
  maxRetries?: number;
  /** Базовая задержка между попытками в мс. Реально: base*(i+1). */
  baseDelayMs?: number;
  /** Холд перед первой попыткой. Нужен фото из MinIO: бэк отдаёт URL
   * сразу после raw-upload, но реальный WebP появляется через Celery-
   * конвертацию (1-3 сек). За время холда фото готовится «к фронту»,
   * первая попытка загрузить уже видит готовый файл. */
  initialDelayMs?: number;
  /** Вызывается, когда все ретраи исчерпаны. Родитель может показать
   * fallback-плашку. */
  onFinalError?: (e: SyntheticEvent<HTMLImageElement>) => void;
  /** Вызывается, когда картинка успешно загрузилась. */
  onLoaded?: () => void;
}

// Картинка с авто-перезагрузкой и невидимым состоянием до полной
// загрузки. Никаких broken-icon'ов: пока `<img>` грузится / ретраит /
// в delay-периоде — opacity 0, родитель показывает свой fallback
// (background, иконка). На onLoad плавно фейдится в opacity 1.
export function RetryImage({
  src,
  alt = "",
  className,
  style,
  loading,
  maxRetries = 4,
  baseDelayMs = 1500,
  initialDelayMs = 2000,
  onFinalError,
  onLoaded,
}: RetryImageProps) {
  const [retry, setRetry] = useState(0);
  const [loaded, setLoaded] = useState(false);
  // Стартовый холд — `<img>` не рендерится первые `initialDelayMs`,
  // даём WebP-конвертации сложиться в хранилище.
  const [delayDone, setDelayDone] = useState(initialDelayMs <= 0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const delayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Сброс при смене URL'а.
  useEffect(() => {
    setRetry(0);
    setLoaded(false);
    setDelayDone(initialDelayMs <= 0);
    if (delayRef.current) clearTimeout(delayRef.current);
    if (initialDelayMs > 0) {
      delayRef.current = setTimeout(() => setDelayDone(true), initialDelayMs);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (delayRef.current) clearTimeout(delayRef.current);
    };
  }, [src, initialDelayMs]);

  if (!delayDone) {
    // В холд-периоде <img> не рендерится — рисуем «прозрачный
    // прокладочный» div с тем же className/style, чтобы родительский
    // layout не дёргался. Background родителя виден через прозрачность.
    return (
      <div
        className={className}
        style={{ ...style, opacity: 0, pointerEvents: "none" }}
        aria-hidden
      />
    );
  }

  const srcWithBust =
    retry > 0
      ? `${src}${src.includes("?") ? "&" : "?"}_r=${retry}`
      : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={retry}
      src={srcWithBust}
      alt={alt}
      className={className}
      style={{
        ...style,
        opacity: loaded ? 1 : 0,
        transition: "opacity 0.25s ease",
      }}
      loading={loading}
      onLoad={() => {
        setLoaded(true);
        onLoaded?.();
      }}
      onError={(e) => {
        if (retry < maxRetries) {
          const delay = baseDelayMs * (retry + 1);
          if (timerRef.current) clearTimeout(timerRef.current);
          timerRef.current = setTimeout(() => {
            setRetry((r) => r + 1);
          }, delay);
        } else {
          onFinalError?.(e);
        }
      }}
    />
  );
}
