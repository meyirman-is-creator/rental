"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import styles from "@/page-layers/client/trips/detail/ui/client-trip-detail-page.module.scss";

interface ClientTripPhotoLightboxProps {
  photos: string[];
  openIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  resolveUrl: (raw: string) => string;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DOUBLE_TAP_MS = 280;

type Transform = { scale: number; x: number; y: number };
const IDENTITY: Transform = { scale: 1, x: 0, y: 0 };

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
const distance = (
  a: { x: number; y: number },
  b: { x: number; y: number },
) => Math.hypot(a.x - b.x, a.y - b.y);

export function ClientTripPhotoLightbox({
  photos,
  openIndex,
  onClose,
  onPrev,
  onNext,
  resolveUrl,
}: ClientTripPhotoLightboxProps) {
  const t = useTranslations("clientTripDetail");
  const [transform, setTransform] = useState<Transform>(IDENTITY);
  const [animate, setAnimate] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    scale: number;
    origin: { x: number; y: number };
  } | null>(null);
  const panStartRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(
    null,
  );
  const lastTapRef = useRef<number>(0);
  const movedRef = useRef<boolean>(false);
  const isZoomed = transform.scale > 1.02;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onPrev, onNext]);

  // Сбрасываем трансформ при смене фото.
  useEffect(() => {
    setAnimate(true);
    setTransform(IDENTITY);
    const timer = setTimeout(() => setAnimate(false), 220);
    return () => clearTimeout(timer);
  }, [openIndex]);

  const clampPan = useCallback((next: Transform): Transform => {
    const box = boxRef.current;
    if (!box) return next;
    const rect = box.getBoundingClientRect();
    const overX = Math.max(0, (rect.width * (next.scale - 1)) / 2);
    const overY = Math.max(0, (rect.height * (next.scale - 1)) / 2);
    return {
      scale: next.scale,
      x: clamp(next.x, -overX, overX),
      y: clamp(next.y, -overY, overY),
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
        const nx = cx - ((cx - prev.x) * s) / prev.scale;
        const ny = cy - ((cy - prev.y) * s) / prev.scale;
        return clampPan({ scale: s, x: nx, y: ny });
      });
    },
    [clampPan],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      const box = boxRef.current;
      if (!box) return;
      box.setPointerCapture(e.pointerId);
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      movedRef.current = false;

      if (pointersRef.current.size === 2) {
        const [a, b] = Array.from(pointersRef.current.values());
        const rect = box.getBoundingClientRect();
        const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        pinchStartRef.current = {
          dist: distance(a, b),
          scale: transform.scale,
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
    [transform.scale, transform.x, transform.y],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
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
    [transform.scale, clampPan],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      pointersRef.current.delete(e.pointerId);
      if (pointersRef.current.size < 2) pinchStartRef.current = null;
      if (pointersRef.current.size === 0) {
        panStartRef.current = null;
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
    [transform.scale, resetTransform, zoomTo],
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 8) return;
      const delta = -e.deltaY;
      const factor = Math.exp(delta * 0.0015);
      setAnimate(false);
      zoomTo(transform.scale * factor, { x: e.clientX, y: e.clientY });
    },
    [transform.scale, zoomTo],
  );

  const url = photos[openIndex];
  if (!url) return null;

  return (
    <div className={styles.lightbox} role="dialog" aria-modal="true">
      <button
        type="button"
        className={styles.lightboxClose}
        onClick={onClose}
        aria-label={t("closeFullscreen")}
      >
        <X size={20} strokeWidth={1.8} aria-hidden />
      </button>

      <span className={styles.lightboxCounter}>
        {openIndex + 1}/{photos.length}
      </span>

      <div
        ref={boxRef}
        className={styles.lightboxImageWrap}
        style={{ touchAction: isZoomed ? "none" : "pan-y" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <img
          src={resolveUrl(url)}
          alt={`photo ${openIndex + 1}`}
          className={styles.lightboxImage}
          style={{
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            transition: animate ? "transform 0.2s ease" : "none",
            cursor: isZoomed ? "grab" : "zoom-in",
            userSelect: "none",
            WebkitUserSelect: "none",
            WebkitUserDrag: "none",
          } as React.CSSProperties}
          draggable={false}
        />
      </div>

      {photos.length > 1 && !isZoomed && (
        <>
          <button
            type="button"
            className={`${styles.lightboxNav} ${styles.lightboxNavLeft}`}
            onClick={onPrev}
            aria-label="prev"
            disabled={openIndex === 0}
          >
            <ChevronLeft size={24} strokeWidth={1.8} aria-hidden />
          </button>
          <button
            type="button"
            className={`${styles.lightboxNav} ${styles.lightboxNavRight}`}
            onClick={onNext}
            aria-label="next"
            disabled={openIndex === photos.length - 1}
          >
            <ChevronRight size={24} strokeWidth={1.8} aria-hidden />
          </button>
        </>
      )}
    </div>
  );
}
