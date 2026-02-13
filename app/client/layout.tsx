"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { MdMap, MdList } from "react-icons/md";
import styles from "./layout.module.scss";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Determine if we're in rental flow (hide bottom nav)
  const isRentalFlow =
    pathname.includes("/before-rental") ||
    pathname.includes("/rental") ||
    pathname.includes("/after-rental") ||
    pathname.includes("/delivery");

  const isMapActive = pathname === "/client/map";
  const isListActive = pathname === "/client/list";

  return (
    <div className={styles.layout}>
      <main className={styles.content}>{children}</main>

      {!isRentalFlow && (
        <nav className={styles.bottomNav}>
          <Link
            href="/client/map"
            className={`${styles.navItem} ${isMapActive ? styles.navItemActive : ""}`}
            aria-current={isMapActive ? "page" : undefined}
          >
            <MdMap size={24} aria-hidden />
            <span>Карта</span>
          </Link>
          <Link
            href="/client/list"
            className={`${styles.navItem} ${isListActive ? styles.navItemActive : ""}`}
            aria-current={isListActive ? "page" : undefined}
          >
            <MdList size={24} aria-hidden />
            <span>Список</span>
          </Link>
        </nav>
      )}
    </div>
  );
}
