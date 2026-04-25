"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { FaqQuestion } from "../../model/use-faq-questions";
import styles from "./faq-answer.module.scss";

export interface FaqAnswerProps {
  question: FaqQuestion;
}

export function FaqAnswer({ question }: FaqAnswerProps) {
  const t = useTranslations("clientTerms");
  const categoryLabel = t(`faqs.categories.${question.category}`);

  return (
    <article className={styles.article}>
      <header className={styles.head}>
        <div className={styles.metaRow}>
          <span className={styles.category}>{categoryLabel}</span>
          {question.popular ? (
            <span className={styles.popular}>{t("faqs.popular")}</span>
          ) : null}
        </div>
        <h1 className={styles.q}>{question.q}</h1>
      </header>
      <section className={styles.answerBlock}>
        <div className={styles.answerLabel}>{t("faqs.answer")}</div>
        <p className={styles.answerText}>{question.a}</p>
      </section>
    </article>
  );
}
