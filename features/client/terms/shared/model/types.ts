export type TermsLegalDocKey =
  | "personalAgreement"
  | "personalData"
  | "mainContract"
  | "guarantee"
  | "acceptance"
  | "returnAct";

export type TermsRichDocKey = "faqs" | "about" | "payment";

export type TermsDocKey = TermsLegalDocKey | TermsRichDocKey;

export interface TermsLegalDocDescriptor {
  key: TermsLegalDocKey;
  file: string;
}

export const TERMS_LEGAL_DOCS: Record<TermsLegalDocKey, TermsLegalDocDescriptor> = {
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

export const TERMS_DOC_HTML_PATH = "/docs/html";

/** Public PDF: `public/docs/online_pay.pdf` */
export const TERMS_ONLINE_PAYMENT_PDF = "/docs/online_pay.pdf";

export function termsDocUrl(file: string): string {
  return `${TERMS_DOC_HTML_PATH}/${file}`;
}
