"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Bell, BellRing } from "lucide-react";
import type { Car } from "@/entities/client/vehicle";
import { useCarSubscriptionToggle } from "../model";
import styles from "./subscribe-notify-button.module.scss";

interface SubscribeNotifyButtonProps {
  car: Car;
}

/**
 * Кнопка «Напомнить, когда освободится» на карточке машины.
 * Клик по кнопке НЕ должен пробрасываться в родительский onClick карточки
 * (не хотим одновременно открывать booking-модалку), поэтому `stopPropagation`
 * на всех событиях. Неавторизованный юзер отправляется на `/auth`.
 */
export function SubscribeNotifyButton({ car }: SubscribeNotifyButtonProps) {
  const t = useTranslations("clientList.card");
  const router = useRouter();
  const isSubscribed = Boolean(car.is_subscribed);
  const { toggle, pending } = useCarSubscriptionToggle(car.id);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (pending) return;
    const result = await toggle(isSubscribed);
    if (result === "unauthenticated") {
      router.push("/auth");
    }
  };

  const label = isSubscribed
    ? t("notifyMeSubscribed")
    : t("notifyMe");

  return (
    <button
      type="button"
      className={`${styles.button} ${isSubscribed ? styles.buttonSubscribed : ""}`}
      onClick={handleClick}
      onPointerDown={(e) => e.stopPropagation()}
      disabled={pending}
      aria-pressed={isSubscribed}
      aria-label={label}
    >
      {isSubscribed ? (
        <BellRing size={16} strokeWidth={1.9} className={styles.icon} aria-hidden />
      ) : (
        <Bell size={16} strokeWidth={1.9} className={styles.icon} aria-hidden />
      )}
      <span className={styles.label}>{label}</span>
    </button>
  );
}
