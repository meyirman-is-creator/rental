"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Headphones,
  List as ListIcon,
  Map as MapIcon,
  Menu as MenuIcon,
  Car as CarIcon,
  Wallet,
} from "lucide-react";
import { useAppSelector } from "@/shared/lib/hooks";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { selectUser } from "@/entities/auth/session";
import { useRentOverviewData } from "@/entities/client/rent/overview";
import styles from "./client-bottom-nav.module.scss";

interface Props {
  onSupportClick: () => void;
  menuUnreadDot?: boolean;
}

// Клиентский bottom-nav — зеркало MechanicBottomNav, но для активной
// аренды. Если у пользователя есть `user.activeRental` или он сейчас
// на странице `/client/rent/{id}`, первая вкладка превращается в
// круглый аватар с фото машины и ссылку на rent-страницу. Иначе —
// обычная «Карта».
export function ClientBottomNav({ onSupportClick, menuUnreadDot }: Props) {
  const pathname = usePathname();
  const t = useTranslations("common");
  const user = useAppSelector(selectUser);
  const activeRental = user?.activeRental ?? null;

  const isActive = (path: string) => pathname === path;
  const startsWith = (prefix: string) => pathname.startsWith(prefix);

  // Fallback: если /me ещё не отдал activeRental, но мы стоим на
  // /client/rent/{id} — берём id из URL. Это страховка от гонки:
  // пользователь нажал «Забрать машину» → POST /reserve → router.push
  // на /client/rent/{id}, но fetchMe ещё не вернулся.
  const pathRentalId =
    pathname.match(/^\/client\/rent\/([^/?#]+)/)?.[1] ?? null;
  const effectiveRentalId = activeRental?.id ?? pathRentalId;
  const rentHref = effectiveRentalId
    ? `/client/rent/${effectiveRentalId}`
    : null;

  // Подгружаем overview только когда activeRental пустой, но id из path
  // есть — иначе бэк дёргается лишний раз. Уже существующий хук с
  // module-level CACHE из CP6 — повторного GET не будет, если данные
  // уже подтянула страница /rent/[id].
  const needsOverviewFallback = !activeRental && !!pathRentalId;
  const { data: overviewFallback } = useRentOverviewData(
    needsOverviewFallback ? pathRentalId : null,
  );

  const fallbackPhotoUrl = overviewFallback?.car.photos[0] ?? null;
  const fallbackCarName =
    overviewFallback?.car.name || overviewFallback?.car.plate_number || null;

  const rentLabel =
    activeRental?.carName ||
    activeRental?.carPlateNumber ||
    fallbackCarName ||
    t("nav.rent");

  const rentPhotoUrl = getImageUrl(
    activeRental?.carPhotoUrl ?? fallbackPhotoUrl,
  );

  const isMapActive = isActive("/client/vehicles/map");
  const isListActive = isActive("/client/vehicles/list");
  const isWalletActive = isActive("/client/wallet");
  const isMenuActive = startsWith("/client/menu");
  const isRentActive = startsWith("/client/rent");

  return (
    <nav className={styles.bottomNav}>
      {/* 1-я вкладка — всегда «Карта», даже при активной аренде. */}
      <Link
        href="/client/vehicles/map"
        className={`${styles.navItem} ${isMapActive ? styles.navItemActive : ""}`}
        aria-current={isMapActive ? "page" : undefined}
      >
        <MapIcon size={22} strokeWidth={1.8} aria-hidden />
        <span>{t("nav.map")}</span>
      </Link>

      {/* 2-я вкладка: если есть активная аренда — аватар машины со
          ссылкой /client/rent/{id}. Иначе — обычный «Список». */}
      {rentHref ? (
        <Link
          href={rentHref}
          className={`${styles.navItem} ${isRentActive ? styles.navItemActive : ""}`}
          aria-current={isRentActive ? "page" : undefined}
          aria-label={`${t("nav.rent")}: ${rentLabel}`}
        >
          <span
            className={`${styles.navItemIconWrap} ${styles.navRentAvatar}`}
          >
            {rentPhotoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={rentPhotoUrl}
                alt=""
                className={styles.navRentAvatarImg}
              />
            ) : (
              <CarIcon size={18} strokeWidth={2} aria-hidden />
            )}
          </span>
          <span className={styles.navRentLabel}>{rentLabel}</span>
        </Link>
      ) : (
        <Link
          href="/client/vehicles/list"
          className={`${styles.navItem} ${isListActive ? styles.navItemActive : ""}`}
          aria-current={isListActive ? "page" : undefined}
        >
          <ListIcon size={22} strokeWidth={1.8} aria-hidden />
          <span>{t("nav.list")}</span>
        </Link>
      )}

      <Link
        href="/client/wallet"
        className={`${styles.navItem} ${isWalletActive ? styles.navItemActive : ""}`}
        aria-current={isWalletActive ? "page" : undefined}
      >
        <Wallet size={22} strokeWidth={1.8} aria-hidden />
        <span>{t("nav.balance")}</span>
      </Link>

      <button
        type="button"
        className={styles.navItem}
        onClick={onSupportClick}
        aria-label={t("nav.support")}
      >
        <Headphones size={22} strokeWidth={1.8} aria-hidden />
        <span>{t("nav.support")}</span>
      </button>

      <Link
        href="/client/menu"
        className={`${styles.navItem} ${isMenuActive ? styles.navItemActive : ""}`}
        aria-current={isMenuActive ? "page" : undefined}
        aria-label={
          menuUnreadDot
            ? `${t("nav.menu")}, ${t("nav.menuUnreadHint")}`
            : undefined
        }
      >
        <span className={styles.navItemIconWrap}>
          <MenuIcon size={22} strokeWidth={1.8} aria-hidden />
          {menuUnreadDot ? (
            <span className={styles.navUnreadDot} aria-hidden />
          ) : null}
        </span>
        <span>{t("nav.menu")}</span>
      </Link>
    </nav>
  );
}
