"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./mechanic-photo-viewer.module.scss";

export interface MechanicPhotoViewerProps {
  open: boolean;
  /** Одиночное фото (если urls не передан). */
  url?: string | null;
  /** Галерея — массив URL. Если длина > 1, показываем prev/next. */
  urls?: string[];
  /** Индекс активного фото в галерее. */
  index?: number;
  /** Колбэк смены индекса (если контролируется снаружи). */
  onIndexChange?: (i: number) => void;
  title?: string;
  onClose: () => void;
  closeAriaLabel: string;
  prevAriaLabel?: string;
  nextAriaLabel?: string;
  /** Включить pinch/двойной-тап zoom + drag; клик по фото не закрывает. */
  zoomable?: boolean;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DOUBLE_TAP_MS = 280;

type Transform = { scale: number; x: number; y: number };
const IDENTITY: Transform = { scale: 1, x: 0, y: 0 };

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

export function MechanicPhotoViewer({
  open,
  url,
  urls,
  index,
  onIndexChange,
  title,
  onClose,
  closeAriaLabel,
  prevAriaLabel = "Previous photo",
  nextAriaLabel = "Next photo",
  zoomable = false,
}: MechanicPhotoViewerProps) {
  const [mounted, setMounted] = useState(false);
  const [transform, setTransform] = useState<Transform>(IDENTITY);
  const [animate, setAnimate] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    scale: number;
    center: { x: number; y: number };
    origin: { x: number; y: number };
  } | null>(null);
  const panStartRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(
    null,
  );
  const lastTapRef = useRef<number>(0);
  const movedRef = useRef<boolean>(false);

  // Сбрасываем трансформ при смене фото/закрытии.
  useEffect(() => {
    setAnimate(true);
    setTransform(IDENTITY);
    const t = setTimeout(() => setAnimate(false), 220);
    return () => clearTimeout(t);
  }, [index, url, open]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const gallery = useMemo(
    () => (urls ?? []).filter((u) => typeof u === "string" && u.trim()),
    [urls],
  );
  const hasGallery = gallery.length > 0;
  const currentIndex = hasGallery
    ? Math.max(0, Math.min(index ?? 0, gallery.length - 1))
    : 0;
  const currentUrl = hasGallery ? gallery[currentIndex] : (url ?? null);
  const hasMany = hasGallery && gallery.length > 1;
  const hasPrev = hasMany && currentIndex > 0;
  const hasNext = hasMany && currentIndex < gallery.length - 1;
  const isZoomed = transform.scale > 1.02;

  const goPrev = useCallback(() => {
    if (!hasPrev || !onIndexChange) return;
    onIndexChange(currentIndex - 1);
  }, [hasPrev, currentIndex, onIndexChange]);

  const goNext = useCallback(() => {
    if (!hasNext || !onIndexChange) return;
    onIndexChange(currentIndex + 1);
  }, [hasNext, currentIndex, onIndexChange]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose, goPrev, goNext]);

  // Ограничиваем pan так, чтобы фото не улетало за границы box'а.
  const clampPan = useCallback((t: Transform): Transform => {
    const box = boxRef.current;
    if (!box) return t;
    const rect = box.getBoundingClientRect();
    const overX = Math.max(0, (rect.width * (t.scale - 1)) / 2);
    const overY = Math.max(0, (rect.height * (t.scale - 1)) / 2);
    return {
      scale: t.scale,
      x: clamp(t.x, -overX, overX),
      y: clamp(t.y, -overY, overY),
    };
  }, []);

  const resetTransform = useCallback(() => {
    setAnimate(true);
    setTransform(IDENTITY);
    setTimeout(() => setAnimate(false), 220);
  }, []);

  const zoomTo = useCallback(
    (nextScale: number, focal?: { x: number; y: number }) => {
      const box = boxRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      const cx = focal ? focal.x - rect.left - rect.width / 2 : 0;
      const cy = focal ? focal.y - rect.top - rect.height / 2 : 0;
      setTransform((prev) => {
        const s = clamp(nextScale, MIN_SCALE, MAX_SCALE);
        // Держим focal point на месте: смещение точки при изменении масштаба.
        const nx = cx - ((cx - prev.x) * s) / prev.scale;
        const ny = cy - ((cy - prev.y) * s) / prev.scale;
        return clampPan({ scale: s, x: nx, y: ny });
      });
    },
    [clampPan],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!zoomable) return;
      const box = boxRef.current;
      if (!box) return;
      box.setPointerCapture(e.pointerId);
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      movedRef.current = false;

      if (pointersRef.current.size === 2) {
        const [a, b] = Array.from(pointersRef.current.values());
        const rect = box.getBoundingClientRect();
        const center = {
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2,
        };
        pinchStartRef.current = {
          dist: distance(a, b),
          scale: transform.scale,
          center,
          origin: {
            x: center.x - rect.left - rect.width / 2,
            y: center.y - rect.top - rect.height / 2,
          },
        };
        panStartRef.current = null;
      } else if (pointersRef.current.size === 1 && transform.scale > 1) {
        panStartRef.current = {
          x: e.clientX,
          y: e.clientY,
          tx: transform.x,
          ty: transform.y,
        };
      }
    },
    [zoomable, transform.scale, transform.x, transform.y],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!zoomable) return;
      if (!pointersRef.current.has(e.pointerId)) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 2 && pinchStartRef.current) {
        const [a, b] = Array.from(pointersRef.current.values());
        const dist = distance(a, b);
        const start = pinchStartRef.current;
        const nextScale = clamp(
          (start.scale * dist) / start.dist,
          MIN_SCALE,
          MAX_SCALE,
        );
        movedRef.current = true;
        setAnimate(false);
        setTransform((prev) => {
          // Держим точку origin (в координатах бокса) на месте при масштабе.
          const nx =
            start.origin.x - ((start.origin.x - prev.x) * nextScale) / prev.scale;
          const ny =
            start.origin.y - ((start.origin.y - prev.y) * nextScale) / prev.scale;
          return clampPan({ scale: nextScale, x: nx, y: ny });
        });
      } else if (
        pointersRef.current.size === 1 &&
        panStartRef.current &&
        transform.scale > 1
      ) {
        const start = panStartRef.current;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) movedRef.current = true;
        setAnimate(false);
        setTransform((prev) =>
          clampPan({ scale: prev.scale, x: start.tx + dx, y: start.ty + dy }),
        );
      }
    },
    [zoomable, transform.scale, clampPan],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!zoomable) return;
      pointersRef.current.delete(e.pointerId);
      if (pointersRef.current.size < 2) pinchStartRef.current = null;
      if (pointersRef.current.size === 0) {
        panStartRef.current = null;
        // Double-tap toggle: только если это был реальный тап без движения.
        if (!movedRef.current) {
          const now = Date.now();
          if (now - lastTapRef.current < DOUBLE_TAP_MS) {
            lastTapRef.current = 0;
            if (transform.scale > 1) {
              resetTransform();
            } else {
              setAnimate(true);
              zoomTo(2, { x: e.clientX, y: e.clientY });
              setTimeout(() => setAnimate(false), 220);
            }
          } else {
            lastTapRef.current = now;
          }
        }
      }
    },
    [zoomable, transform.scale, resetTransform, zoomTo],
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (!zoomable) return;
      if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 8) return;
      const delta = -e.deltaY;
      const factor = Math.exp(delta * 0.0015);
      setAnimate(false);
      zoomTo(transform.scale * factor, { x: e.clientX, y: e.clientY });
    },
    [zoomable, transform.scale, zoomTo],
  );

  if (!open || !currentUrl?.trim() || !mounted) return null;

  const src = getImageUrl(currentUrl) ?? currentUrl;

  const node = (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={title || closeAriaLabel}
    >
      <div className={styles.header}>
        <span className={styles.headerSpacer} aria-hidden />
        <div className={styles.titleWrap}>
          {title ? <h2 className={styles.title}>{title}</h2> : null}
          {hasMany ? (
            <span className={styles.counter} aria-live="polite">
              {currentIndex + 1} / {gallery.length}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label={closeAriaLabel}
        >
          <X size={22} strokeWidth={1.8} aria-hidden />
        </button>
      </div>
      <div className={styles.body}>
        {zoomable ? (
          <div
            ref={boxRef}
            className={styles.zoomBox}
            style={{ touchAction: isZoomed ? "none" : "pan-y" }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
          >
            <img
              src={src}
              alt=""
              className={styles.image}
              style={{
                transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
                transition: animate ? "transform 0.2s ease" : "none",
                cursor: isZoomed ? "grab" : "zoom-in",
              }}
              draggable={false}
            />
          </div>
        ) : (
          <button
            type="button"
            className={styles.imageBtn}
            onClick={onClose}
            aria-label={closeAriaLabel}
          >
            <img src={src} alt="" className={styles.image} />
          </button>
        )}
        {hasMany && !isZoomed ? (
          <>
            <button
              type="button"
              className={`${styles.navBtn} ${styles.navPrev}`}
              onClick={goPrev}
              disabled={!hasPrev}
              aria-label={prevAriaLabel}
            >
              <ChevronLeft size={20} strokeWidth={2} aria-hidden />
            </button>
            <button
              type="button"
              className={`${styles.navBtn} ${styles.navNext}`}
              onClick={goNext}
              disabled={!hasNext}
              aria-label={nextAriaLabel}
            >
              <ChevronRight size={20} strokeWidth={2} aria-hidden />
            </button>
          </>
        ) : null}
      </div>
    </div>
  );

  return createPortal(node, document.body);
}
