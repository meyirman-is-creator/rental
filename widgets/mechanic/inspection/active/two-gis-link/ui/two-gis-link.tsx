"use client";

import { MdLocationOn } from "react-icons/md";
import styles from "./two-gis-link.module.scss";

interface Props {
  latitude: number;
  longitude: number;
  label: string;
}

// Дубль `.btnSecondary` из vehicle-sheet (кнопка «Открыть в 2ГИС»).
// Тащит на тот же deep-link, что используется в основном fleet-UI.
export function TwoGisLink({ latitude, longitude, label }: Props) {
  const href = `https://2gis.kz/almaty/geo/${longitude},${latitude}`;
  return (
    <div className={styles.wrap}>
      <a
        className={styles.btn}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MdLocationOn size={18} aria-hidden />
        <span>{label}</span>
      </a>
    </div>
  );
}
