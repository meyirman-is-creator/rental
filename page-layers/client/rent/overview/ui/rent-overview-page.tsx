"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { RentalNextStep } from "@/entities/client/rent/flow";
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
import { getPhaseSteps } from "@/page-layers/client/rent/flow/model/step-meta";
import styles from "./rent-overview-page.module.scss";

interface Props {
  rentalId: string;
}

export function RentOverviewPage({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("clientRentOverview");
  const tFlow = useTranslations("clientRentFlow");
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

  const { car, tariff, coords, is_owner, next_step } = data;

  // Ключ CTA-подписи. У next_step точки уже совпадают со структурой
  // i18n-словаря (`cta.contract.main`, `cta.photos.before.selfie` и т.д.),
  // так что достаточно склейки. `null` = pipeline пройден, оставляем
  // старую подпись «Начать аренду» как fallback.
  const primaryLabel = t(next_step ? `cta.${next_step}` : "cta.start");

  // Чек-лист before-фазы для футера — те же ключи, что во /flow.
  const progress = next_step
    ? (() => {
        const phaseSteps = getPhaseSteps(next_step);
        return {
          steps: phaseSteps.map((s: RentalNextStep) => ({
            key: s,
            label: tFlow(`phaseLabels.${s.replace(/\./g, "-")}`),
          })),
          currentIndex: Math.max(0, phaseSteps.indexOf(next_step)),
        };
      })()
    : null;

  // Основной договор ещё не подписан ⇔ next_step === "contract.main".
  // Как только клиент прошёл его, откат брони запрещён (см. copy в
  // startSheet.description) — прячем кнопку «Отменить».
  const canCancel = !is_owner && next_step === "contract.main";

  // Диалог-предупреждение «после подписи отменить нельзя» показываем
  // только до подписи основного договора. Дальше pipeline уже
  // необратим — клиент просто продолжает по CTA без модалки.
  const needsStartConfirm = next_step === "contract.main";

  const goToFlow = () => router.push(`/client/rent/${rentalId}/flow`);

  const onPrimary = () => {
    if (needsStartConfirm) {
      setStartOpen(true);
      return;
    }
    goToFlow();
  };

  const onStartConfirm = () => {
    setStartOpen(false);
    goToFlow();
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
          primaryLabel={primaryLabel}
          onPrimary={onPrimary}
          secondaryLabel={canCancel ? t("cta.cancel") : undefined}
          onSecondary={canCancel ? () => setCancelOpen(true) : undefined}
          secondaryDisabled={cancelling}
          progress={progress}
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
