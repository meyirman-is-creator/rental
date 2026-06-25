"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import { useCancelRent } from "@/features/client/rent/overview/cancel/hooks/use-cancel";
import styles from "./rent-overview-page.module.scss";

interface Props {
  rentalId: string;
}

// Карточка резерва (status=RESERVED). Минимум: фото машины, имя/номер,
// тариф, аванс, баланс, два CTA — «Забрать машину» (push /flow) и
// «Отменить» (POST /cancel + редирект). Деньги-блок и MoneyPreviewCard
// добавятся в CP11 — здесь только базовая разметка.
export function RentOverviewPage({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("clientRentOverview");
  const { data, refetch } = useRentOverviewData(rentalId);
  const { run: cancel, pending: cancelling } = useCancelRent(rentalId);

  if (!data) return null;

  const onStart = () => router.push(`/client/rent/${rentalId}/flow`);
  const onCancel = async () => {
    if (!window.confirm(t("cancelSheet.confirm"))) return;
    await cancel();
    router.replace("/client/vehicles");
  };

  const { car, tariff, money, is_owner } = data;
  const photo = car.photos[0] ?? null;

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

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>{t("tariff.title")}</h2>
          <dl className={styles.dl}>
            <div className={styles.row}>
              <dt>{t(`tariff.type.${tariff.type}`)}</dt>
              <dd>{tariff.duration ?? "—"}</dd>
            </div>
            {tariff.base_price > 0 && (
              <div className={styles.row}>
                <dt>{t("tariff.basePrice")}</dt>
                <dd>{tariff.base_price.toLocaleString()} ₸</dd>
              </div>
            )}
            {tariff.open_fee > 0 && (
              <div className={styles.row}>
                <dt>{t("tariff.openFee")}</dt>
                <dd>{tariff.open_fee.toLocaleString()} ₸</dd>
              </div>
            )}
          </dl>
        </section>

        {!is_owner && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>{t("money.title")}</h2>
            <dl className={styles.dl}>
              <div className={styles.row}>
                <dt>{t("money.walletBalance")}</dt>
                <dd>{money.wallet_balance.toLocaleString()} ₸</dd>
              </div>
              <div className={styles.row}>
                <dt>{t("money.bonusBalance")}</dt>
                <dd>{money.bonus_balance.toLocaleString()} ₸</dd>
              </div>
            </dl>
          </section>
        )}
      </main>

      <footer className={styles.footer}>
        <button
          type="button"
          className={styles.secondary}
          onClick={onCancel}
          disabled={cancelling}
        >
          {t("cta.cancel")}
        </button>
        <button type="button" className={styles.primary} onClick={onStart}>
          {t("cta.start")}
        </button>
      </footer>
    </div>
  );
}
