"use client";

import { Suspense } from "react";
import { UploadPhotosFlow } from "@/page-layers/auth/upload-document/upload-photos";
import styles from "./page.module.scss";

export default function UploadDocumentPhotoPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.container}>
          <header className={styles.header}>
            <div className={styles.progress}>
              <div className={styles.progressBar} style={{ width: "20%" }} />
            </div>
          </header>
          <div className={styles.loadingBar}>
            <div className={styles.loadingBarInner} />
          </div>
        </div>
      }
    >
      <UploadPhotosFlow />
    </Suspense>
  );
}
