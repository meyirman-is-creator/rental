"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  getContractHtml,
  type ContractType,
} from "@/entities/mechanic/inspection/v2";
import styles from "./contract-viewer.module.scss";

export interface ContractViewerProps {
  open: boolean;
  rentalId: string;
  contractType: ContractType;
  title: string;
  onClose: () => void;
  onSubmit: () => void | Promise<void>;
  submitting?: boolean;
}

// Модал-просмотрщик договора. Тащит HTML с бэка
// (GET /api/v2/mechanic-inspections/{id}/contracts/{type}) и кидает в
// <iframe srcDoc>. Чекбокс «Согласен» + кнопка «Подписать» — внутри
// модала. Снаружи (в ContractStep) — только триггер «Открыть договор».
export function ContractViewer({
  open,
  rentalId,
  contractType,
  title,
  onClose,
  onSubmit,
  submitting,
}: ContractViewerProps) {
  const t = useTranslations("mechanicInspectionFlow.contract.viewer");
  const [html, setHtml] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setHtml(null);
    setLoadError(null);
    setAgreed(false);
    getContractHtml(rentalId, contractType)
      .then((text) => {
        if (alive) setHtml(text);
      })
      .catch((e: unknown) => {
        if (alive)
          setLoadError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      alive = false;
    };
  }, [open, rentalId, contractType]);

  if (!open) return null;

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={styles.sheet}>
        <header className={styles.head}>
          <h2 className={styles.title}>{title}</h2>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label={t("close")}
          >
            <X size={20} aria-hidden />
          </button>
        </header>

        <div className={styles.body}>
          {html === null && !loadError ? (
            <div className={styles.placeholder}>{t("loading")}</div>
          ) : loadError ? (
            <div className={styles.err}>{loadError}</div>
          ) : (
            <iframe
              className={styles.frame}
              title={title}
              sandbox=""
              srcDoc={html ?? ""}
            />
          )}
        </div>

        <footer className={styles.footer}>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              disabled={html === null || Boolean(loadError)}
            />
            <span>{t("agree")}</span>
          </label>
          <button
            type="button"
            className={styles.primary}
            onClick={() => void onSubmit()}
            disabled={!agreed || submitting}
          >
            {submitting ? "…" : t("sign")}
          </button>
        </footer>
      </div>
    </div>
  );
}
