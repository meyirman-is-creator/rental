"use client";

import React, { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  MdArrowBack,
  MdHelpOutline,
  MdPersonOutline,
} from "react-icons/md";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import {
  useGuarantorContracts,
  useMyGuarantors,
  type GuarantorContractType,
} from "@/entities/client/guarantor";
import { HelpModal, ViewSignedDoc } from "@/features/client/guarantor/shared";
import {
  EmptyState,
  GuarantorHero,
  PersonCard,
  SectionHeader,
} from "@/widgets/client/guarantor/shared";
import styles from "./my-guarantors-page.module.scss";

interface DocViewerTarget {
  contractType: GuarantorContractType;
}

export function MyGuarantorsPage() {
  const router = useRouter();
  const t = useTranslations("clientGuarantor.myGuarantors");
  const { setHeader } = useClientAppHeader();

  const guarantors = useMyGuarantors();
  const { contracts } = useGuarantorContracts();

  const [helpOpen, setHelpOpen] = useState(false);
  const [viewing, setViewing] = useState<DocViewerTarget | null>(null);

  useLayoutEffect(() => {
    setHeader({
      title: t("title"),
      left: (
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => router.back()}
          aria-label={t("back")}
        >
          <MdArrowBack size={22} aria-hidden />
        </button>
      ),
      right: (
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => setHelpOpen(true)}
          aria-label={t("help")}
        >
          <MdHelpOutline size={22} aria-hidden />
        </button>
      ),
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader, router]);

  const heroPrimary = t("hero.primary", { count: guarantors.total });
  const fullySigned = guarantors.items.filter(
    (g) => g.contract.fully_signed,
  ).length;
  const heroSecondary =
    guarantors.total === 0
      ? t("hero.secondaryEmpty")
      : t("hero.secondaryCount", { signed: fullySigned, total: guarantors.total });

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <section className={styles.heroSection}>
          <GuarantorHero
            eyebrow={t("hero.eyebrow")}
            primary={heroPrimary}
            secondary={heroSecondary}
          />
        </section>

        <section className={styles.section}>
          <SectionHeader
            eyebrow={t("list.title")}
            hint={t("list.hint")}
            count={guarantors.total}
          />
          {guarantors.loading && guarantors.items.length === 0 ? (
            <div className={styles.skeletonList}>
              <div className={styles.skeletonCard} />
              <div className={styles.skeletonCard} />
            </div>
          ) : guarantors.error ? (
            <ErrorState
              message={guarantors.error}
              onRetry={guarantors.refetch}
            />
          ) : guarantors.items.length === 0 ? (
            <EmptyState
              icon={<MdPersonOutline size={24} />}
              title={t("list.empty.title")}
              hint={t("list.empty.hint")}
            />
          ) : (
            <div className={styles.cardList}>
              {guarantors.items.map((g) => (
                <PersonCard
                  key={g.id}
                  person={g.guarantor}
                  contract={g.contract}
                  createdAt={g.created_at}
                  onOpenDoc={(contractType) => setViewing({ contractType })}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}

      {viewing && (
        <ViewSignedDoc
          contractType={viewing.contractType}
          contracts={contracts}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

function ErrorState({ message, onRetry }: ErrorStateProps) {
  const t = useTranslations("clientGuarantor.errors");
  return (
    <div className={styles.errorBox}>
      <p>{message || t("genericTitle")}</p>
      <button type="button" className={styles.retryBtn} onClick={onRetry}>
        {t("retry")}
      </button>
    </div>
  );
}
