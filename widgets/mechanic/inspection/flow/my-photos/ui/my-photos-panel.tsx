"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Images, X } from "lucide-react";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { RetryImage } from "@/shared/ui/retry-image";
import { PhotoViewer, type PhotoViewerItem } from "./photo-viewer";
import styles from "./my-photos-panel.module.scss";

export interface MyPhotoItem {
  /** Сырой URL c бэка (или абсолютный). */
  url: string;
  /** Подпись: «Передний правый угол», «Повреждение 3» и т.д. */
  label?: string;
}

interface MyPhotosPanelProps {
  items: MyPhotoItem[];
}

// Pill-trigger «Мои фото N» в правом верхнем углу + slide-drawer с
// миниатюрами. Тап по миниатюре → переиспользуемый PhotoViewer.
// Никаких действий над фото — только просмотр.
export function MyPhotosPanel({ items }: MyPhotosPanelProps) {
  const t = useTranslations("mechanicInspectionFlow.myPhotos");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const count = items.length;
  const resolved: PhotoViewerItem[] = items.map((it) => ({
    url: getImageUrl(it.url) ?? "",
    label: it.label,
  }));

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    setViewerIndex(null);
  }, []);

  useEffect(() => {
    if (!drawerOpen && viewerIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (viewerIndex !== null) setViewerIndex(null);
      else closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, viewerIndex, closeDrawer]);

  if (count === 0) return null;

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={openDrawer}
        aria-label={`${t("title")} (${count})`}
      >
        <Images size={16} strokeWidth={2} aria-hidden />
        <span className={styles.triggerLabel}>{t("title")}</span>
        <span className={styles.triggerBadge}>{count}</span>
      </button>

      {drawerOpen ? (
        <div
          className={styles.overlay}
          onClick={closeDrawer}
          role="presentation"
        >
          <aside
            className={styles.drawer}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={t("title")}
          >
            <header className={styles.head}>
              <h2 className={styles.headTitle}>{t("title")}</h2>
              <span className={styles.headCount}>{count}</span>
              <button
                type="button"
                className={styles.headClose}
                onClick={closeDrawer}
                aria-label={t("close")}
              >
                <X size={20} aria-hidden />
              </button>
            </header>

            <div className={styles.list}>
              {resolved.map((it, i) => (
                <button
                  key={`${it.url}-${i}`}
                  type="button"
                  className={styles.thumb}
                  onClick={() => setViewerIndex(i)}
                  aria-label={it.label ?? `${i + 1}`}
                >
                  <RetryImage
                    src={it.url}
                    className={styles.thumbImg}
                    loading="lazy"
                  />
                  <span className={styles.thumbIndex}>{i + 1}</span>
                  {it.label ? (
                    <span className={styles.thumbLabel}>{it.label}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </aside>
        </div>
      ) : null}

      {viewerIndex !== null ? (
        <PhotoViewer
          items={resolved}
          index={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onIndexChange={setViewerIndex}
        />
      ) : null}
    </>
  );
}
