"use client";

import React, { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { useClientAppHeader } from "@/shared/lib/client-app-header";
import { usePhotoPicker } from "@/features/client/rent/story-card";
import { PhotoPicker, StoryEditor } from "@/widgets/client/rent/story-card";
import styles from "./client-rent-story-card-page.module.scss";

// Двухшаговый flow на одном экране: сначала пикер фото, потом редактор.
// Хедер общий, кнопка "назад" — router.back(). Компас и шеринг подключим
// на следующих этапах, здесь только каркас.

interface Props {
  rentalId: string;
}

export function ClientRentStoryCardPage({ rentalId }: Props) {
  const router = useRouter();
  const t = useTranslations("clientRentStorySticker");
  const { setHeader } = useClientAppHeader();
  const picker = usePhotoPicker();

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
        {picker.photo ? (
          <StoryEditor api={picker} rentalId={rentalId} />
        ) : (
          <PhotoPicker api={picker} />
        )}
      </div>
    </div>
  );
}
