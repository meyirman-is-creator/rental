"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ContractType } from "@/entities/client/rent/flow";
import {
  applyContractReplacements,
  todayKzDate,
  type ContractCarData,
  type ContractRenterData,
} from "@/shared/contracts";
import styles from "./contract-viewer.module.scss";

export interface ContractViewerProps {
  open: boolean;
  contractType: ContractType;
  title: string;
  onClose: () => void;
  car: ContractCarData | null;
  renter: ContractRenterData | null;
  rentalId: string | null;
  /**
   * i18n-неймспейс для лейблов (`close`, `loading`, `done`). Разный для
   * flow (`clientRentFlow.contract.viewer`) и drive/route-sheet
   * (`clientRentDrive.contract.viewer`) — тексты для этих экранов
   * лежат в разных секциях messages.
   */
  i18nNamespace: string;
}

const STATIC_CONTRACT_FILES: Record<ContractType, string> = {
  rental_main_contract: "rental_main_contract.html",
  appendix_7_1: "acceptance_certificate.html",
  appendix_7_2: "return_certificate.html",
};

export function ContractViewer({
  open,
  contractType,
  title,
  onClose,
  car,
  renter,
  rentalId,
  i18nNamespace,
}: ContractViewerProps) {
  const t = useTranslations(i18nNamespace);
  const [html, setHtml] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const carKey = car?.id ?? null;
  const renterKey = renter?.id ?? null;

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setHtml(null);
    setLoadError(null);
    const file = STATIC_CONTRACT_FILES[contractType];
    fetch(`/docs/html/${file}`, {
      method: "GET",
      headers: { Accept: "text/html" },
      cache: "no-cache",
    })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.text();
      })
      .then((text) => {
        if (!alive) return;
        setHtml(
          applyContractReplacements(text, {
            car,
            renter,
            rentalId,
            date: todayKzDate(),
          }),
        );
      })
      .catch((e: unknown) => {
        if (alive) setLoadError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, contractType, carKey, renterKey, rentalId]);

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
            // Раньше был <iframe srcDoc={html}> — в нативном WebView
            // (Android/iOS) srcdoc с большим HTML договора (десятки
            // тысяч строк inline CSS) не рендерился. Прямая вставка
            // через dangerouslySetInnerHTML работает стабильно
            // (проверено в azv-webview). HTML собирается из public/
            // + applyContractReplacements — источник доверенный.
            <div
              className={styles.frame}
              dangerouslySetInnerHTML={{ __html: html ?? "" }}
            />
          )}
        </div>

        <footer className={styles.footer}>
          <button type="button" className={styles.primary} onClick={onClose}>
            {t("done")}
          </button>
        </footer>
      </div>
    </div>
  );
}
