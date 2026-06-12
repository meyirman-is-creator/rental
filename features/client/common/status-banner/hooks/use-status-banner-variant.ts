"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import {
  hasActiveAccess,
  hasAnyGuarantor,
  hasGuarantorButMvdPending,
  isMvdApproved,
  isMvdPending,
} from "@/entities/auth/me";
import { pickVariant } from "../lib/pick-variant";
import type { BannerVariant } from "../lib/types";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Возвращает актуальный вариант баннера для текущего юзера. `null` означает,
 * что баннер рендерить не надо (полный доступ или ничего интересного).
 *
 * В dev режиме параллельно логирует условия, по которым выбирается ветка,
 * чтобы было видно, почему банер виден/спрятан.
 */
export function useStatusBannerVariant(): BannerVariant | null {
  const user = useAppSelector(selectUser);
  const t = useTranslations("common.statusBanner");
  const variant = useMemo(() => pickVariant(user, t), [user, t]);

  if (isDev && typeof window !== "undefined") {
    // eslint-disable-next-line no-console
    console.debug("[status-banner] variant decision", {
      role: user?.role ?? null,
      guarantorsForMeCount: user?.guarantorsForMeCount ?? 0,
      application: user?.application ?? null,
      checks: {
        hasAnyGuarantor: hasAnyGuarantor(user),
        isMvdApproved: isMvdApproved(user),
        isMvdPending: isMvdPending(user),
        hasGuarantorButMvdPending: hasGuarantorButMvdPending(user),
        hasActiveAccess: hasActiveAccess(user),
      },
      variant: variant ? { key: variant.key, tone: variant.tone } : null,
    });
  }

  return variant;
}
