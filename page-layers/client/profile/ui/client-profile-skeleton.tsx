"use client";

import React from "react";
import styles from "./client-profile-skeleton.module.scss";

interface ClientProfileSkeletonProps {
  busyLabel: string;
}

/**
 * Скелетон страницы «Мой профиль».
 *
 * Зеркалит структуру `ClientProfilePage`:
 *   – ProfileAvatar (большой круг + имя + роль)
 *   – PersonalInfo (карточка со строками ФИО / телефон / ИИН / др.)
 *   – DocumentsSection (карточка + сетка документов)
 *   – AccountActions (две action-кнопки)
 */
export function ClientProfileSkeleton({ busyLabel }: ClientProfileSkeletonProps) {
  return (
    <div
      className={styles.scroll}
      aria-busy="true"
      role="status"
      aria-label={busyLabel}
    >
      <AvatarSkeleton />
      <PersonalInfoSkeleton />
      <DocumentsSkeleton />
      <ActionsSkeleton />
    </div>
  );
}

function AvatarSkeleton() {
  return (
    <div className={styles.avatarBlock}>
      <div className={`${styles.avatar} ${styles.bone}`} />
      <div className={`${styles.avatarName} ${styles.bone}`} />
      <div className={`${styles.avatarRole} ${styles.bone}`} />
    </div>
  );
}

function PersonalInfoSkeleton() {
  return (
    <section className={styles.card}>
      <div className={`${styles.cardTitle} ${styles.bone}`} />
      <div className={styles.rowList}>
        <Row labelWidth="35%" valueWidth="60%" />
        <Row labelWidth="28%" valueWidth="48%" />
        <Row labelWidth="22%" valueWidth="40%" />
        <Row labelWidth="32%" valueWidth="55%" />
        <Row labelWidth="40%" valueWidth="50%" />
      </div>
    </section>
  );
}

function Row({
  labelWidth,
  valueWidth,
}: {
  labelWidth: string;
  valueWidth: string;
}) {
  return (
    <div className={styles.row}>
      <div
        className={`${styles.rowLabel} ${styles.bone}`}
        style={{ width: labelWidth }}
      />
      <div
        className={`${styles.rowValue} ${styles.bone}`}
        style={{ width: valueWidth }}
      />
    </div>
  );
}

function DocumentsSkeleton() {
  return (
    <section className={styles.card}>
      <div className={`${styles.cardTitle} ${styles.bone}`} />
      <div className={styles.docsGrid}>
        <DocThumb />
        <DocThumb />
        <DocThumb />
        <DocThumb />
      </div>
    </section>
  );
}

function DocThumb() {
  return (
    <div className={styles.docThumb}>
      <div className={`${styles.docPreview} ${styles.bone}`} />
      <div className={`${styles.docCaption} ${styles.bone}`} />
    </div>
  );
}

function ActionsSkeleton() {
  return (
    <section className={styles.actions}>
      <div className={`${styles.actionBtn} ${styles.bone}`} />
      <div className={`${styles.actionBtn} ${styles.boneDanger}`} />
    </section>
  );
}
