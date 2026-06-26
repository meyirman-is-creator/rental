"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import { useCancelRent } from "@/features/client/rent/overview/cancel/hooks/use-cancel";
import {
  ActionFooter,
  CarInfoHeader,
  CarPhotoSlider,
  ConfirmDialog,
  OverviewSkeleton,
  TariffInfoCard,
  TwoGisLink,
} from "@/widgets/client/rent/overview";
import styles from "./rent-overview-page.module.scss";

interface Props {
  rentalId: string;
}

export function RentOverviewPage({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("clientRentOverview");
  const { data, loading, error } = useRentOverviewData(rentalId);
  const { run: cancel, pending: cancelling } = useCancelRent(rentalId);

  const [startOpen, setStartOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  if (loading && !data) {
    return (
      <div className={styles.page}>
        <main className={styles.main}>
          <OverviewSkeleton />
        </main>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className={styles.loader}>
        <p>{t("loadError")}</p>
        <p className={styles.err}>{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const { car, tariff, coords, is_owner } = data;

  const onStartConfirm = () => {
    setStartOpen(false);
    router.push(`/client/rent/${rentalId}/flow`);
  };

  const onCancelConfirm = async () => {
    setCancelOpen(false);
    await cancel();
    router.replace("/client/vehicles");
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <CarPhotoSlider photos={car.photos} alt={car.name} />

        <CarInfoHeader
          name={car.name}
          plateNumber={car.plate_number}
          status={data.status}
          fuelLevel={car.fuel_level}
          openPrice={car.prices?.open_fee ?? tariff.open_fee}
          waitingStartedAt={data.reserved_at ?? data.started_at}
          walletBalance={data.money?.wallet_balance ?? null}
        />

        <TariffInfoCard
          tariffType={tariff.type}
          duration={tariff.duration}
          basePrice={tariff.base_price}
          openFee={tariff.open_fee}
          deliveryFee={tariff.delivery_fee}
        />

        {coords ? (
          <TwoGisLink
            latitude={coords.latitude}
            longitude={coords.longitude}
            label={t("openIn2gis")}
          />
        ) : null}
      </main>

      <div className={styles.stickyFooter}>
        <ActionFooter
          primaryLabel={t("cta.start")}
          onPrimary={() => setStartOpen(true)}
          secondaryLabel={is_owner ? undefined : t("cta.cancel")}
          onSecondary={is_owner ? undefined : () => setCancelOpen(true)}
          secondaryDisabled={cancelling}
        />
      </div>

      <ConfirmDialog
        open={startOpen}
        title={t("startSheet.title")}
        description={t("startSheet.description")}
        confirmLabel={t("startSheet.confirm")}
        cancelLabel={t("startSheet.cancel")}
        onConfirm={onStartConfirm}
        onCancel={() => setStartOpen(false)}
        variant="primary"
      />

      <ConfirmDialog
        open={cancelOpen}
        title={t("cancelSheet.title")}
        description={t("cancelSheet.description")}
        confirmLabel={t("cancelSheet.confirm")}
        cancelLabel={t("cancelSheet.cancel")}
        onConfirm={onCancelConfirm}
        onCancel={() => setCancelOpen(false)}
        variant="danger"
        busy={cancelling}
      />
    </div>
  );
}
