"use client";

import { useTranslations } from "next-intl";
import type { FleetInspection } from "@/entities/mechanic/vehicle";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { CallButton } from "@/features/mechanic/vehicles/map";
import styles from "./inspection-block.module.scss";

interface Props {
  inspection: FleetInspection;
  inspectorPhone?: string | null;
}

function formatStartedAt(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString();
}

export function InspectionBlock({ inspection, inspectorPhone }: Props) {
  const t = useTranslations("mechanicVehiclesFleet.inspection");

  const startedAt = formatStartedAt(inspection.startedAt);
  const hasInspector = Boolean(inspection.inspectorId);

  return (
    <section className={styles.block} aria-label={t("title")}>
      <h3 className={styles.title}>{t("title")}</h3>

      <div className={styles.row}>
        <span className={styles.rowLabel}>{t("inspector")}</span>
        {hasInspector ? (
          <span className={styles.rowValue}>
            {inspection.inspectorName ?? "—"}
          </span>
        ) : (
          <span className={`${styles.rowValue} ${styles.muted}`}>
            {t("noInspector")}
          </span>
        )}
      </div>

      {inspectorPhone ? (
        <div className={styles.row}>
          <span className={styles.rowLabel}>&nbsp;</span>
          <CallButton phoneNumber={inspectorPhone} />
        </div>
      ) : null}

      {startedAt ? (
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("startedAt")}</span>
          <span className={styles.rowValue}>{startedAt}</span>
        </div>
      ) : null}

      {inspection.comment ? (
        <div className={styles.comment}>{inspection.comment}</div>
      ) : null}

      {inspection.photosBefore.length > 0 ? (
        <div>
          <p className={styles.photosTitle}>{t("photosBefore")}</p>
          <div className={styles.photosScroll}>
            {inspection.photosBefore.map((url, i) => (
              <div key={`${url}-${i}`} className={styles.thumb}>
                <img
                  src={getImageUrl(url) ?? url}
                  alt=""
                  className={styles.thumbImg}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {inspection.photosAfter.length > 0 ? (
        <div>
          <p className={styles.photosTitle}>{t("photosAfter")}</p>
          <div className={styles.photosScroll}>
            {inspection.photosAfter.map((url, i) => (
              <div key={`${url}-${i}`} className={styles.thumb}>
                <img
                  src={getImageUrl(url) ?? url}
                  alt=""
                  className={styles.thumbImg}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
