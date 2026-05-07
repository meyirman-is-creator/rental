"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAppDispatch, useAppSelector } from "@/shared/lib/hooks";
import {
  selectDeliveryItems,
  setDeliveryItems,
  fetchDeliveryItems,
  type DeliveryItem,
} from "@/entities/mechanic/delivery";
import {
  useAcceptDelivery,
  useMarkDelivered,
} from "@/features/mechanic/delivery";
import { useMechanicHeaderTitle } from "@/features/mechanic/shared";
import { MechanicDeliveryList } from "@/widgets/mechanic/delivery";
import styles from "./mechanic-delivery-page.module.scss";

export function MechanicDeliveryPage() {
  const t = useTranslations("mechanicDelivery");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectDeliveryItems);

  const [error, setError] = useState<string | null>(null);
  const { accept, pendingId: acceptPending } = useAcceptDelivery();
  const { markDelivered, pendingId: deliverPending } = useMarkDelivered();
  const pendingId = acceptPending ?? deliverPending;

  useMechanicHeaderTitle(t("title"));

  const handleRetry = useCallback(async () => {
    setError(null);
    try {
      const next = await fetchDeliveryItems();
      dispatch(setDeliveryItems(next));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [dispatch]);

  const handleAccept = useCallback(
    async (item: DeliveryItem) => {
      const ok = await accept(item.id);
      if (ok) await handleRetry();
    },
    [accept, handleRetry],
  );

  const handleMarkDelivered = useCallback(
    async (item: DeliveryItem) => {
      const ok = await markDelivered(item.id);
      if (ok) await handleRetry();
    },
    [markDelivered, handleRetry],
  );

  const handleOpenOnMap = useCallback(() => {
    router.push("/mechanic/map");
  }, [router]);

  return (
    <div className={styles.wrapper}>
      <MechanicDeliveryList
        items={items}
        error={error}
        pendingId={pendingId}
        onAccept={handleAccept}
        onMarkDelivered={handleMarkDelivered}
        onOpenOnMap={handleOpenOnMap}
        onRetry={handleRetry}
      />
    </div>
  );
}
