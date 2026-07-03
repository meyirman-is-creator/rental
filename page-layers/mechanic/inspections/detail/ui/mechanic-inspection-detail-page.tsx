"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import { useMechanicInspectionDetail } from "@/entities/mechanic/inspection/list";
import {
  formatTripDate,
  formatTripTimeRange,
  formatDurationHuman,
} from "@/features/client/my-cars/trip-detail/format-trip";
import { ClientTripPhotoSection } from "@/widgets/client/trips/detail";
import {
  DetailHero,
  DetailRoute,
  DetailContracts,
} from "@/widgets/mechanic/inspections/detail";
import styles from "./mechanic-inspection-detail-page.module.scss";

interface MechanicInspectionDetailPageProps {
  inspectionId: string;
}

export function MechanicInspectionDetailPage({
  inspectionId,
}: MechanicInspectionDetailPageProps) {
  const router = useRouter();
  const t = useTranslations("mechanicInspectionDetail");
  const tCommon = useTranslations("common");
  const { setHeader } = useMechanicAppHeader();

  React.useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.headerBackBtn}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: <ThemeToggle ariaLabel={tCommon("actions.themeToggle")} />,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, tCommon, setHeader, router]);

  const {
    data: detail,
    loading,
    error,
    refetch,
  } = useMechanicInspectionDetail(inspectionId);

  if (loading && !detail) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <p>{t("loading")}</p>
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{t("error")}</p>
          <button
            type="button"
            className={styles.retryBtn}
            onClick={refetch}
          >
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  const startedAt = detail.timing.started_at;
  const finishedAt = detail.timing.finished_at;

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <div className={styles.section}>
          <DetailHero car={detail.car} status={detail.status} />
        </div>

        <div className={styles.section}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>{t("timing.title")}</h3>
            <div className={styles.cardRow}>
              <span className={styles.cardLabel}>{t("timing.date")}</span>
              <span className={styles.cardValue}>
                {formatTripDate(startedAt) || "—"}
              </span>
            </div>
            <div className={styles.cardRow}>
              <span className={styles.cardLabel}>{t("timing.range")}</span>
              <span className={styles.cardValue}>
                {formatTripTimeRange(startedAt, finishedAt) || "—"}
              </span>
            </div>
            <div className={styles.cardRow}>
              <span className={styles.cardLabel}>{t("timing.duration")}</span>
              <span className={styles.cardValue}>
                {detail.timing.duration_minutes > 0
                  ? formatDurationHuman(detail.timing.duration_minutes)
                  : "—"}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <DetailRoute
            inspectionId={inspectionId}
            routePreview={detail.route_preview}
          />
        </div>

        <ClientTripPhotoSection
          title={t("photos.before")}
          photos={detail.photos.mechanic_before}
        />
        <ClientTripPhotoSection
          title={t("photos.after")}
          photos={detail.photos.mechanic_after}
        />

        {detail.comment ? (
          <div className={styles.section}>
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>{t("comment.title")}</h3>
              <p className={styles.commentText}>{detail.comment}</p>
            </div>
          </div>
        ) : null}

        <div className={styles.section}>
          <DetailContracts
            inspectionId={inspectionId}
            items={detail.contracts.items}
          />
        </div>

        {detail.client ? (
          <div className={styles.section}>
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>{t("client.title")}</h3>
              <div className={styles.cardRow}>
                <span className={styles.cardLabel}>{t("client.name")}</span>
                <span className={styles.cardValue}>
                  {[detail.client.first_name, detail.client.last_name]
                    .filter(Boolean)
                    .join(" ") || "—"}
                </span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.cardLabel}>{t("client.phone")}</span>
                <span className={styles.cardValue}>
                  {detail.client.phone_number || "—"}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
