"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { StorySticker } from "@/widgets/client/rent/story-sticker";
import styles from "./client-rent-story-sticker-page.module.scss";

interface Props {
  rentalId: string;
}

export function ClientRentStoryStickerPage({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("clientRentStorySticker");
  const { setHeader } = useClientAppHeader();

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
          <ArrowLeft size={20} strokeWidth={1.8} aria-hidden />
        </button>
      ),
      right: null,
    });
    return () => setHeader({ title: null, left: null, right: null });
  }, [t, setHeader, router]);

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <StorySticker rentalId={rentalId} />
      </div>
    </div>
  );
}
