"use client";

import React, { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  Car as CarIcon,
  CheckCircle2,
  CircleDashed,
  Download,
  Eye,
  FileText,
  MapPin,
} from "lucide-react";
import { useMechanicAppHeader } from "@/shared/lib/mechanic-app-header";
import { ThemeToggle } from "@/widgets/shared/theme-toggle";
import {
  downloadMechanicInspectionContract,
  useMechanicInspectionDetail,
  useMechanicInspectionRoute,
  type MechanicInspectionContractInfo,
  type MechanicInspectionStatus,
} from "@/entities/mechanic/inspection/detail";
import type {
  ClientTripDetailRoutePreview,
  ClientTripRouteCoordinate,
} from "@/entities/client/trip/detail";
import {
  formatTripDate,
  formatTripTimeRange,
  formatDurationHuman,
} from "@/features/client/my-cars/trip-detail/format-trip";
import { ClientTripPhotoSection } from "@/widgets/client/trips/detail";
import {
  MechanicDocumentViewer,
  inspectionContractSource,
  type MechanicDocumentSource,
} from "@/features/mechanic/terms/shared";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./mechanic-inspection-detail-page.module.scss";

const MapCanvas = dynamic(
  () =>
    import(
      "@/widgets/client/trips/detail/trip-map/ui/client-trip-map-canvas"
    ).then((m) => m.ClientTripMapCanvas),
  {
    ssr: false,
    loading: () => <div className={styles.mapCanvas} aria-hidden />,
  },
);

interface MechanicInspectionDetailPageProps {
  inspectionId: string;
}

function statusClassName(status: MechanicInspectionStatus): string {
  switch (status) {
    case "COMPLETED":
      return styles.statusCompleted;
    case "IN_PROGRESS":
      return styles.statusInProgress;
    case "PENDING":
      return styles.statusPending;
    case "CANCELLED":
      return styles.statusCancelled;
    default:
      return "";
  }
}

export function MechanicInspectionDetailPage({
  inspectionId,
}: MechanicInspectionDetailPageProps) {
  const router = useRouter();
  const t = useTranslations("mechanicInspectionDetail");
  const tStatus = useTranslations("mechanicInspections.card.status");
  const tCommon = useTranslations("common");
  const { setHeader } = useMechanicAppHeader();

  const mapboxAccessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";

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

  const {
    route,
    loading: routeLoading,
    error: routeError,
    load: loadRoute,
  } = useMechanicInspectionRoute(inspectionId);

  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [downloadingType, setDownloadingType] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [openContract, setOpenContract] =
    useState<MechanicInspectionContractInfo | null>(null);

  const handleDownloadContract = useCallback(
    async (contract: MechanicInspectionContractInfo) => {
      if (!detail) return;
      setDownloadError(null);
      setDownloadingType(contract.contract_type);
      try {
        await downloadMechanicInspectionContract(
          detail.id,
          contract.contract_type,
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setDownloadError(msg);
      } finally {
        setDownloadingType(null);
      }
    },
    [detail],
  );

  const handleOpenContract = useCallback(
    (contract: MechanicInspectionContractInfo) => {
      if (!detail) return;
      if (!contract.can_download) return;
      setOpenContract(contract);
    },
    [detail],
  );

  const openContractSource = useMemo<MechanicDocumentSource | null>(() => {
    if (!detail || !openContract) return null;
    return inspectionContractSource(detail.id, openContract.contract_type);
  }, [detail, openContract]);

  const photoUrl = useMemo(
    () =>
      detail?.car.cover_photo ? getImageUrl(detail.car.cover_photo) : null,
    [detail?.car.cover_photo],
  );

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
  const dayCount = route?.days.length ?? 0;
  const safeDayIndex = Math.min(selectedDayIndex, Math.max(0, dayCount - 1));
  const dayCoordinates =
    (route?.days[safeDayIndex]?.coordinates ?? null) as
      | ClientTripRouteCoordinate[]
      | null;
  const previewForCanvas: ClientTripDetailRoutePreview = {
    start_latitude: detail.route_preview.start_latitude,
    start_longitude: detail.route_preview.start_longitude,
    end_latitude: detail.route_preview.end_latitude,
    end_longitude: detail.route_preview.end_longitude,
    duration_over_24h: detail.route_preview.duration_over_24h,
    has_route: detail.route_preview.has_route,
  };

  const routeLoaded = !!route;
  const routeUnavailable =
    !detail.route_preview.has_route ||
    (routeLoaded && route?.available === false);

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <div className={styles.section}>
          <div className={styles.hero}>
            <div className={styles.heroPhotoWrap}>
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={detail.car.name}
                  className={styles.heroPhoto}
                />
              ) : (
                <div className={styles.heroPhotoPlaceholder}>
                  <CarIcon size={44} strokeWidth={1.4} aria-hidden />
                </div>
              )}
              <div className={styles.heroPhotoOverlay} aria-hidden />
              <span className={styles.heroEyebrow}>{t("eyebrow")}</span>
              <span
                className={`${styles.heroStatus} ${statusClassName(detail.status)}`}
              >
                {tStatus(detail.status)}
              </span>
            </div>
            <div className={styles.heroBody}>
              <div className={styles.heroTitleRow}>
                <h2 className={styles.heroTitle}>
                  {detail.car.name || t("unknownCar")}
                </h2>
                {detail.car.plate_number ? (
                  <span className={styles.heroPlate}>
                    {detail.car.plate_number}
                  </span>
                ) : null}
              </div>
              {(detail.car.year ||
                detail.car.color ||
                detail.car.body_type) && (
                <div className={styles.heroMetaRow}>
                  {detail.car.year ? (
                    <span className={styles.heroChip}>{detail.car.year}</span>
                  ) : null}
                  {detail.car.body_type ? (
                    <span className={styles.heroChip}>
                      {detail.car.body_type}
                    </span>
                  ) : null}
                  {detail.car.color ? (
                    <span className={styles.heroChip}>{detail.car.color}</span>
                  ) : null}
                </div>
              )}
            </div>
          </div>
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
          <div className={styles.mapCard}>
            <div className={styles.mapHeader}>
              <h3 className={styles.mapTitle}>
                <MapPin
                  size={14}
                  strokeWidth={2}
                  aria-hidden
                  style={{ verticalAlign: "-2px", marginRight: 6 }}
                />
                {t("route.title")}
              </h3>
              {detail.route_preview.has_route && !routeLoaded ? (
                <button
                  type="button"
                  className={styles.mapLoadBtn}
                  onClick={loadRoute}
                  disabled={routeLoading}
                >
                  {routeLoading ? t("route.loading") : t("route.load")}
                </button>
              ) : null}
            </div>

            <div className={styles.mapBody}>
              {routeUnavailable ? (
                <div className={styles.mapPlaceholder}>
                  <MapPin size={28} strokeWidth={1.6} aria-hidden />
                  <p className={styles.mapPlaceholderText}>
                    {routeError
                      ? t("route.errorMessage")
                      : t("route.unavailable")}
                  </p>
                </div>
              ) : !routeLoaded ? (
                <div className={styles.mapPlaceholder}>
                  <MapPin size={28} strokeWidth={1.6} aria-hidden />
                  <p className={styles.mapPlaceholderText}>
                    {routeLoading ? t("route.loading") : t("route.hint")}
                  </p>
                </div>
              ) : (
                <div className={styles.mapCanvasWrap}>
                  <MapCanvas
                    preview={previewForCanvas}
                    dayCoordinates={dayCoordinates}
                    mapboxAccessToken={mapboxAccessToken}
                    className={styles.mapCanvas}
                  />
                </div>
              )}
            </div>

            {routeLoaded && dayCount > 1 ? (
              <div className={styles.mapDayTabs}>
                {route?.days.map((day, idx) => {
                  const active = idx === safeDayIndex;
                  const classes = [styles.mapDayChip];
                  if (active) classes.push(styles.mapDayChipActive);
                  return (
                    <button
                      key={day.day_index}
                      type="button"
                      className={classes.join(" ")}
                      onClick={() => setSelectedDayIndex(idx)}
                    >
                      {t("route.day", { index: day.day_index })}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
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
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>{t("contracts.title")}</h3>
            <div className={styles.contractList}>
              {detail.contracts.items.map((contract) => {
                const isDownloading =
                  downloadingType === contract.contract_type;
                const clickable = contract.can_download;
                return (
                  <div
                    key={contract.contract_type}
                    className={`${styles.contractItem} ${clickable ? styles.contractItemClickable : ""}`}
                    role={clickable ? "button" : undefined}
                    tabIndex={clickable ? 0 : -1}
                    aria-label={
                      clickable
                        ? `${t("contracts.openAria")} · ${contract.title}`
                        : undefined
                    }
                    aria-disabled={!clickable || undefined}
                    onClick={() => {
                      if (!clickable) return;
                      handleOpenContract(contract);
                    }}
                    onKeyDown={(e) => {
                      if (!clickable) return;
                      if (e.key !== "Enter" && e.key !== " ") return;
                      e.preventDefault();
                      handleOpenContract(contract);
                    }}
                  >
                    <span className={styles.contractIcon} aria-hidden>
                      <FileText size={20} strokeWidth={1.8} />
                    </span>
                    <span className={styles.contractBody}>
                      <span className={styles.contractTitleRow}>
                        <span className={styles.contractTitle}>
                          {contract.title}
                        </span>
                        {contract.signed ? (
                          <span
                            className={`${styles.contractStatusPill} ${styles.contractStatusPillSigned}`}
                          >
                            <CheckCircle2
                              size={11}
                              strokeWidth={2.4}
                              aria-hidden
                            />
                            {t("contracts.signed")}
                          </span>
                        ) : (
                          <span
                            className={`${styles.contractStatusPill} ${styles.contractStatusPillUnsigned}`}
                          >
                            <CircleDashed
                              size={11}
                              strokeWidth={2.4}
                              aria-hidden
                            />
                            {t("contracts.unsigned")}
                          </span>
                        )}
                      </span>
                      <span className={styles.contractMeta}>
                        {contract.signed && contract.signed_at
                          ? formatTripDate(contract.signed_at)
                          : clickable
                            ? t("contracts.tapToView")
                            : t("contracts.unavailable")}
                      </span>
                    </span>
                    <span className={styles.contractActions}>
                      <button
                        type="button"
                        aria-label={t("contracts.view")}
                        title={t("contracts.view")}
                        className={`${styles.contractActionBtn} ${styles.contractActionBtnView} ${
                          !clickable ? styles.contractActionBtnDisabled : ""
                        }`}
                        disabled={!clickable}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!clickable) return;
                          handleOpenContract(contract);
                        }}
                      >
                        <Eye size={16} strokeWidth={2} aria-hidden />
                      </button>
                      <button
                        type="button"
                        aria-label={t("contracts.download")}
                        title={t("contracts.download")}
                        className={`${styles.contractActionBtn} ${styles.contractActionBtnDownload} ${
                          !clickable || isDownloading
                            ? styles.contractActionBtnDisabled
                            : ""
                        }`}
                        disabled={!clickable || isDownloading}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!clickable || isDownloading) return;
                          void handleDownloadContract(contract);
                        }}
                      >
                        <Download size={16} strokeWidth={2} aria-hidden />
                      </button>
                    </span>
                  </div>
                );
              })}
            </div>
            {downloadError ? (
              <p className={styles.commentText} style={{ marginTop: 10 }}>
                {t("contracts.downloadError")}: {downloadError}
              </p>
            ) : null}
          </div>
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

      <MechanicDocumentViewer
        open={openContract != null}
        title={openContract?.title ?? ""}
        source={openContractSource}
        onClose={() => setOpenContract(null)}
      />
    </div>
  );
}
