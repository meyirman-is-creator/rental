"use client";

import { useState } from "react";
import { FileText, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import type { RentRoute } from "@/entities/client/rent/drive";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import { ContractViewer } from "@/features/client/rent/shared/contract-viewer";
import type {
  ContractCarData,
  ContractRenterData,
} from "@/shared/contracts";
import styles from "./route-sheet.module.scss";

interface Props {
  route: RentRoute | null;
  rentalId: string;
  startedAt: string | null;
  signedReturnAct?: boolean;
}

export function RouteSheet({ route, rentalId, signedReturnAct = false }: Props) {
  const t = useTranslations("clientRentDrive.route");
  const [viewerOpen, setViewerOpen] = useState(false);
  const { data: overview } = useRentOverviewData(rentalId);
  const user = useAppSelector(selectUser);

  const pointsCount = route?.points.length ?? 0;
  const live = pointsCount > 0;
  const contractType = signedReturnAct ? "appendix_7_2" : "appendix_7_1";
  const openLabel = signedReturnAct ? t("openActReturn") : t("openAct");
  const viewerTitle = signedReturnAct ? t("actReturnTitle") : t("actTitle");

  const car: ContractCarData | null = overview?.car
    ? {
        id: overview.car.id,
        name: overview.car.name,
        plateNumber: overview.car.plate_number,
        year: overview.car.year,
        bodyType: overview.car.body_type,
        vin: overview.car.vin,
        color: overview.car.color,
        insurancePolicyNumber: overview.car.insurance_policy_number,
      }
    : null;

  const renter: ContractRenterData | null = user
    ? {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        middleName: user.middleName,
        phoneNumber: user.phone,
        digitalSignature: user.digitalSignature,
      }
    : null;

  return (
    <section className={styles.card} aria-label={t("title")}>
      <header className={styles.head}>
        <div className={styles.titleRow}>
          <span className={styles.iconWrap} aria-hidden>
            <MapPin size={16} />
          </span>
          <div className={styles.titleText}>
            <span className={styles.subtitle}>{t("subtitle")}</span>
            <h3 className={styles.title}>{t("title")}</h3>
          </div>
        </div>
        <span
          className={`${styles.pill} ${live ? styles.pillLive : styles.pillEmpty}`}
        >
          {live ? t("statusLive") : t("statusEmpty")}
        </span>
      </header>

      <button
        type="button"
        className={styles.openAct}
        onClick={() => setViewerOpen(true)}
      >
        <FileText size={18} aria-hidden />
        <span>{openLabel}</span>
      </button>

      <ContractViewer
        open={viewerOpen}
        contractType={contractType}
        title={viewerTitle}
        onClose={() => setViewerOpen(false)}
        car={car}
        renter={renter}
        rentalId={rentalId}
        i18nNamespace="clientRentDrive.contract.viewer"
      />
    </section>
  );
}
