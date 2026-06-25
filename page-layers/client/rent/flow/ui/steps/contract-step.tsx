"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { ContractType } from "@/entities/client/rent/flow";
import { useSignRentContract } from "@/features/client/rent/flow/sign/use-sign-contract";
import type { StepProps } from "../../model/step-registry";
import styles from "./step.module.scss";

interface Props extends StepProps {
  contractType: ContractType;
}

// Шаг подписи договора. В CP8 — упрощённая разметка без HTML-viewer'а
// шаблона: чекбокс согласия + кнопка «Подписать». ContractViewer с
// HTML-шаблоном из /public/docs/html/ — CP10 (отдельный widget).
//
// После подписи бэк возвращает свежий state с обновлённым next_step.
// Для appendix_7_1 — авто-старт; для appendix_7_2 — финализация.
export function ContractStep({ contractType, onContinue, rentalId }: Props) {
  const t = useTranslations("clientRentFlow");
  const { run, pending, error } = useSignRentContract(rentalId);
  const [agreed, setAgreed] = useState(false);

  const onSign = async () => {
    await run(contractType);
    onContinue();
  };

  return (
    <div className={styles.wrap}>
      <header>
        <h1 className={styles.title}>
          {t(`contract.${contractType}.title`)}
        </h1>
        <p className={styles.desc}>{t(`contract.${contractType}.desc`)}</p>
      </header>

      <section className={styles.card}>
        <div className={styles.docPreview}>
          {t(`contract.${contractType}.body`)}
        </div>
        <label className={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <span>{t("contract.agree")}</span>
        </label>
        {error && <p className={styles.err}>{error}</p>}
      </section>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.primary}
          onClick={onSign}
          disabled={!agreed || pending}
        >
          {pending ? t("contract.signing") : t("contract.sign")}
        </button>
      </div>
    </div>
  );
}
