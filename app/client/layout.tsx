"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  MdMap,
  MdList,
  MdMenu,
  MdAdd,
  MdHeadsetMic,
} from "react-icons/md";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/shared/lib/hooks";
import { selectUser } from "@/entities/auth/session";
import { useVehiclesSubscription } from "@/entities/client/vehicle";
import {
  ClientAppHeaderProvider,
  useClientAppHeader,
} from "@/shared/lib/client-app-header";
import { ClientMapSupports } from "@/widgets/client/map";
import styles from "./layout.module.scss";

function ClientAppHeaderBar() {
  const { title, left, right } = useClientAppHeader();

  return (
    <header className={styles.appHeader}>
      <div className={styles.appHeaderLeft}>
        {left ?? <div className={styles.appHeaderLeftSpacer} aria-hidden />}
      </div>
      <h1 className={styles.appHeaderTitle}>{title}</h1>
      <div className={styles.appHeaderRight}>{right}</div>
    </header>
  );
}

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const t = useTranslations("common");
  const user = useAppSelector(selectUser);
  const unreadNotificationsCount = user?.unreadNotificationsCount ?? 0;
  const menuUnreadDot = unreadNotificationsCount > 0;
  useVehiclesSubscription();

  const [supportOpen, setSupportOpen] = useState(false);

  const isRentalFlow =
    pathname.includes("/before-rental") ||
    pathname.includes("/rental") ||
    pathname.includes("/after-rental") ||
    pathname.includes("/delivery");

  const isMapActive = pathname === "/client/map";
  const isListActive = pathname === "/client/list";
  const isMenuActive = pathname === "/client/menu";
  const isWalletActive = pathname === "/client/wallet";

  return (
    <div className={styles.layout}>
      <ClientAppHeaderProvider>
        {!isRentalFlow && <ClientAppHeaderBar />}

        <main className={styles.content}>{children}</main>

        {!isRentalFlow && (
          <nav className={styles.bottomNav}>
            <Link
              href="/client/map"
              className={`${styles.navItem} ${isMapActive ? styles.navItemActive : ""}`}
              aria-current={isMapActive ? "page" : undefined}
            >
              <MdMap size={24} aria-hidden />
              <span>{t("nav.map")}</span>
            </Link>
            <Link
              href="/client/list"
              className={`${styles.navItem} ${isListActive ? styles.navItemActive : ""}`}
              aria-current={isListActive ? "page" : undefined}
            >
              <MdList size={24} aria-hidden />
              <span>{t("nav.list")}</span>
            </Link>
            <Link
              href="/client/wallet"
              className={`${styles.navItem} ${isWalletActive ? styles.navItemActive : ""}`}
              aria-current={isWalletActive ? "page" : undefined}
            >
              <span className={styles.balanceNavIcon}>
                <MdAdd size={18} aria-hidden />
              </span>
              <span>{t("nav.balance")}</span>
            </Link>
            <button
              type="button"
              className={styles.navItem}
              onClick={() => setSupportOpen(true)}
              aria-label={t("nav.support")}
            >
              <MdHeadsetMic size={24} aria-hidden />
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
                <MdMenu size={24} aria-hidden />
                {menuUnreadDot ? (
                  <span className={styles.navUnreadDot} aria-hidden />
                ) : null}
              </span>
              <span>{t("nav.menu")}</span>
            </Link>
          </nav>
        )}

        {!isRentalFlow && (
          <ClientMapSupports
            open={supportOpen}
            onClose={() => setSupportOpen(false)}
          />
        )}
      </ClientAppHeaderProvider>
    </div>
  );
}
