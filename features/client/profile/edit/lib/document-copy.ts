import type { KycDocumentField } from "@/entities/auth/me";

export function documentTitleKey(
  key: KycDocumentField,
  isCitizenKz: boolean,
): string {
  switch (key) {
    case "id_front":
      // У иностранца id_front физически = паспорт (бэковый alias
      // passport → id_front). Показываем "Сфотографируйте ваш паспорт".
      return isCitizenKz ? "rkStep1Title" : "foreignStep1Title";
    case "id_back":
      return "rkStep2Title";
    case "drivers_license":
      return isCitizenKz ? "rkStep3Title" : "foreignStep3Title";
    case "selfie":
    case "selfie_with_license":
      return isCitizenKz ? "rkStep5Title" : "foreignStep5Title";
  }
}

export function documentDescKey(
  key: KycDocumentField,
  isCitizenKz: boolean,
): string {
  switch (key) {
    case "id_front":
      return isCitizenKz ? "rkStep1Desc" : "foreignStep1Desc";
    case "id_back":
      return "rkStep2Desc";
    case "drivers_license":
      return isCitizenKz ? "rkStep3Desc" : "foreignStep3Desc";
    case "selfie":
    case "selfie_with_license":
      return isCitizenKz ? "rkStep5Desc" : "foreignStep5Desc";
  }
}
