"use client";

import styles from "./layout.module.scss";

export default function AfterRentalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={styles.wrapper}>{children}</div>;
}
