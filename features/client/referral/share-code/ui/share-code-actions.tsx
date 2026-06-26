"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Check, Copy, Share2 } from "lucide-react";
import { useShareCode } from "../model/use-share-code";
import styles from "./share-code-actions.module.scss";

interface Props {
  code: string;
  shareUrl: string;
  shareText: string;
}

export function ShareCodeActions({ code, shareUrl, shareText }: Props) {
  const t = useTranslations("clientReferral");
  const { status, canNativeShare, share, copy } = useShareCode({
    code,
    shareUrl,
    shareText,
    shareTitle: t("shareTitle"),
  });

  const copyLabel =
    status === "copied"
      ? t("actions.copied")
      : status === "error"
        ? t("actions.copyError")
        : t("actions.copyCode");

  return (
    <div className={styles.row}>
      <button
        type="button"
        className={styles.primary}
        onClick={share}
        aria-label={t("actions.share")}
      >
        <Share2 size={18} strokeWidth={1.8} aria-hidden />
        <span>
          {canNativeShare ? t("actions.share") : t("actions.shareFallback")}
        </span>
      </button>
      <button
        type="button"
        className={styles.secondary}
        onClick={copy}
        aria-label={copyLabel}
        data-status={status}
      >
        {status === "copied" ? (
          <Check size={18} strokeWidth={2} aria-hidden />
        ) : (
          <Copy size={18} strokeWidth={1.8} aria-hidden />
        )}
        <span>{copyLabel}</span>
      </button>
    </div>
  );
}
