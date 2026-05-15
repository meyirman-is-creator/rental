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
