import type { KycDocumentField } from "@/entities/auth/me";
import {
  KZ_PHOTO_STEPS,
  FOREIGN_STEPS,
  type StepConfig,
} from "@/features/auth/upload-document/upload-photos/model/steps-config";

/**
 * Как рендерить контрол перезаливки:
 * - `camera-selfie` — фронтальная камера, стенсил лица.
 * - `camera-document` — задняя камера, стенсил документа + template.
 * - `file-picker` — файловый пикер для PDF/image (когда исходный документ был PDF).
 */
export type UploadControlKind = "camera-selfie" | "camera-document" | "file-picker";

export interface UploadControl {
  kind: UploadControlKind;
  /** Только для `camera-*` */
  stencilType?: "selfie" | "selfieWithDocument" | "document";
  /** Только для `camera-document` — шаблон карточки под трафаретом. */
  templateImage?: string;
  /** Только для `file-picker` — accept для `<input type="file">`. */
  accept?: string;
}

const SELFIE_KEYS: readonly KycDocumentField[] = ["selfie", "selfie_with_license"];

function findStep(
  key: KycDocumentField,
  isCitizenKz: boolean,
): StepConfig | undefined {
  // Для КЗ берём фото-набор (там есть template + стенсил для id_back).
  // Электронный набор — про PDF, template'ов у него нет, для camera-режима бесполезен.
  // Для иностранцев — свой набор.
  const source = isCitizenKz ? KZ_PHOTO_STEPS : FOREIGN_STEPS;
  return source.find((s) => s.fileKey === key);
}

function isPdfUrl(url: string | null | undefined): boolean {
  return !!url && url.toLowerCase().split("?")[0].endsWith(".pdf");
}

/**
 * Определить, каким контролом рендерить перезаливку одного документа.
 *
 * Правило: селфи — всегда камера (селфи-PDF на бэке невозможно, инвариант).
 * Для документов (id_front/id_back/drivers_license/selfie_with_license):
 * если текущий загруженный файл — PDF, показываем file-picker; иначе камеру.
 * Если currentUrl пуст (edge-кейс — документа никогда не было) — по умолчанию камера.
 */
export function resolveUploadControl(
  documentKey: KycDocumentField,
  currentUrl: string | null,
  isCitizenKz: boolean,
): UploadControl {
  if (SELFIE_KEYS.includes(documentKey)) {
    const step = findStep(documentKey, isCitizenKz);
    return {
      kind: "camera-selfie",
      stencilType: step?.stencilType ?? "selfie",
    };
  }

  if (isPdfUrl(currentUrl)) {
    return {
      kind: "file-picker",
      accept: "application/pdf,image/*",
    };
  }

  const step = findStep(documentKey, isCitizenKz);
  return {
    kind: "camera-document",
    stencilType: "document",
    templateImage: step?.templateImage,
  };
}
