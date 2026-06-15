"use client";

import { useTranslations } from "next-intl";
import type { InspectionChecklist } from "@/entities/mechanic/inspection/flow";
import styles from "./checklist.module.scss";

interface Row {
  key: keyof InspectionChecklist;
  kind: "flag" | "count";
}

const ROWS: Row[] = [
  { key: "contract_main", kind: "flag" },
  { key: "before_selfie", kind: "count" },
  { key: "before_exterior", kind: "count" },
  { key: "before_interior", kind: "count" },
  { key: "contract_handover", kind: "flag" },
  { key: "after_selfie", kind: "count" },
  { key: "after_interior", kind: "count" },
  { key: "after_exterior", kind: "count" },
  { key: "contract_return", kind: "flag" },
];

export function Checklist({ data }: { data: InspectionChecklist }) {
  const t = useTranslations("mechanicInspectionFlow.checklist");
  return (
    <ul className={styles.list}>
      {ROWS.map((r) => {
        const entry = data[r.key];
        const ok = entry.ok;
        const right =
          r.kind === "count" && "have" in entry
            ? `${entry.have} / ${entry.need}`
            : ok
              ? t("ready")
              : t("notSigned");
        return (
          <li key={r.key} className={styles.item}>
            <span
              className={`${styles.dot} ${ok ? styles.dotOk : styles.dotIdle}`}
            />
            <span className={styles.label}>{t(r.key)}</span>
            <span className={`${styles.right} ${ok ? styles.rightOk : ""}`}>
              {right}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
