"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ContractType } from "@/entities/mechanic/inspection/flow";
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
  /**
   * Данные машины из overview-эндпоинта для пре-филла HTML-шаблона
   * договоров «Акт приёма-передачи» / «Акт возврата». null до подгрузки —
   * договор всё равно покажется, плейсхолдеры останутся пустыми
   * (лучше, чем не показывать договор вообще).
   */
  car: ContractCarData | null;
  /** Данные арендатора из overview (`last_renter`) — для `${full_name}`,
   *  `${login}`, `${client_id}`, `${digital_signature}` и
   *  `${user.first_name}/${user.last_name}` в теле договора. */
  renter: ContractRenterData | null;
  /** SID осмотра — для `${rental_id}` / `${rent_id}`. */
  rentalId: string | null;
}

// Маппинг типа договора на статичный шаблон в /public/docs/html.
// Те же файлы открываются на странице /mechanic/terms (через
// `legalDocumentSource`), поэтому контракт для механика и в осмотре,
// и в справочнике — один и тот же.
const STATIC_CONTRACT_FILES: Record<ContractType, string> = {
  rental_main_contract: "rental_main_contract.html",
  appendix_7_1: "acceptance_certificate.html",
  appendix_7_2: "return_certificate.html",
};

// Read-only просмотрщик договора. Грузит шаблон локально из
// /docs/html/<file> — так же как делает раздел /mechanic/terms через
// `staticTemplateSource`. Раньше тащили заполненный HTML с бэка
// (`GET /api/v2/mechanic-inspections/{id}/contracts/{type}`), но для
// шага подписи нужен только канонический текст договора, а не его
// pre-fill — заполненные данные подставит сам подпись на бэке после
// `POST /contracts/sign`. Подпись/согласие живут на уровне
// ContractStep, здесь только показ. Закрывается крестиком или
// кнопкой «Готово».
export function ContractViewer({
  open,
  contractType,
  title,
  onClose,
  car,
  renter,
  rentalId,
}: ContractViewerProps) {
  const t = useTranslations("mechanicInspectionFlow.contract.viewer");
  const [html, setHtml] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Перетягиваем HTML заново при изменении car/renter/rentalId — пока
  // overview не подгружен, поля null и в шаблоне будут пустые места;
  // как только данные пришли, пере-выполняем replace и srcDoc обновляется.
  // Берём id (стабильные ключи) — `applyContractReplacements` чистая,
  // на других мутациях полей не нужно дёргать fetch заново.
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
        if (alive)
          setLoadError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      alive = false;
    };
    // car/renter — стабильные ключи (id); applyContractReplacements чистая;
    // rentalId сам стабилен. todayKzDate — момент-открытия даты, достаточно
    // один раз за сессию viewer'а.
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
            // (Android/iOS) srcdoc с большим HTML договора не рендерится.
            // Прямая вставка через dangerouslySetInnerHTML работает
            // стабильно (паттерн из azv-webview). HTML собирается из
            // public/ + applyContractReplacements — источник доверенный.
            <div
              className={styles.frame}
              dangerouslySetInnerHTML={{ __html: html ?? "" }}
            />
          )}
        </div>

        <footer className={styles.footer}>
          <button
            type="button"
            className={styles.primary}
            onClick={onClose}
          >
            {t("done")}
          </button>
        </footer>
      </div>
    </div>
  );
}
