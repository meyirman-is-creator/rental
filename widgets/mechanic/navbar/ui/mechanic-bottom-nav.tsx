"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Truck,
  Car,
  Map as MapIcon,
  Headphones,
  Menu as MenuIcon,
} from "lucide-react";
import { useAppSelector } from "@/shared/lib/hooks";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { selectUser } from "@/entities/auth/session";
import {
  selectFleetHasDelivery,
  selectFleetHasInspectionPending,
} from "@/entities/mechanic/vehicle";
import { useInspectionOverviewData } from "@/entities/mechanic/inspection/active/overview";
import styles from "./mechanic-bottom-nav.module.scss";

interface MechanicBottomNavProps {
  onSupportClick: () => void;
}

export function MechanicBottomNav({ onSupportClick }: MechanicBottomNavProps) {
  const pathname = usePathname();
  const t = useTranslations("common");
  const hasDelivery = useAppSelector(selectFleetHasDelivery);
  const hasInspection = useAppSelector(selectFleetHasInspectionPending);
  const user = useAppSelector(selectUser);
  const hasUnreadNotifications = (user?.unreadNotificationsCount ?? 0) > 0;
  const activeInspection = user?.activeInspection ?? null;

  const isActive = (path: string) => pathname === path;
  const startsWith = (prefix: string) => pathname.startsWith(prefix);

  // Если у механика есть активный осмотр — первый пункт превращается
  // в быстрый возврат на overview-карточку `/mechanic/inspection/{id}`:
  // круглый аватар с фото машины + название/номер. Сегмент с id нужен —
  // пошаговый flow живёт на `/{id}/flow`, и оба отрабатываются одним
  // и тем же middleware-allowlist'ом. Иначе показываем обычный пункт
  // «Доставка». Это и шорткат к незавершённому осмотру, и страховка от
  // ситуации, когда механик ушёл через allowlist-пути (профиль, меню,
  // чат) и забыл вернуться.
  //
  // Fallback: если механик уже стоит на `/mechanic/inspection/{id}`, а
  // `user.activeInspection` ещё пустой (стар user-me, гонка после старта
  // осмотра), берём id прямо из URL — иначе на самой странице активного
  // осмотра нижний навбар продолжал бы показывать «Доставка», что
  // выглядит как баг.
  const pathInspectionId =
    pathname.match(/^\/mechanic\/inspection\/([^/?#]+)/)?.[1] ?? null;
  const effectiveInspectionId = activeInspection?.id ?? pathInspectionId;
  const inspectionHref = effectiveInspectionId
    ? `/mechanic/inspection/${effectiveInspectionId}`
    : null;

  // Подгружаем overview только если `user.activeInspection` пустой, но
  // мы знаем id из URL — этот же эндпоинт уже бьёт страница осмотра,
  // ради аватара бэк дёргается повторно только в фоне один раз. Когда
  // me-данные подтянутся, fallback отключается сам собой.
  const needsOverviewFallback = !activeInspection && !!pathInspectionId;
  const { data: overviewFallback } = useInspectionOverviewData(
    needsOverviewFallback ? pathInspectionId : null,
  );

  const fallbackPhotoUrl = overviewFallback?.car.photos[0] ?? null;
  const fallbackCarName =
    overviewFallback?.car.name || overviewFallback?.car.plateNumber || null;

  const inspectionLabel =
    activeInspection?.carName ||
    activeInspection?.carPlateNumber ||
    fallbackCarName ||
    t("mechanic.nav.inspection");
  // Бэк отдаёт либо абсолютный URL, либо относительный `/uploads/...`.
  // Используем общий `getImageUrl` — он же резолвит фото в галереях
  // машин (`shared/utils/imageUtils`) и подставляет правильный MinIO-
  // origin (`NEXT_PUBLIC_MINIO_API`).
  const inspectionPhotoUrl = getImageUrl(
    activeInspection?.carPhotoUrl ?? fallbackPhotoUrl,
  );

  return (
    <nav className={styles.bottomNav}>
      {inspectionHref ? (
        <Link
          href={inspectionHref}
          className={`${styles.navItem} ${startsWith("/mechanic/inspection") ? styles.navItemActive : ""}`}
          aria-current={
            startsWith("/mechanic/inspection") ? "page" : undefined
          }
          aria-label={`${t("mechanic.nav.inspection")}: ${inspectionLabel}`}
        >
          <span
            className={`${styles.navItemIconWrap} ${styles.navInspectionAvatar}`}
          >
            {inspectionPhotoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={inspectionPhotoUrl}
                alt=""
                className={styles.navInspectionAvatarImg}
              />
            ) : (
              <Car size={18} strokeWidth={2} aria-hidden />
            )}
          </span>
          <span className={styles.navInspectionLabel}>{inspectionLabel}</span>
        </Link>
      ) : (
        <Link
          href="/mechanic/vehicles/delivery"
          className={`${styles.navItem} ${startsWith("/mechanic/vehicles/delivery") ? styles.navItemActive : ""}`}
          aria-current={
            startsWith("/mechanic/vehicles/delivery") ? "page" : undefined
          }
          aria-label={
            hasDelivery
              ? `${t("mechanic.nav.delivery")}, ${t("mechanic.nav.deliveryDot")}`
              : undefined
          }
        >
          <span className={styles.navItemIconWrap}>
            <Truck size={22} strokeWidth={1.8} aria-hidden />
            {hasDelivery ? (
              <span className={styles.navUnreadDot} aria-hidden />
            ) : null}
          </span>
          <span>{t("mechanic.nav.delivery")}</span>
        </Link>
      )}

      <Link
        href="/mechanic/vehicles/list"
        className={`${styles.navItem} ${startsWith("/mechanic/vehicles/list") ? styles.navItemActive : ""}`}
        aria-current={
          startsWith("/mechanic/vehicles/list") ? "page" : undefined
        }
        aria-label={
          hasInspection
            ? `${t("mechanic.nav.cars")}, ${t("mechanic.nav.carsDot")}`
            : undefined
        }
      >
        <span className={styles.navItemIconWrap}>
          <Car size={22} strokeWidth={1.8} aria-hidden />
          {hasInspection ? (
            <span className={styles.navUnreadDot} aria-hidden />
          ) : null}
        </span>
        <span>{t("mechanic.nav.cars")}</span>
      </Link>

      <Link
        href="/mechanic/vehicles/map"
        className={`${styles.navItem} ${isActive("/mechanic/vehicles/map") ? styles.navItemActive : ""}`}
        aria-current={isActive("/mechanic/vehicles/map") ? "page" : undefined}
      >
        <MapIcon size={22} strokeWidth={1.8} aria-hidden />
        <span>{t("mechanic.nav.map")}</span>
      </Link>

      <button
        type="button"
        className={styles.navItem}
        onClick={onSupportClick}
        aria-label={t("mechanic.nav.support")}
      >
        <Headphones size={22} strokeWidth={1.8} aria-hidden />
        <span>{t("mechanic.nav.support")}</span>
      </button>

      <Link
        href="/mechanic/menu"
        className={`${styles.navItem} ${isActive("/mechanic/menu") ? styles.navItemActive : ""}`}
        aria-current={isActive("/mechanic/menu") ? "page" : undefined}
      >
        <span className={styles.navItemIconWrap}>
          <MenuIcon size={22} strokeWidth={1.8} aria-hidden />
          {hasUnreadNotifications ? (
            <span className={styles.navUnreadDot} aria-hidden />
          ) : null}
        </span>
        <span>{t("mechanic.nav.menu")}</span>
      </Link>
    </nav>
  );
}
