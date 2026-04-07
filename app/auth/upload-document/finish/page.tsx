"use client";

import { Suspense } from "react";
import { ReviewDocumentsPage } from "@/page-layers/auth/upload-document/review-documents";
import styles from "./page.module.scss";

export default function UploadDocumentFinishPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.suspenseFallback}>
          <header className={styles.suspenseHeader}>
            <div className={styles.suspenseProgress}>
              <div className={styles.suspenseProgressBar} style={{ width: "25%" }} />
            </div>
          </header>
          <div className={styles.suspenseLoadingBar}>
            <div className={styles.suspenseLoadingBarInner} />
          </div>
        </div>
      }
    >
      <ReviewDocumentsPage />
    </Suspense>
  );
}
