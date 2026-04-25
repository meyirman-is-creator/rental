"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";

export type FaqCategoryKey = "all" | "technicalSupport" | "documents" | "payment";

export type FaqQuestionCategory = Exclude<FaqCategoryKey, "all">;

export interface FaqQuestion {
  id: string;
  q: string;
  a: string;
  category: FaqQuestionCategory;
  popular: boolean;
}

interface RawFaqQuestion {
  q: string;
  a: string;
  category: FaqQuestionCategory;
  popular?: boolean;
}

export function useFaqQuestions(): FaqQuestion[] {
  const t = useTranslations("clientTerms");
  return useMemo<FaqQuestion[]>(() => {
    const raw = t.raw("faqs.questions") as Record<string, RawFaqQuestion>;
    return Object.entries(raw).map(([id, value]) => ({
      id,
      q: value.q,
      a: value.a,
      category: value.category,
      popular: !!value.popular,
    }));
  }, [t]);
}

export function useFaqQuestion(id: string | undefined): FaqQuestion | null {
  const items = useFaqQuestions();
  return useMemo(
    () => (id ? items.find((it) => it.id === id) ?? null : null),
    [items, id],
  );
}

export const FAQ_CATEGORY_KEYS: FaqCategoryKey[] = [
  "all",
  "technicalSupport",
  "documents",
  "payment",
];
