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
import { selectUser } from "@/entities/auth/session";
import {
  selectFleetHasDelivery,
  selectFleetHasInspectionPending,
} from "@/entities/mechanic/vehicle";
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

  const isActive = (path: string) => pathname === path;
  const startsWith = (prefix: string) => pathname.startsWith(prefix);

  return (
    <nav className={styles.bottomNav}>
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
