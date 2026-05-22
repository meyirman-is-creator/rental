"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { MdClose, MdChevronRight } from "react-icons/md";
import { useTranslations } from "next-intl";
import { ClientMapViewContract } from "@/features/client/contract/view-contract";
import styles from "@/page-layers/client/vehicles/map/ui/client-map-page.module.scss";

const RENTAL_MAIN_CONTRACT_URL = "/docs/html/rental_main_contract.html";

export function ClientMapOpenUserAgreement({ onClose }: { onClose: () => void }) {
  const t = useTranslations("clientMap.userAgreement");
  const tCommon = useTranslations("common.actions");
  const [contractViewerOpen, setContractViewerOpen] = useState(false);

  const sections: { key: string; itemCount: number; hasDescription: boolean }[] = [
    { key: "generalProvisions", itemCount: 2, hasDescription: false },
    { key: "serviceDescription", itemCount: 2, hasDescription: false },
    { key: "userObligations", itemCount: 5, hasDescription: true },
    { key: "costAndPayment", itemCount: 2, hasDescription: false },
    { key: "insuranceAndLiability", itemCount: 2, hasDescription: false },
  ];

  const rulesItemCount = 4;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const content = (
    <div
      className={styles.userAgreementOverlay}
      role="dialog"
      aria-modal="true"
      aria-label={t("title")}
      onClick={onClose}
    >
      <div
        className={styles.userAgreementPanel}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.userAgreementHeader}>
          <h2 className={styles.userAgreementTitle}>{t("mainTitle")}</h2>
          <button
            type="button"
            className={styles.userAgreementClose}
            onClick={onClose}
            aria-label={tCommon("close")}
          >
            <MdClose size={24} aria-hidden />
          </button>
        </div>
        <div className={styles.userAgreementBody}>
          <p className={styles.userAgreementDescription}>{t("description")}</p>
          <p className={styles.userAgreementMeta}>
            {t("version")} · {t("effectiveFrom")} 2024
          </p>

          {sections.map(({ key, itemCount, hasDescription }, i) => {
            const sectionTitle = t(`sections.${key}.title`);
            const items: string[] = [];
            for (let j = 0; j < itemCount; j++) {
              items.push(t(`sections.${key}.items.${j}`));
            }
            const description = hasDescription ? t(`sections.${key}.description`) : undefined;

            return (
              <section key={key} className={styles.userAgreementSection}>
                <h3 className={styles.userAgreementSectionTitle}>{sectionTitle}</h3>
                {description && (
                  <p className={styles.userAgreementSectionDesc}>{description}</p>
                )}
                <ul className={styles.userAgreementList}>
                  {items.map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
                {i === 0 && (
                  <button
                    type="button"
                    className={styles.userAgreementContractLink}
                    onClick={() => setContractViewerOpen(true)}
                    aria-label={t("readContractTitle")}
                  >
                    <span className={styles.userAgreementContractLinkText}>
                      {t("readContract")}
                    </span>
                    <MdChevronRight size={20} aria-hidden />
                  </button>
                )}
              </section>
            );
          })}

          <section className={styles.userAgreementSection}>
            <h3 className={styles.userAgreementSectionTitle}>{t("driverRequirements.title")}</h3>
            <dl className={styles.userAgreementRequirements}>
              <div>
                <dt>{t("driverRequirements.age.label")}</dt>
                <dd>{t("driverRequirements.age.value")}</dd>
              </div>
              <div>
                <dt>{t("driverRequirements.drivingExperience.label")}</dt>
                <dd>{t("driverRequirements.drivingExperience.value")}</dd>
              </div>
              <div>
                <dt>{t("driverRequirements.documents.label")}</dt>
                <dd>{t("driverRequirements.documents.value")}</dd>
              </div>
              <div>
                <dt>{t("driverRequirements.violations.label")}</dt>
                <dd>{t("driverRequirements.violations.value")}</dd>
              </div>
            </dl>
          </section>

          <section className={styles.userAgreementSection}>
            <h3 className={styles.userAgreementSectionTitle}>{t("rules.title")}</h3>
            <ul className={styles.userAgreementList}>
              {Array.from({ length: rulesItemCount }, (_, j) => (
                <li key={j}>{t(`rules.items.${j}`)}</li>
              ))}
            </ul>
          </section>

          <footer className={styles.userAgreementFooter}>
            <p>{t("footer.agreementText")}</p>
            <p>{t("footer.supportText")}</p>
            <p className={styles.userAgreementCopyright}>{t("footer.copyright")}</p>
          </footer>
        </div>
      </div>
      {contractViewerOpen && (
        <ClientMapViewContract
          url={RENTAL_MAIN_CONTRACT_URL}
          title={t("readContractTitle")}
          onClose={() => setContractViewerOpen(false)}
        />
      )}
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
