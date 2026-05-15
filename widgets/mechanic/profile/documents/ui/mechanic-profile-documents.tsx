"use client";

import React, { type ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Eye, ImageOff } from "lucide-react";
import type { MechanicProfileDocuments } from "@/entities/mechanic/profile";
import { getImageUrl } from "@/shared/utils/imageUtils";
import styles from "./mechanic-profile-documents.module.scss";

interface MechanicProfileDocumentsCardProps {
  documents: MechanicProfileDocuments;
  onOpenPhoto: (url: string, title: string) => void;
}

interface DocThumbProps {
  url: string | null;
  label: string;
  onOpen?: () => void;
  emptyLabel: string;
  badge?: ReactNode;
}

function DocThumb({ url, label, onOpen, emptyLabel, badge }: DocThumbProps) {
  const resolved = getImageUrl(url);

  if (!resolved) {
    return (
      <div className={`${styles.thumb} ${styles.thumbEmpty}`}>
        <ImageOff size={20} strokeWidth={1.6} aria-hidden />
        <span className={styles.thumbLabel}>{label}</span>
        <span className={styles.thumbEmptyText}>{emptyLabel}</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={styles.thumb}
      onClick={onOpen}
      aria-label={label}
    >
      <Image
        src={resolved}
        alt=""
        width={320}
        height={200}
        className={styles.thumbImg}
        unoptimized
        sizes="(min-width: 480px) 33vw, 50vw"
        decoding="async"
      />
      <span className={styles.thumbOverlay} aria-hidden />
      <span className={styles.thumbLabel}>{label}</span>
      {badge ? <span className={styles.thumbBadge}>{badge}</span> : null}
      <span className={styles.thumbEye} aria-hidden>
        <Eye size={15} strokeWidth={2} />
      </span>
    </button>
  );
}

export function MechanicProfileDocumentsCard({
  documents,
  onOpenPhoto,
}: MechanicProfileDocumentsCardProps) {
  const t = useTranslations("mechanicProfile.documents");

  const items: Array<{
    key: string;
    url: string | null;
    label: string;
  }> = [
    {
      key: "selfie",
      url: documents.selfieUrl,
      label: t("selfie"),
    },
    {
      key: "id_card_front",
      url: documents.idCardFrontUrl,
      label: t("idCardFront"),
    },
    {
      key: "id_card_back",
      url: documents.idCardBackUrl,
      label: t("idCardBack"),
    },
  ];

  return (
    <section className={styles.card}>
      <h3 className={styles.title}>{t("title")}</h3>
      <div className={styles.grid}>
        {items.map((it) => (
          <DocThumb
            key={it.key}
            url={it.url}
            label={it.label}
            emptyLabel={t("empty")}
            onOpen={
              it.url ? () => onOpenPhoto(getImageUrl(it.url) ?? "", it.label) : undefined
            }
          />
        ))}
      </div>
    </section>
  );
}
