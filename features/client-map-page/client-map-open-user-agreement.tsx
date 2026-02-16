"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { MdClose, MdChevronRight } from "react-icons/md";
import { ClientMapViewContract } from "./client-map-view-contract";
import styles from "@/page-layers/client-map/ui/client-map-page.module.scss";

const USER_AGREEMENT = {
  title: "Пользовательское соглашение",
  mainTitle: "Пользовательское соглашение",
  description: "Условия использования сервиса аренды автомобилей AZV Motors",
  effectiveFrom: "Действует с",
  version: "Версия 3.0",
  sections: {
    generalProvisions: {
      title: "1. Общие положения",
      items: [
        "Настоящее Пользовательское соглашение (далее — «Соглашение») заключается между AZV Motors (далее — «Компания», «мы») и пользователем (далее — «Пользователь», «вы») наших услуг по аренде автомобилей.",
        "Использование наших услуг означает полное согласие с условиями данного соглашения.",
      ],
    },
    serviceDescription: {
      title: "2. Описание услуг",
      items: [
        "Мы предоставляем услуги по аренде автомобилей через наши мобильные и веб-приложения.",
        "Наши услуги включают краткосрочную аренду автомобилей поминутно, почасово или посуточно.",
      ],
    },
    userObligations: {
      title: "3. Обязанности пользователя",
      description: "Пользователь обязуется соблюдать следующие требования:",
      items: [
        "Иметь действующее водительское удостоверение",
        "Соблюдать правила дорожного движения",
        "Поддерживать чистоту и исправное состояние автомобиля",
        "Немедленно сообщать о любых повреждениях или проблемах",
        "Своевременно возвращать автомобиль",
      ],
    },
    costAndPayment: {
      title: "4. Стоимость и оплата",
      items: [
        "Стоимость аренды рассчитывается на основе выбранного тарифа (поминутно/почасово/посуточно).",
        "Дополнительные платежи могут применяться за несвоевременный возврат, повреждения или нарушения.",
      ],
    },
    insuranceAndLiability: {
      title: "5. Страхование и ответственность",
      items: [
        "Наши автомобили застрахованы в соответствии с местным законодательством.",
        "Пользователи несут ответственность за ущерб, причиненный по неосторожности или в результате нарушения условий.",
      ],
    },
  },
  requirements: {
    title: "6. Требования к водителю",
    age: { label: "Возраст", value: "от 18 лет" },
    drivingExperience: { label: "Стаж вождения", value: "от 2 лет" },
    documents: { label: "Документы", value: "Паспорт + ВУ" },
    violations: { label: "Нарушения", value: "Отсутствие серьезных" },
  },
  rules: {
    title: "7. Правила использования",
    items: [
      "Использовать автомобиль только в пределах разрешенной территории",
      "Не передавать управление третьим лицам",
      "Не использовать автомобиль в коммерческих целях без согласования",
      "Соблюдать правила парковки и стоянки",
    ],
  },
  footer: {
    agreementText:
      "Принимая условия данного соглашения, вы подтверждаете, что ознакомились со всеми пунктами и согласны их соблюдать.",
    supportText: "При возникновении вопросов обратитесь в службу поддержки.",
    copyright: "© 2024 AZV Motors. Все права защищены.",
  },
  readContract: "Прочитать договор",
  readContractTitle: "Договор присоединения (для аренды)",
};

const RENTAL_MAIN_CONTRACT_URL = "/docs/html/rental_main_contract.html";

export function ClientMapOpenUserAgreement({ onClose }: { onClose: () => void }) {
  const [contractViewerOpen, setContractViewerOpen] = useState(false);
  const s = USER_AGREEMENT;
  const sections = [
    s.sections.generalProvisions,
    s.sections.serviceDescription,
    s.sections.userObligations,
    s.sections.costAndPayment,
    s.sections.insuranceAndLiability,
  ];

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
      aria-label={s.title}
      onClick={onClose}
    >
      <div
        className={styles.userAgreementPanel}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.userAgreementHeader}>
          <h2 className={styles.userAgreementTitle}>{s.mainTitle}</h2>
          <button
            type="button"
            className={styles.userAgreementClose}
            onClick={onClose}
            aria-label="Закрыть"
          >
            <MdClose size={24} aria-hidden />
          </button>
        </div>
        <div className={styles.userAgreementBody}>
          <p className={styles.userAgreementDescription}>{s.description}</p>
          <p className={styles.userAgreementMeta}>
            {s.version} · {s.effectiveFrom} 2024
          </p>

          {sections.map((section, i) => (
            <section key={i} className={styles.userAgreementSection}>
              <h3 className={styles.userAgreementSectionTitle}>{section.title}</h3>
              {"description" in section && (section as { description?: string }).description ? (
                <p className={styles.userAgreementSectionDesc}>
                  {(section as { description: string }).description}
                </p>
              ) : null}
              <ul className={styles.userAgreementList}>
                {section.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
              {i === 0 && (
                <button
                  type="button"
                  className={styles.userAgreementContractLink}
                  onClick={() => setContractViewerOpen(true)}
                  aria-label={s.readContractTitle}
                >
                  <span className={styles.userAgreementContractLinkText}>
                    {s.readContract}
                  </span>
                  <MdChevronRight size={20} aria-hidden />
                </button>
              )}
            </section>
          ))}

          <section className={styles.userAgreementSection}>
            <h3 className={styles.userAgreementSectionTitle}>{s.requirements.title}</h3>
            <dl className={styles.userAgreementRequirements}>
              <div>
                <dt>{s.requirements.age.label}</dt>
                <dd>{s.requirements.age.value}</dd>
              </div>
              <div>
                <dt>{s.requirements.drivingExperience.label}</dt>
                <dd>{s.requirements.drivingExperience.value}</dd>
              </div>
              <div>
                <dt>{s.requirements.documents.label}</dt>
                <dd>{s.requirements.documents.value}</dd>
              </div>
              <div>
                <dt>{s.requirements.violations.label}</dt>
                <dd>{s.requirements.violations.value}</dd>
              </div>
            </dl>
          </section>

          <section className={styles.userAgreementSection}>
            <h3 className={styles.userAgreementSectionTitle}>{s.rules.title}</h3>
            <ul className={styles.userAgreementList}>
              {s.rules.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          </section>

          <footer className={styles.userAgreementFooter}>
            <p>{s.footer.agreementText}</p>
            <p>{s.footer.supportText}</p>
            <p className={styles.userAgreementCopyright}>{s.footer.copyright}</p>
          </footer>
        </div>
      </div>
      {contractViewerOpen && (
        <ClientMapViewContract
          url={RENTAL_MAIN_CONTRACT_URL}
          title={s.readContractTitle}
          onClose={() => setContractViewerOpen(false)}
        />
      )}
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
