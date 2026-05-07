"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { getImageUrl } from "@/shared/utils/imageUtils";
import type { InspectionItem } from "@/entities/mechanic/inspection";
import styles from "./inspection-detail.module.scss";

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString();
}

export function MechanicInspectionDetail({ item }: { item: InspectionItem }) {
  const t = useTranslations("mechanicInspectionDetail");
  const tList = useTranslations("mechanicInspections");
  const car =
    [item.carPlate, item.carModel].filter(Boolean).join(" · ") || item.id;

  return (
    <div className={styles.wrapper}>
      <section className={styles.section}>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("fields.car")}</span>
          <span className={styles.rowValue}>{car}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("fields.status")}</span>
          <span className={styles.rowValue}>
            {tList(`card.status.${item.status}`)}
          </span>
        </div>
        {item.startedAt ? (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t("fields.started")}</span>
            <span className={styles.rowValue}>
              {formatDate(item.startedAt)}
            </span>
          </div>
        ) : null}
        {item.finishedAt ? (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t("fields.finished")}</span>
            <span className={styles.rowValue}>
              {formatDate(item.finishedAt)}
            </span>
          </div>
        ) : null}
        {item.comment ? (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t("fields.comment")}</span>
            <span className={styles.rowValue}>{item.comment}</span>
          </div>
        ) : null}
      </section>

      <section className={styles.section}>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t("fields.photos")}</span>
        </div>
        {item.photos.length === 0 ? (
          <div className={styles.empty}>—</div>
        ) : (
          <div className={styles.photos}>
            {item.photos.map((p, i) => {
              const src = getImageUrl(p.url);
              if (!src) return null;
              return (
                <div key={`${p.url}-${i}`} className={styles.photo}>
                  <Image
                    src={src}
                    alt={p.label ?? ""}
                    width={240}
                    height={240}
                    className={styles.photoImg}
                    unoptimized
                    sizes="240px"
                  />
                  {p.label ? (
                    <span className={styles.photoLabel}>{p.label}</span>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
