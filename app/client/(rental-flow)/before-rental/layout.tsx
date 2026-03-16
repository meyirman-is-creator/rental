"use client";

import { RentalStageProgress } from "@/widgets/rental/rental-stage-progress";
import styles from "./layout.module.scss";

export default function BeforeRentalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={styles.wrapper}>
      <RentalStageProgress />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
