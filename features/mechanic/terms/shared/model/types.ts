export type MechanicTermsLegalDocKey =
  | "personalAgreement"
  | "personalData"
  | "mainContract"
  | "guarantee"
  | "acceptance"
  | "returnAct";

export interface MechanicTermsLegalDocDescriptor {
  key: MechanicTermsLegalDocKey;
  /** File name inside `/docs/html/` (public static templates). */
  file: string;
}

export const MECHANIC_TERMS_LEGAL_DOCS: Record<
  MechanicTermsLegalDocKey,
  MechanicTermsLegalDocDescriptor
> = {
  personalAgreement: { key: "personalAgreement", file: "user_agreement.html" },
  personalData: {
    key: "personalData",
    file: "consent_to_the_processing_of_personaldata.html",
  },
  mainContract: { key: "mainContract", file: "main_contract.html" },
  guarantee: { key: "guarantee", file: "warranty_agreement_new.html" },
  acceptance: { key: "acceptance", file: "acceptance_certificate.html" },
  returnAct: { key: "returnAct", file: "return_certificate.html" },
};

export const MECHANIC_TERMS_DOC_HTML_PATH = "/docs/html";

export function mechanicTermsDocUrl(file: string): string {
  return `${MECHANIC_TERMS_DOC_HTML_PATH}/${file}`;
}

/**
 * Маппинг `contract_type` (из ответа `/mechanic-inspections/{id}` — поле
 * `contracts.items[].contract_type`) на статический HTML-шаблон в
 * `public/docs/html/`. View/Download на странице деталей осмотра теперь
 * читают локальные файлы напрямую, без похода на бэк.
 */
export const INSPECTION_CONTRACT_LOCAL_FILES: Record<string, string> = {
  rental_main_contract: "rental_main_contract.html",
  appendix_7_1: "acceptance_certificate.html",
  appendix_7_2: "return_certificate.html",
};

/** null, если contract_type незнакомый — тогда вызывающий сам решает
 *  (например, fallback на бэк или просто ошибка). */
export function inspectionContractLocalFile(
  contractType: string,
): string | null {
  return INSPECTION_CONTRACT_LOCAL_FILES[contractType] ?? null;
}
