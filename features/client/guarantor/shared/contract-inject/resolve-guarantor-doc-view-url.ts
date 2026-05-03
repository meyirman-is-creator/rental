import type { GuarantorContractType } from "@/entities/client/guarantor";

/** Локальные HTML-шаблоны в `public/docs/html/`. */
export const GUARANTOR_CONTRACT_HTML_FALLBACK: Record<
  GuarantorContractType,
  string
> = {
  guarantor_contract: "/docs/html/warranty_agreement_new.html",
  guarantor_main_contract: "/docs/html/main_contract_for_guarantee.html",
};

/** Word не отображается во вьюере — показываем HTML с подстановкой. */
function isOfficeUpload(fileUrl: string): boolean {
  const path = fileUrl.split("?")[0].split("#")[0].toLowerCase();
  return (
    path.endsWith(".docx") ||
    path.endsWith(".doc") ||
    path.endsWith(".docm")
  );
}

export interface ResolvedGuarantorDocView {
  /** URL для загрузки / iframe. */
  url: string;
  /** Подставлять плейсхолдеры в HTML (локальный шаблон). */
  useInject: boolean;
}

/**
 * Что показываем в модалке просмотра: подписанный .docx с бэка нельзя открыть
 * как HTML — используем шаблон на текущем origin (например :3000/docs/...),
 * а не битый iframe на другой порт/путь.
 */
export function resolveGuarantorDocViewUrl(
  fileUrl: string | null | undefined,
  contractType: GuarantorContractType,
): ResolvedGuarantorDocView {
  const fallback = GUARANTOR_CONTRACT_HTML_FALLBACK[contractType];
  if (!fileUrl?.trim()) {
    return { url: fallback, useInject: true };
  }
  if (isOfficeUpload(fileUrl)) {
    return { url: fallback, useInject: true };
  }
  const lower = fileUrl.toLowerCase();
  const isHtml = lower.endsWith(".html") || /\.html(?:\?|#|$)/i.test(fileUrl);
  if (isHtml) {
    return { url: fileUrl, useInject: true };
  }
  return { url: fileUrl, useInject: false };
}
