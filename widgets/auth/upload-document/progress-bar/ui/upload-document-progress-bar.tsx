"use client";

import { useSearchParams, usePathname } from "next/navigation";
import { useMemo } from "react";
import {
  getUploadProgress,
  type UploadMode,
  type UploadRoute,
} from "../lib/upload-progress";
import styles from "./upload-document-progress-bar.module.scss";

interface UploadDocumentProgressBarProps {
  /**
   * Явное переопределение маршрута. Если не задано — определяется по `usePathname()`.
   */
  route?: UploadRoute;
  ariaLabel?: string;
}

function detectRoute(pathname: string): UploadRoute {
  if (pathname.includes("/informations")) return "personalInfo";
  if (pathname.includes("/photos")) return "photos";
  if (pathname.includes("/finish")) return "review";
  return "citizenship";
}

export function UploadDocumentProgressBar({
  route,
  ariaLabel,
}: UploadDocumentProgressBarProps) {
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();

  const detectedRoute = route ?? detectRoute(pathname);

  const isCitizen = searchParams.get("citizen") === "true";

  const mode: UploadMode = useMemo(() => {
    const m = searchParams.get("mode");
    return m === "electronic" || m === "photo" ? m : null;
  }, [searchParams]);

  const photoStep = useMemo(() => {
    const s = parseInt(searchParams.get("step") ?? "0", 10);
    return Number.isNaN(s) || s < 0 ? 0 : s;
  }, [searchParams]);

  /**
   * На /photos для KZ без выбранного режима показывается экран `DocumentModeSelector`.
   * Считаем это шагом 3 («Выбор режима»), а не первым из photos-flow.
   */
  const effectiveRoute: UploadRoute = useMemo(() => {
    if (detectedRoute === "photos" && isCitizen && mode === null) {
      return "modeSelect";
    }
    return detectedRoute;
  }, [detectedRoute, isCitizen, mode]);

  const { current, total, percent } = getUploadProgress({
    route: effectiveRoute,
    isCitizen,
    mode,
    photoStep,
  });

  return (
    <div
      className={styles.wrap}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={current}
      aria-label={ariaLabel ?? "Document upload progress"}
    >
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
