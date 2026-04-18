"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  MdMap,
  MdList,
  MdMenu,
  MdNotifications,
  MdAdd,
} from "react-icons/md";
import { useTranslations } from "next-intl";
import { useVehiclesSubscription } from "@/entities/client";
import {
  ClientAppHeaderProvider,
  useClientAppHeader,
} from "@/shared/lib/client-app-header";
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
  useVehiclesSubscription();

  const notificationCount = 0;

  const isRentalFlow =
    pathname.includes("/before-rental") ||
    pathname.includes("/rental") ||
    pathname.includes("/after-rental") ||
    pathname.includes("/delivery");

  const isMapActive = pathname === "/client/map";
  const isListActive = pathname === "/client/list";
  const isMenuActive = pathname === "/client/menu";
  const isTopUpActive = pathname === "/client/top-up";
  const isNotificationsActive = pathname === "/client/notifications";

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
              href="/client/top-up"
              className={`${styles.navItem} ${isTopUpActive ? styles.navItemActive : ""}`}
              aria-current={isTopUpActive ? "page" : undefined}
            >
              <span className={styles.balanceNavIcon}>
                <MdAdd size={18} aria-hidden />
              </span>
              <span>{t("nav.balance")}</span>
            </Link>
            <Link
              href="/client/notifications"
              className={`${styles.navItem} ${isNotificationsActive ? styles.navItemActive : ""}`}
              aria-current={isNotificationsActive ? "page" : undefined}
            >
              <span className={styles.navIconWrap}>
                <MdNotifications size={24} aria-hidden />
                {notificationCount > 0 && (
                  <span className={styles.badge}>
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </span>
                )}
              </span>
              <span>{t("nav.notifications")}</span>
            </Link>
            <Link
              href="/client/menu"
              className={`${styles.navItem} ${isMenuActive ? styles.navItemActive : ""}`}
              aria-current={isMenuActive ? "page" : undefined}
            >
              <MdMenu size={24} aria-hidden />
              <span>{t("nav.menu")}</span>
            </Link>
          </nav>
        )}
      </ClientAppHeaderProvider>
    </div>
  );
}
