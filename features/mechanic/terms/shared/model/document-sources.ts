import {
  inspectionContractLocalFile,
  mechanicTermsDocUrl,
  type MechanicTermsLegalDocKey,
  MECHANIC_TERMS_LEGAL_DOCS,
} from "./types";
import type { MechanicDocumentSource } from "./use-mechanic-document-html";

/** Public static template located at `/docs/html/<file>`. */
export function staticTemplateSource(file: string): MechanicDocumentSource {
  const url = mechanicTermsDocUrl(file);
  return {
    key: `static:${url}`,
    async load() {
      const res = await fetch(url, {
        method: "GET",
        headers: { Accept: "text/html" },
        cache: "no-cache",
      });
      if (!res.ok) throw new Error(String(res.status));
      return res.text();
    },
  };
}

export function legalDocumentSource(
  key: MechanicTermsLegalDocKey,
): MechanicDocumentSource {
  return staticTemplateSource(MECHANIC_TERMS_LEGAL_DOCS[key].file);
}

/**
 * Inspection contract viewer источник. Раньше ходил на бэк за
 * заполненным HTML, теперь читает статический шаблон из `public/docs/html/`
 * по маппингу `contract_type → file`. Bearer больше не нужен.
 * `inspectionId` оставлен в подписи, чтобы не ломать существующие
 * вызовы, но фактически не используется в URL.
 */
export function inspectionContractSource(
  inspectionId: string,
  contractType: string,
): MechanicDocumentSource {
  const file = inspectionContractLocalFile(contractType);
  if (!file) {
    return {
      key: `inspection-contract-missing:${contractType}`,
      load: () => {
        throw new Error(`unknown contract_type: ${contractType}`);
      },
    };
  }
  // Ключ включает inspectionId — чтобы кэш вьювера различал одинаковый
  // шаблон, открытый из разных осмотров (если появится персонализация).
  const url = mechanicTermsDocUrl(file);
  return {
    key: `inspection-contract:${inspectionId}:${contractType}`,
    async load() {
      const res = await fetch(url, {
        method: "GET",
        headers: { Accept: "text/html" },
        cache: "no-cache",
      });
      if (!res.ok) throw new Error(String(res.status));
      return res.text();
    },
  };
}
