"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, X, ChevronRight } from "lucide-react";
import clsx from "clsx";
import {
  FAQ_CATEGORY_KEYS,
  type FaqCategoryKey,
  useFaqQuestions,
} from "../../model/use-faq-questions";
import styles from "./faq-list.module.scss";

export function FaqList() {
  const t = useTranslations("clientTerms");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<FaqCategoryKey>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const items = useFaqQuestions();
  const normQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (cat !== "all" && it.category !== cat) return false;
      if (!normQuery) return true;
      return `${it.q} ${it.a}`.toLowerCase().includes(normQuery);
    });
  }, [items, cat, normQuery]);

  const openIdVisible = useMemo(
    () =>
      openId && filtered.some((it) => it.id === openId) ? openId : null,
    [openId, filtered],
  );

  return (
    <div className={styles.wrap}>
      <p className={styles.description}>{t("faqs.description")}</p>

      <div className={styles.searchRow}>
        <Search size={18} strokeWidth={1.8} className={styles.searchIcon} aria-hidden />
        <input
          className={styles.input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("faqs.searchPlaceholder")}
          aria-label={t("faqs.searchPlaceholder")}
          inputMode="search"
        />
        {query ? (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={() => setQuery("")}
            aria-label={t("faqs.clearSearch")}
          >
            <X size={16} strokeWidth={1.8} aria-hidden />
          </button>
        ) : null}
      </div>

      <div
        className={styles.chips}
        role="tablist"
        aria-label={t("faqs.categoriesAria")}
      >
        {FAQ_CATEGORY_KEYS.map((key) => {
          const active = cat === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              className={clsx(styles.chip, active && styles.chipActive)}
              onClick={() => setCat(key)}
            >
              {t(`faqs.categories.${key}`)}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyTitle}>{t("faqs.empty.title")}</div>
          <div className={styles.emptyHint}>{t("faqs.empty.hint")}</div>
        </div>
      ) : (
        <ul className={styles.list} aria-label={t("faqs.list.header")}>
          {filtered.map((it) => {
            const open = openIdVisible === it.id;
            return (
              <li key={it.id} className={styles.item}>
                <button
                  type="button"
                  className={styles.itemHeader}
                  onClick={() => setOpenId((prev) => (prev === it.id ? null : it.id))}
                  aria-expanded={open}
                  id={`faq-trigger-${it.id}`}
                >
                  <span className={styles.itemBody}>
                    {it.popular ? (
                      <span className={styles.popular}>{t("faqs.popular")}</span>
                    ) : null}
                    <span className={styles.q}>{it.q}</span>
                    {!open ? (
                      <span className={styles.snippet}>{it.a}</span>
                    ) : null}
                  </span>
                  <span
                    className={clsx(styles.chevWrap, open && styles.chevOpen)}
                    aria-hidden
                  >
                    <ChevronRight size={18} strokeWidth={1.8} />
                  </span>
                </button>
                {open ? (
                  <div
                    className={styles.answer}
                    role="region"
                    aria-labelledby={`faq-trigger-${it.id}`}
                  >
                    {it.a}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
