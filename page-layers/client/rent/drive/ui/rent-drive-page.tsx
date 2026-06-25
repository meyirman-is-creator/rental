"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import { useStartReturn } from "@/features/client/rent/drive/start-return/hooks/use-start-return";
import { useRentTelemetry } from "@/features/client/rent/drive/telemetry/hooks/use-rent-telemetry";
import { useRentRoute } from "@/features/client/rent/drive/route/hooks/use-rent-route";
import { MoneyBreakdown } from "@/widgets/client/rent/drive/money-breakdown/ui/money-breakdown";
import { BalanceCard } from "@/widgets/client/rent/drive/balance-card/ui/balance-card";
import { ExtendSheet } from "@/widgets/client/rent/drive/extend-sheet/ui/extend-sheet";
import { KeyRemoteCard } from "@/widgets/client/rent/drive/key-remote-card/ui/key-remote-card";
import { VehicleStateCard } from "@/widgets/client/rent/drive/vehicle-state-card/ui/vehicle-state-card";
import { RouteSheet } from "@/widgets/client/rent/drive/route-sheet/ui/route-sheet";
import styles from "./rent-drive-page.module.scss";

interface Props {
  rentalId: string;
}

// Drive — пульт во время езды (status=IN_USE && return_started_at IS NULL).
// CP11: добавлены MoneyBreakdown, BalanceCard, ExtendSheet (для days-тарифа).
// Пульт замков/ключа (KeyRemoteCard), маршрут (RouteSheet) и телеметрия —
// следующая итерация, после CP2b (бэк endpoints).
export function RentDrivePage({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("clientRentDrive");
  const { data } = useRentOverviewData(rentalId);
  const { run: startRet, pending: returning } = useStartReturn(rentalId);
  const { data: telemetry } = useRentTelemetry(rentalId);
  const { data: route } = useRentRoute(rentalId);
  const [extendOpen, setExtendOpen] = useState(false);

  if (!data) return null;

  const onReturn = async () => {
    await startRet();
    router.push(`/client/rent/${rentalId}/flow`);
  };

  const { car, money, is_owner, started_at, tariff } = data;
  const photo = car.photos[0] ?? null;
  const canExtend = !is_owner && tariff.type === "days";

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        {photo && (
          <div className={styles.photo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={car.name} className={styles.photoImg} />
          </div>
        )}

        <header className={styles.header}>
          <h1 className={styles.title}>{car.name}</h1>
          {car.plate_number && (
            <span className={styles.plate}>{car.plate_number}</span>
          )}
        </header>

        {started_at && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>{t("timer.title")}</h2>
            <p className={styles.bigValue}>
              {new Date(started_at).toLocaleString()}
            </p>
            {canExtend && (
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setExtendOpen(true)}
              >
                {t("extend.cta")}
              </button>
            )}
          </section>
        )}

        <KeyRemoteCard rentalId={rentalId} telemetry={telemetry} />
        <RouteSheet route={route} />
        <VehicleStateCard telemetry={telemetry} />
        {!is_owner && <MoneyBreakdown money={money} />}
        {!is_owner && <BalanceCard money={money} />}
      </main>

      <footer className={styles.footer}>
        <button
          type="button"
          className={styles.primary}
          onClick={onReturn}
          disabled={returning}
        >
          {t("returnCta")}
        </button>
      </footer>

      <ExtendSheet
        rentalId={rentalId}
        open={extendOpen}
        onClose={() => setExtendOpen(false)}
      />
    </div>
  );
}
